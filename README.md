# Reversi

An Expo SDK 58 game for Android, iOS and web. Play white against the computer. Dots mark legal moves. Turns pass automatically when a player has no legal move.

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

Run `npm test` for Jest coverage or `npm run test:watch` during development. Run `npm run typecheck`, `npm run eslint` and `npm run prettier` for static checks. Run `npm run build` to type-check and export all three platforms to `dist/`.
