import React from 'react';
import { Link } from 'react-router-dom';

function ModeCard({ mode, isPreferred = false, isChallengePreferred = false }) {
  const duration = mode.time
    ? mode.time >= 120 ? `${mode.time / 60} min` : `${mode.time} sec`
    : null;

  return (
    <Link
      to={`/game/${mode.id}`}
      className={`mode-choice${isPreferred ? ' preferred-mode' : ''}${isChallengePreferred ? ' challenge-preferred-mode' : ''}`}
      aria-label={`${mode.title}${isPreferred ? ', preferred default mode' : ''}${isChallengePreferred ? ', preferred challenge type' : ''}, ${mode.type}, ${mode.grid} board, ${mode.pairs}${duration ? `, ${duration}` : ''}${mode.moveLimit ? `, ${mode.moveLimit} move limit` : ''}`}
    >
      <div className="mode-choice-top">
        <span>{mode.number}</span>
        <span className="mode-choice-type">{mode.type}</span>
      </div>
      <h3>{mode.title}</h3>
      <div className="mode-choice-details">
        <span>{mode.grid}</span>
        <span>{mode.pairs}</span>
        {duration && <span>{duration}</span>}
        {mode.moveLimit && <span>{mode.moveLimit} moves</span>}
      </div>
      <span className="mode-choice-arrow" aria-hidden="true">→</span>
    </Link>
  );
}

export default ModeCard;
