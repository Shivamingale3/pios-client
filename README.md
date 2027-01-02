# pios-client

PiOS app for Android and iPhone. It reaches the Pi only through the Tailscale that is built into it.

| Command | What it does |
|---|---|
| `npm ci` | Install packages |
| `modules/pi-tailnet/scripts/build-go.sh android` | Build the Tailscale library (needs Go and the Android NDK; `ios` needs a Mac) |
| `npx expo run:android` | Build and open the app |
| `npm run lint && npm run typecheck && npm test && npm run test:go` | All checks |

No address of any Pi is in this code. The app learns it from the QR that it scans once.

| Folder | What is in it |
|---|---|
| `src/app` | Screens |
| `src/components`, `src/theme` | Shared parts, colours and sizes |
| `src/state`, `src/hooks` | What the screens share and watch |
| `src/services` | Talking to the Pi, the app lock, saved data |
| `test` | Stand-ins for the animation libraries in tests |
| `modules/pi-tailnet` | Tailscale, in Go, with a thin Kotlin and Swift side |

Every pull request builds an unsigned iPhone app (`PiOS-ios`). When only the app's own code changed,
it goes into the last finished app with the same native parts, which takes a minute; any change of the
packages, `app.json` or the Go library means a full build. `fingerprint.config.js` says what counts as native. The
Android app is built by starting the workflow by hand.

Credits: `modules/pi-tailnet/THIRD_PARTY_LICENSES.md`.
