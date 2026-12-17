# Memory Master – Modes Section

This folder contains the extracted **Choose Your Challenge / Game Modes** section from the Memory Master project.

## Included features
- Seven game modes: Relaxed, Easy, Normal, 60 Seconds, 90 Seconds, 2 Minutes, and Limited Moves.
- Preferred default-mode and preferred-challenge highlighting.
- Daily Challenge card with completion status.
- UTC-based daily challenge generation and saved completion records.
- Responsive styling for desktop, tablet, and mobile.

## Files
- `src/pages/Modes.jsx` – Main Modes page.
- `src/components/modes/ModesContent.jsx` – Renders the mode grid and Daily Challenge card.
- `src/components/modes/ModeCard.jsx` – Individual game-mode card.
- `src/components/modes/DailyChallengeCard.jsx` – Daily Challenge card.
- `src/data/gameModes.js` – Game mode configuration and time formatting.
- `src/utils/dailyChallenge.js` – Daily challenge generation and record storage.
- `src/utils/gamePreferences.js` – Reads saved game preferences.
- `src/styles/pages/Modes.css` – Styling for the Modes page and cards.

## Integration requirements

This is an extracted section from the original React project, not a complete standalone React application. To use it inside your project:

1. Copy the `src` folder contents into the matching locations in your React project.
2. Install/use `react`, `react-router-dom`, and the project's existing CSS setup.
3. Ensure your app has a React Router route for `/modes` that renders `Modes` and passes the current player as the `player` prop.
4. Ensure the app has routes for `/rules`, `/daily-challenge`, and `/game/:modeId`, because the section links to these paths.
5. The CSS uses the `.app-shell` wrapper from the original project. Keep that wrapper around the application or adjust the selectors in `Modes.css`.
6. The Daily Challenge record utility uses browser `localStorage`.

## Example route

```jsx
import { Routes, Route } from 'react-router-dom';
import Modes from './pages/Modes';

<Routes>
  <Route path="/modes" element={<Modes player={currentPlayer} />} />
</Routes>
```

`currentPlayer` should be replaced with the player identifier/name used by your application.

## Notes

The original component logic and styling have been preserved. The mode cards navigate to routes handled elsewhere in the full Memory Master application.
