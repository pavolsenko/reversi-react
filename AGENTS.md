# Reversi

## Project setup

- Use npm and keep `package-lock.json` in sync with dependency changes. Run `npm ci` for a clean install.
- This Expo app targets Android, iOS, and web. `index.ts` registers `src/App.tsx`. Start Expo with `npm start` or use `npm run android`, `npm run ios` (macOS), or `npm run web`.
- Keep generated files out of source changes, including `.expo/`, `dist/`, `.coverage/`, `android/`, and `ios/`.

## Code style

- Use named constants for string values and numbers that drive behavior. Group related values by domain, such as `GameMode.BLITZ` for game modes. Reuse those constants in comparisons, defaults, assignments, event listeners, and tests. Name timing values, limits, thresholds, and scoring weights with units where applicable.
- Keep shared constants in `src/constants/` or alongside their shared types. Keep feature-specific constants at file scope. Derive types and option lists from the same definitions to avoid duplicate values.
- Always use curly braces around the bodies of `if`, `else if`, `else`, `for`, `for…in`, `for…of`, `while`, and `do…while`, even for a single statement or early return.
- Never use double negation (`!!`) for boolean conversion. Use the value directly in conditions and use `Boolean(value)` when a boolean result is required. For optional booleans, use `value ?? false` when the default is false. A TypeScript type assertion does not convert the runtime value.
- Keep nesting shallow. Before JSX reaches eight levels of indentation, extract simple components with focused props. Use early returns and named handlers to flatten deeply nested logic.
- Leave one blank line between file-level constants and other declarations. Within functions, separate logical blocks with one blank line and keep closely related statements together.
- Group component hooks at the top in a stable order. Keep consecutive hook declarations together. Separate effects, derived values, event handlers, and the JSX return into distinct blocks.
- Use strict TypeScript. Use `.tsx` for JSX and `.ts` for logic, types, and styles.
- Follow the Expo flat ESLint configuration and `.prettierrc`. Use four-space indentation, single quotes for TypeScript strings, semicolons, trailing commas, and one JSX attribute per line when there are multiple attributes.
- Do not add code comments. Remove existing code comments from code you edit. Keep explanations in documentation or chat.

## Import order

1. Import external libraries first.
2. Import components and other local modules using `@/`.
3. Import styles last, in a separate group. This includes files ending in `styles.ts` regardless of capitalization, such as `gameStyles.ts`.

Leave one blank line between nonempty groups and one blank line after the last import. Keep imports within each group together.

## Component props

Name each props type after its component using `<ComponentName>Props`. Use a single parameter named `props`, as in `function Grid(props: GridProps)`. Read values through `props.name`. Never destructure props in the parameter list or component body. Pass props explicitly in JSX without spreading them.

## Components and appearance

- Keep each SVG icon in its own component under `src/components/icons/`. Give icon-only buttons a localized accessibility label.
- Use named function exports and PascalCase filenames for components. Group components under `src/components/` by feature, keeping related styles and tests beside them.
- Use `home/`, `game/`, `profile/`, and `settings/` for their respective screens. Keep board components in `grid/` and shared navigation controls in `navigation/`.
- Use React Native `StyleSheet.create`. Name companion files in camelCase, such as `gameDialogStyles.ts` for `GameDialog.tsx`. Wrap theme-dependent style factories with `themedStyles` to reuse styles for each palette.
- Read `colors` and `t` from `useAppearance()`. Keep light and dark palettes aligned in `src/theme.ts` and reuse font definitions from `src/fonts.ts`.
- Add user-facing strings and accessibility labels to every locale in `src/translations/`. Use the English dictionary as the type reference and register new languages in `index.ts`. Preserve accessible roles, labels, and selection states on controls.
- Keep preference defaults and validation in `src/helpers/preferences.ts` and AsyncStorage persistence in `usePreferences`. Handle missing fields in previously saved preferences.
- Keep exactly one React component in each component file. Extract helper components into their own PascalCase files.

## Game logic

- Keep board operations in `src/helpers/board.ts`, move selection and turn rules in `src/helpers/game.ts`, and React state and computer turn scheduling in `src/hooks/useGame.ts`.
- Keep history, undo, and scoring in `src/helpers/session.ts`. Restore saved positions by replaying legal moves. Count completed games once and preserve statistics on restart.
- Use the shared types and field values in `src/interfaces/game.ts` and board constants in `src/constants/game.ts`. The board is column-first. Access a square as `board[x][y]`, where `x` is the column and `y` is the row.
- White is the human player and black is the computer. Preserve automatic passes and the end condition when neither player can move. Keep computer search interruptible so the UI stays responsive.

## Verification

- Place Jest tests beside the code they cover as `*.test.ts` or `*.test.tsx`. Use React Native Testing Library for components and hooks. Prefer queries by role, accessible label, or visible text.
- For code changes, run `npm run typecheck`, `npm run lint`, `npm run format:check`, and `npm test`. Jest uses `jest-expo` and runs serially with coverage.
- Run `npm run test:web` for React Native Web tests in `*.test.web.tsx`.
- For platform-specific UI changes, exercise the affected flow on the target platform. Check React Native Web support when introducing native APIs. Use `npm run build` to type-check and export all three platforms to `dist/`.
