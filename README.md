# claude-work

My Claude Code work, one folder per project. The repository is also a Claude Code plugin marketplace (`local-mods`), so the mods in it install with one command.

## Projects

### usage-band

A Claude Code mod that adds a row above the message box showing how much of the current 5-hour session you've used, a 10-dash bar in Claude orange, and the time until the session resets:

```
45% used  ━━ ━━ ━━ ━━ ━━ ━━ ━━ ━━ ━━ ━━  resets in 2h 13m
```

- Updates after each reply; the countdown refreshes every 30 seconds.
- Shows nothing before a session's first reply, and nothing when Claude Code uses an API key instead of a Claude subscription.
- Works in Claude Code (desktop Code tab, terminal, VS Code), not in regular Chat.

Install:

```powershell
claude plugin marketplace add BarathNp/claude-work
claude plugin install usage-band@local-mods --scope user
```

Easy changes are in [`usage-band/hooks/register.tsx`](usage-band/hooks/register.tsx): the `ORANGE` and `EMPTY` colors, the `'━━'` dash string, the `30000` ms refresh, and `justifyContent="flex-end"` for alignment.
