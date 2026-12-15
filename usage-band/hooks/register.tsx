import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Limit } from '../types'

const limitsAtom = atom({ plugin: 'usage-band', key: 'limits' } as const, [] as Limit[])
const nowAtom = atom({ plugin: 'usage-band', key: 'now' } as const, 0)
const ORANGE = '#d97757'
const EMPTY = '#9a9a9a'

function countdown(resetsAt: string | undefined, now: number): string {
  if (!resetsAt) return ''
  const ms = Date.parse(resetsAt) - now
  if (!Number.isFinite(ms)) return ''
  if (ms <= 0) return 'resetting'
  const mins = Math.ceil(ms / 60000)
  const d = Math.floor(mins / 1440)
  const h = Math.floor((mins % 1440) / 60)
  const m = mins % 60
  if (d > 0) return `resets in ${d}d ${h}h`
  if (h > 0) return `resets in ${h}h ${m}m`
  return `resets in ${m}m`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const result = await next(e)
    const usage = await $.session.usage()
    await update($, limitsAtom, () => usage.rateLimits.map(l => ({ ...l })))
    const t = await $.clock.now()
    await update($, nowAtom, () => t)
    // Tick every 30s so the countdown stays current.
    $.clock.every(30000, async () => {
      const n = await $.clock.now()
      await update($, nowAtom, () => n)
    })
    return result
  })

  on('session.measure', async ($, e, next) => {
    await update($, limitsAtom, () => e.rateLimits.map(l => ({ ...l })))
    const t = await $.clock.now()
    await update($, nowAtom, () => t)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const limits = await read($, limitsAtom)
    const now = await read($, nowAtom)
    const { Box, Text } = $.ui.resolve(e)

    const session = limits.find(l => l.kind === 'five_hour')

    if (!session) {
      return next(e)
    }

    const used = Math.min(100, Math.round(session.percentUsed))
    // 10 thin segments, each one = 10% used.
    const filled = Math.max(0, Math.min(10, Math.round(used / 10)))
    const segments = Array.from({ length: 10 }, (_, i) => (
      <Text key={`s${i}`} color={i < filled ? ORANGE : EMPTY}>
        {'━━'}
        {i < 9 ? ' ' : ''}
      </Text>
    ))

    return (
      <Box flexDirection="row" justifyContent="flex-end">
        <Text>
          <Text color={ORANGE}>{used}% used  </Text>
          {segments}
          <Text dimColor>  {countdown(session.resetsAt, now)}</Text>
        </Text>
      </Box>
    )
  })
}
