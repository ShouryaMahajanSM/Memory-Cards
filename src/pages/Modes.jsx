import React from 'react';
import { Link } from 'react-router-dom';
import ModesContent from '../components/modes/ModesContent';
import { readGamePreferences } from '../utils/gamePreferences';
import '../styles/pages/Modes.css';

const modes = [
  { id: 'relaxed', number: '01', title: 'Relaxed', grid: '2 × 4', pairs: '4 pairs', type: 'Classic' },
  { id: 'easy', number: '02', title: 'Easy', grid: '3 × 4', pairs: '6 pairs', type: 'Classic' },
  { id: 'normal', number: '03', title: 'Normal', grid: '4 × 4', pairs: '8 pairs', type: 'Classic' },
  { id: 'timed60', number: '04', title: '60 Seconds', grid: '4 × 4', pairs: '8 pairs', type: 'Timed', time: 60 },
  { id: 'timed90', number: '05', title: '90 Seconds', grid: '5 × 4', pairs: '10 pairs', type: 'Timed', time: 90 },
  { id: 'timed120', number: '06', title: '2 Minutes', grid: '6 × 6', pairs: '18 pairs', type: 'Timed', time: 120 },
  { id: 'limitedMoves', number: '07', title: 'Limited Moves', grid: '4 × 4', pairs: '8 pairs', type: 'Move limit', moveLimit: 20 },
];

function Modes({ player }) {
  const preferences = readGamePreferences();
  const preferredMode = preferences.defaultMode;
  const preferredChallenge = preferences.preferredChallenge;

  return (
    <section className="modes-page" aria-label="Choose a game mode">
      <header className="modes-heading">
        <div>
          <p className="eyebrow">Memory Master</p>
          <h1>Choose Your <span>Challenge</span></h1>
          <p>Pick a mode that matches your play style.</p>
        </div>
        <Link className="secondary-btn modes-view-rules" to="/rules">View Rules</Link>
      </header>
      <ModesContent modes={modes} preferredMode={preferredMode} preferredChallenge={preferredChallenge} player={player} />
    </section>
  );
}

export default Modes;
