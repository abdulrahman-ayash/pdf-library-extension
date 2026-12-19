# Contributing to PDF Library

Thanks for helping make Google Drive feel like a real library. Stars, issues,
translations, themes and pull requests are all welcome.

## Ground rules
- View-only over Drive: never delete, move, rename or share user files.
- No data collection, no tracking, no remote code. Everything stays local.
- No copyrighted artwork or characters; themes use original generated scenes.
  Users may set their own background locally and are responsible for its rights.
- Keep permissions minimal and justify any new one in your PR.
- Arabic (RTL), English and Deutsch must all keep working.

## Develop
1. Load the folder as an unpacked extension at `chrome://extensions`
   (Developer mode → Load unpacked).
2. Run the simulation tests: `cd tests && npm install && npm test`
3. Add or update a test for every behaviour change.

## Pull requests
- One focused change per PR, with a clear description and test results.
- Screenshots must use dummy data only — never real files or personal photos.

## License
This project is CC BY-NC 4.0: attribution to Abdul Rahman Ayash (made with Muse), no commercial use, selling or for-profit republishing. Contributions are welcome under the same license.
