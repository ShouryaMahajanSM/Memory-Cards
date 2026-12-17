import { MODE_CONFIG, SYMBOLS } from "../data/gameModes";

export const DAILY_CHALLENGE_STORAGE_KEY = "memory-master-daily-challenges";

const MODE_IDS = Object.keys(MODE_CONFIG);

export function getUTCDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

// A small seeded generator: the same seed always produces the same sequence.
export function createSeededRandom(seed) {
  let state = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    state ^= seed.charCodeAt(index);
    state = Math.imul(state, 16777619);
  }

  return function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createDeck(modeId, random) {
  const mode = MODE_CONFIG[modeId];
  if (!mode) return [];

  const symbols = SYMBOLS.slice(0, (mode.rows * mode.cols) / 2);
  const deck = [...symbols, ...symbols];
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [deck[index], deck[swapIndex]] = [deck[swapIndex], deck[index]];
  }
  return deck;
}

export function createDailyChallenge(dateKey) {
  const modeRandom = createSeededRandom(`${dateKey}-mode`);
  const modeId = MODE_IDS[Math.floor(modeRandom() * MODE_IDS.length)];
  const deckRandom = createSeededRandom(`${dateKey}-deck`);

  return {
    date: dateKey,
    modeId,
    mode: MODE_CONFIG[modeId],
    deck: createDeck(modeId, deckRandom),
  };
}

function normalizePlayer(player) {
  return String(player || "").trim().toLowerCase();
}

function isValidRecord(record) {
  return Boolean(
    record &&
    typeof record.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(record.date) &&
    typeof record.player === "string" &&
    normalizePlayer(record.player) &&
    typeof record.mode === "string" &&
    Number.isFinite(Number(record.moves)) &&
    Number.isFinite(Number(record.time)) &&
    Number.isFinite(Number(record.score)),
  );
}

export function readDailyChallengeRecords() {
  try {
    const stored = JSON.parse(localStorage.getItem(DAILY_CHALLENGE_STORAGE_KEY) || "[]");
    if (!Array.isArray(stored)) return [];

    // Keep only valid records and collapse any duplicates already in storage.
    const uniqueRecords = new Map();
    stored.filter(isValidRecord).forEach(record => {
      const key = `${record.date}:${normalizePlayer(record.player)}`;
      if (!uniqueRecords.has(key)) uniqueRecords.set(key, record);
    });
    return [...uniqueRecords.values()];
  } catch {
    return [];
  }
}

export function findDailyChallengeRecord(player, dateKey) {
  const playerKey = normalizePlayer(player);
  if (!playerKey) return null;
  return readDailyChallengeRecords().find(
    record => record.date === dateKey && normalizePlayer(record.player) === playerKey,
  ) || null;
}

export function saveDailyChallengeRecord(record) {
  const records = readDailyChallengeRecords();
  const existing = records.find(
    saved => saved.date === record.date && normalizePlayer(saved.player) === normalizePlayer(record.player),
  );
  if (existing) return existing;
  if (!isValidRecord(record)) return null;

  const nextRecords = [...records, record];
  try {
    localStorage.setItem(DAILY_CHALLENGE_STORAGE_KEY, JSON.stringify(nextRecords));
  } catch {
    // Keep the result available for this screen even if browser storage is unavailable.
  }
  return record;
}
