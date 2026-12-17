# Memory Master – Game Modes

This package contains only the Game Modes section extracted from the Memory Master React project. The Daily Challenge card and its supporting code have been excluded. All seven standard game modes and their original display details are retained.

## Included modes

| No. | Mode | Board | Pairs | Type | Additional rule |
|---|---|---:|---:|---|---|
| 01 | Relaxed | 2 × 4 | 4 | Classic | Untimed |
| 02 | Easy | 3 × 4 | 6 | Classic | Untimed |
| 03 | Normal | 4 × 4 | 8 | Classic | Untimed |
| 04 | 60 Seconds | 4 × 4 | 8 | Timed | 60-second timer |
| 05 | 90 Seconds | 5 × 4 | 10 | Timed | 90-second timer |
| 06 | 2 Minutes | 6 × 6 | 18 | Timed | 120-second timer |
| 07 | Limited Moves | 4 × 4 | 8 | Move limit | 20 moves |

## Folder structure

```text
Modes-Only-GitHub/
├── README.md
└── src/
    ├── components/
    │   └── modes/
    │       ├── ModeCard.jsx
    │       └── ModesContent.jsx
    ├── data/
    │   ├── gameModes.js
    │   └── modeOptions.js
    ├── pages/
    │   └── Modes.jsx
    ├── styles/
    │   └── pages/
    │       └── Modes.css
    └── utils/
        └── gamePreferences.js
```

## What the files do

- **Modes.jsx:** Main page. Loads the mode list and saved mode preferences, then renders the heading and mode cards.
- **ModesContent.jsx:** Renders the collection of selectable game modes and marks preferred modes.
- **ModeCard.jsx:** Displays each mode's name, board dimensions, pair count, type, timer or move limit, and navigation link.
- **modeOptions.js:** Holds the seven modes' display information.
- **gameModes.js:** Holds the original game symbols, runtime mode configuration, difficulty groups, and time-formatting helper.
- **gamePreferences.js:** Reads and saves the default mode and preferred challenge type from browser storage.
- **Modes.css:** Styles the Modes page and its responsive game-mode cards.

## Integration

Copy this package's `src/` contents into the matching `src/` directory of your React project. The project needs `react` and `react-router-dom`, and it must provide the routes referenced by this feature: `/rules` and `/game/:modeId`.

Example route:

```jsx
<Route path="/modes" element={<Modes />} />
```

This is an extracted feature module, not a standalone React application. The game route and game logic must already exist in the host project.
