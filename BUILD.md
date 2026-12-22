# Building Zgram (all platforms)

| Target | How | Output |
|---|---|---|
| Server + web | `npm install && npm start` (Node 18+). Deploy on Railway: connect the repo, no variables needed. | http://localhost:3000 |
| Android APK | Push to GitHub → workflow `Build Android APK` (or open `android/` in Android Studio, `./gradlew assembleRelease`). The app is a WebView shell for the server URL set in `MainActivity.java`. | `Zgram.apk` in the GitHub release |
| Windows / Linux / macOS | Workflow `Build Desktop` (or `cd desktop && npm install && npx electron-builder`). Set `ZGRAM_URL` to point the shell at your own server. | `.exe`, `.AppImage`, `.dmg` in the release |

## Changing the server URL
- Android: `android/app/src/main/java/app/zgram/client/MainActivity.java`
- Desktop: `desktop/main.js` (`URL_APP`) or env `ZGRAM_URL`

## Sessions & privacy
No session is bundled with any build. Every user pastes/uploads their own session; it stays in that device's local storage. `scripts/check-secrets.sh` runs in CI to keep it that way.

## Desktop shortcuts
`Ctrl+K` search · `Alt+↑/↓` previous/next chat · `Esc` close chat · `Ctrl+,` settings · `Ctrl +/-/0` zoom · drag the chat-list edge to resize.
