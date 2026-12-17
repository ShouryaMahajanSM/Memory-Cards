import { MODE_CONFIG } from '../data/gameModes.js';

export const GAME_PREFERENCES_KEY = 'memory-master-game-preferences';

export const DEFAULT_GAME_PREFERENCES = {
  defaultMode: 'normal',
  confirmRestart: true,
  preferredChallenge: 'all',
};

const CHALLENGE_OPTIONS = ['all', 'timed', 'limited-moves'];

export function readGamePreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(GAME_PREFERENCES_KEY) || '{}');
    return {
      defaultMode: MODE_CONFIG[saved.defaultMode] ? saved.defaultMode : DEFAULT_GAME_PREFERENCES.defaultMode,
      confirmRestart: typeof saved.confirmRestart === 'boolean'
        ? saved.confirmRestart
        : DEFAULT_GAME_PREFERENCES.confirmRestart,
      preferredChallenge: CHALLENGE_OPTIONS.includes(saved.preferredChallenge)
        ? saved.preferredChallenge
        : DEFAULT_GAME_PREFERENCES.preferredChallenge,
    };
  } catch {
    return { ...DEFAULT_GAME_PREFERENCES };
  }
}

export function saveGamePreferences(preferences) {
  const validPreferences = {
    defaultMode: MODE_CONFIG[preferences.defaultMode] ? preferences.defaultMode : DEFAULT_GAME_PREFERENCES.defaultMode,
    confirmRestart: Boolean(preferences.confirmRestart),
    preferredChallenge: CHALLENGE_OPTIONS.includes(preferences.preferredChallenge)
      ? preferences.preferredChallenge
      : DEFAULT_GAME_PREFERENCES.preferredChallenge,
  };
  try {
    localStorage.setItem(GAME_PREFERENCES_KEY, JSON.stringify(validPreferences));
  } catch {
    // Keep the current page usable if browser storage is unavailable.
  }
  return validPreferences;
}
