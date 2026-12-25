# PEKO
Features: habits, streaks, XP, coins, room and shop, quests, achievements, journal, statistics, focus timer, calendar, reminders, sounds, backup, offline.

## Install
Upload all files to the root of your GitHub Pages repo (HTTPS is required).
- Android: open the link in Chrome, menu, Add to Home screen / Install app.
- Windows: open the link in Edge or Chrome, use the install icon in the address bar.
Updating: replace the files at the SAME address, then close and reopen PEKO twice. Export a backup first.
Each device keeps its own data; move it with Export / Restore backup.
Local test: `python -m http.server 8000`. After editing files, bump `peko-v3` in sw.js.

## Limits
Reminder alerts need PEKO open (use Add to calendar otherwise; re-importing may duplicate events).

## v3
Pomodoro modes (long break after set rounds; Long Study after 2), pause/skip, full screen, Ambient world with generated sounds, particles, animation and reduced-motion settings.
Timer uses the clock time, so it stays accurate. A phone may delay or drop the alert while PEKO is in the background or the screen is off.
Sounds start only when you tap Play sound.

## TODO
Native Android app blocker and notification quiet mode, habit archive, cloud sync, React/TypeScript port.
