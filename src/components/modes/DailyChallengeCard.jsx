import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatTime } from '../../data/gameModes';
import { findDailyChallengeRecord, getUTCDateKey, createDailyChallenge } from '../../utils/dailyChallenge';

function DailyChallengeCard({ player }) {
  const [today, setToday] = useState(() => getUTCDateKey());
  const challenge = createDailyChallenge(today);
  const record = findDailyChallengeRecord(player, today);
  const pairCount = (challenge.mode.rows * challenge.mode.cols) / 2;
  const extraRule = challenge.mode.timer != null
    ? formatTime(challenge.mode.timer)
    : challenge.mode.moveLimit ? `${challenge.mode.moveLimit} move limit` : 'Untimed';

  useEffect(() => {
    const dateCheck = setInterval(() => setToday(getUTCDateKey()), 60_000);
    return () => clearInterval(dateCheck);
  }, []);

  return (
    <article className="daily-challenge-mode-card" aria-label={`Daily Challenge for ${today}`}>
      <div className="daily-challenge-card-top">
        <span className="daily-challenge-number">TODAY · {today} UTC</span>
        <span className="daily-challenge-type">Daily</span>
      </div>
      <h2>Daily Challenge</h2>
      <p className="daily-challenge-difficulty">{challenge.mode.label} difficulty</p>
      <div className="daily-challenge-details">
        <span>{challenge.mode.rows} × {challenge.mode.cols}</span>
        <span>{pairCount} pairs</span>
        <span>{extraRule}</span>
      </div>
      {record ? (
        <p className="daily-challenge-status" role="status">
          Complete · {record.moves} moves · {formatTime(record.time)} · {record.score} points
        </p>
      ) : (
        <p className="daily-challenge-status" role="status">Not completed today</p>
      )}
      <Link className="daily-challenge-action" to="/daily-challenge">
        {record ? 'View Result' : 'Play Challenge'} <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}

export default DailyChallengeCard;
