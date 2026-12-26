# Reversi

An Expo SDK 58 game for Android, iOS and web. Play white against the computer. Dots mark legal moves. Turns pass automatically when a player has no legal move.

The gold dot marks the computer’s latest move. In Settings, you can turn off “Show the computer’s last move” independently of “Show possible moves.” Undo takes you back to your previous turn, including any consecutive computer replies. A finished game counts toward your local wins, losses, and draws and cannot be undone.

Returning home pauses the computer. Resume restores your unfinished game and its difficulty, even after reopening the app. Progress and statistics are stored on this device. Choose System in the language picker to follow the first supported device language.

## Run locally

Install dependencies with `npm ci`, then run `npm start`. Scan the QR code with an SDK 58 compatible Expo Go installation or use the terminal shortcuts to launch a platform.

- `npm run android` opens a connected Android device or emulator.
- `npm run ios` opens the iOS Simulator on macOS.
- `npm run web` opens the game in a browser.

## Difficulty

Change difficulty before the opening move or between turns.

- Easy picks a random legal move.
- Medium evaluates position, mobility and disc counts one move ahead.
- Hard uses iterative deepening and alpha-beta pruning up to eight moves ahead. The search yields to the UI roughly every 8 ms within a 200 ms budget.

## Checks

Run `npm run test:web` for web rendering and animation tests. This suite uses development mode so React Native Web runs its animation implementation instead of its test mock.

Run `npm test` to generate Jest reports in `.coverage/` or `npm run test:watch` during development. Run `npm run typecheck`, `npm run eslint` and `npm run prettier` for static checks. Run `npm run build` to type-check and export all three platforms to `dist/`.
