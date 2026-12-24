# Reversi React + Vite + TypeScript

Play White against one of three opponents. You can change difficulty before the first move or between turns. A player with no legal move passes automatically.

- Easy picks a random legal move.
- Medium evaluates each possible move using position, mobility and disc counts.
- Hard uses iterative deepening and alpha-beta pruning in a web worker. It searches up to eight moves ahead with a 200 ms search budget.

Run `npm install` and `npm start` to play locally. Run `npm test` for the Vitest suite with coverage.
