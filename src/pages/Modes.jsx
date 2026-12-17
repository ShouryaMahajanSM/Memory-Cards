import React from 'react';
import { Link } from 'react-router-dom';
import ModesContent from '../components/modes/ModesContent';
import GAME_MODES from '../data/modeOptions';
import { readGamePreferences } from '../utils/gamePreferences';
import '../styles/pages/Modes.css';

function Modes() {
  const preferences = readGamePreferences();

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
      <ModesContent
        modes={GAME_MODES}
        preferredMode={preferences.defaultMode}
        preferredChallenge={preferences.preferredChallenge}
      />
    </section>
  );
}

export default Modes;
