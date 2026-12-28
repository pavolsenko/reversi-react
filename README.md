# Reversi

An Expo SDK 58 game for Android, iOS and web. Play white against the computer. Dots mark legal moves. Turns pass automatically when a player has no legal move.

The gold dot marks the computer’s latest move. In Settings, you can turn off “Show the computer’s last move” independently of “Show possible moves.” Undo takes you back to your previous turn, including any consecutive computer replies. A finished game counts toward your local wins, losses, and draws and cannot be undone.

Returning home pauses the computer. Resume restores your unfinished game and its difficulty, even after reopening the app. Progress and statistics are stored on this device. Choose System in the language picker to follow the first supported device language.

## Run locally

Install dependencies with `npm ci`, then run `npm start`. Scan the QR code with an SDK 58 compatible Expo Go installation or use the terminal shortcuts to launch a platform.

- `npm run android` opens a connected Android device or emulator.
- `npm run ios` opens the iOS Simulator on macOS.
- `npm run web` opens the game in a browser.

## Two players

Choose **Play → Local 2P** to share a device. For **Online 2P**, install a native build on both phones using `npx expo run:android --device` or `npx expo run:ios --device` on macOS. Expo Go and browsers lack the native TCP module.

Connect both phones to the same trusted Wi-Fi network. Allow local network access when prompted. On the first phone, select **Online 2P** and choose a board to host as White. On the second phone, select **Online 2P → Scan QR code** and point the camera at the host’s QR code to join as Black. Both players can request a rematch after the game ends.

Without camera access, enter the five letters under the QR code and tap **Join**. Check that the same six digits appear on both phones before tapping **Yes** on each. If they differ, tap **No**. The first two letters locate the host when both private IPv4 addresses share their first three numbers. Use the QR code if they differ.

The room uses TCP port 48652. Keep the QR code private because it contains the host address and a random AES key. Anyone who scans it can join an empty seat. Manual pairing uses fresh keys and requires confirmation on both phones. Both phones need the updated app.

The phones exchange fresh connection IDs and use Expo Crypto AES-GCM to protect the game messages. Each message is tied to the connection, sender and sequence number. Network addresses, timing and packet sizes remain visible. Networks that isolate clients can block connections. Keep the host screen open so the other player can rejoin. Leaving the host screen ends the room. Wi-Fi games leave the saved game and career statistics unchanged.

## Difficulty

Change difficulty before the opening move or between turns.

- Easy picks a random legal move.
- Medium evaluates position, mobility and disc counts one move ahead.
- Hard uses iterative deepening and alpha-beta pruning up to eight moves ahead. The search yields to the UI roughly every 8 ms within a 200 ms budget.

## Checks

Run `npm run test:web` for web rendering and animation tests. This suite uses development mode so React Native Web runs its animation implementation instead of its test mock.

Run `npm test` to generate Jest reports in `.coverage/` or `npm run test:watch` during development. Run `npm run typecheck`, `npm run lint` and `npm run format:check` for static checks. Run `npm run build` to type-check and export all three platforms to `dist/`.
