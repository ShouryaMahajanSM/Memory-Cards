import React from 'react';
import ModeCard from './ModeCard';

function ModesContent({ modes, preferredMode, preferredChallenge = 'all' }) {
  return (
    <div className="modes-content">
      <div className="modes-grid-new" aria-label="Game modes">
        {modes.map(mode => (
          <ModeCard
            key={mode.id}
            mode={mode}
            isPreferred={mode.id === preferredMode}
            isChallengePreferred={preferredChallenge === 'timed' ? Boolean(mode.time)
              : preferredChallenge === 'limited-moves' ? Boolean(mode.moveLimit) : false}
          />
        ))}
      </div>
    </div>
  );
}

export default ModesContent;
