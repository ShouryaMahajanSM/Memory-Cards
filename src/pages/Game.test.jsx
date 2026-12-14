import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Game, { createDeck } from './Game.jsx';
import { MODE_CONFIG } from '../data/gameModes.js';

afterEach(() => {
  vi.useRealTimers();
});

function findPair(deck) {
  const firstIndex = deck.findIndex((symbol, index) => deck.indexOf(symbol) === index);
  return [firstIndex, deck.findIndex((symbol, index) => index !== firstIndex && symbol === deck[firstIndex])];
}

function findMismatch(deck) {
  const firstIndex = 0;
  return [firstIndex, deck.findIndex(symbol => symbol !== deck[firstIndex])];
}

function getAllPairs(deck) {
  const indicesBySymbol = new Map();
  deck.forEach((symbol, index) => {
    indicesBySymbol.set(symbol, [...(indicesBySymbol.get(symbol) || []), index]);
  });
  return [...indicesBySymbol.values()];
}

async function startGame(user, container) {
  await user.click(screen.getByRole('button', { name: 'Start Game' }));
  return [...container.querySelectorAll('.core-cards-grid .memory-card')];
}

describe('createDeck', () => {
  it.each(Object.entries(MODE_CONFIG))('creates a complete paired deck for %s mode', (modeId, mode) => {
    const deck = createDeck(mode);
    const expectedPairs = (mode.rows * mode.cols) / 2;
    const counts = new Map();

    deck.forEach(symbol => counts.set(symbol, (counts.get(symbol) || 0) + 1));

    expect(deck).toHaveLength(mode.rows * mode.cols);
    expect(counts.size).toBe(expectedPairs);
    expect([...counts.values()]).toEqual(Array(expectedPairs).fill(2));
  });
});

describe('initial game and card selection', () => {
  it('starts with no revealed cards, matches, or moves', () => {
    render(<Game />);

    expect(screen.getByRole('button', { name: 'Start Game' })).toBeInTheDocument();
    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('0');
    expect(screen.getByText(/Matches/).querySelector('b')).toHaveTextContent('0/6');
    expect(screen.queryByRole('button', { name: /^Card:/ })).not.toBeInTheDocument();
    expect(screen.queryAllByRole('button', { name: 'Hidden card' })).toHaveLength(0);
  });

  it('reveals the selected card when gameplay starts', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const user = userEvent.setup();
    render(<Game />);

    await user.click(screen.getByRole('button', { name: 'Start Game' }));
    const firstHiddenCard = screen.getAllByRole('button', { name: 'Hidden card' })[0];
    await user.click(firstHiddenCard);

    expect(screen.getByRole('button', { name: /^Card: / })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Hidden card' })).toHaveLength(11);
    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('0');
  });
});

describe('card matching and selection validation', () => {
  it('matches two cards with the same value and counts one move after the second selection', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const deck = createDeck(MODE_CONFIG.easy);
    const user = userEvent.setup();
    const { container } = render(<Game />);
    const cards = await startGame(user, container);
    const [firstIndex, secondIndex] = findPair(deck);

    await user.click(cards[firstIndex]);
    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('0');
    await user.click(cards[secondIndex]);

    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('1');
    expect(screen.getByText(/Matches/).querySelector('b')).toHaveTextContent('1/6');
    expect([...container.querySelectorAll('.core-cards-grid .memory-card.matched')]).toHaveLength(2);
  });

  it('shows mismatched cards briefly, then hides them without losing the move', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const deck = createDeck(MODE_CONFIG.easy);
    const user = userEvent.setup();
    const { container } = render(<Game />);
    const cards = await startGame(user, container);
    const [firstIndex, secondIndex] = findMismatch(deck);

    await user.click(cards[firstIndex]);
    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('0');
    await user.click(cards[secondIndex]);

    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('1');
    expect(screen.getAllByRole('button', { name: /^Card:/ })).toHaveLength(2);
    expect(screen.getByText(/Matches/).querySelector('b')).toHaveTextContent('0/6');
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Hidden card' })).toHaveLength(12));
    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('1');
  });

  it('ignores a second click on the same already-revealed card', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const user = userEvent.setup();
    const { container } = render(<Game />);
    const cards = await startGame(user, container);

    await user.click(cards[0]);
    await user.click(cards[0]);

    expect(screen.getAllByRole('button', { name: /^Card:/ })).toHaveLength(1);
    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('0');
    expect(screen.getByText(/Matches/).querySelector('b')).toHaveTextContent('0/6');
  });

  it('prevents selecting either card again after that pair has matched', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const deck = createDeck(MODE_CONFIG.easy);
    const user = userEvent.setup();
    const { container } = render(<Game />);
    const cards = await startGame(user, container);
    const [firstIndex, secondIndex] = findPair(deck);

    await user.click(cards[firstIndex]);
    await user.click(cards[secondIndex]);
    await user.click(cards[firstIndex]);

    expect(cards[firstIndex]).toBeDisabled();
    expect(cards[secondIndex]).toBeDisabled();
    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('1');
    expect(screen.getByText(/Matches/).querySelector('b')).toHaveTextContent('1/6');
  });

  it('blocks a third selection while a mismatched pair is being evaluated', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const deck = createDeck(MODE_CONFIG.easy);
    const user = userEvent.setup();
    const { container } = render(<Game />);
    const cards = await startGame(user, container);
    const [firstIndex, secondIndex] = findMismatch(deck);
    const thirdIndex = deck.findIndex((symbol, index) => index !== firstIndex && index !== secondIndex && symbol !== deck[firstIndex]);

    await user.click(cards[firstIndex]);
    await user.click(cards[secondIndex]);
    expect(cards[thirdIndex]).toBeDisabled();
    await user.click(cards[thirdIndex]);

    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('1');
    expect(screen.getAllByRole('button', { name: /^Card:/ })).toHaveLength(2);
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Hidden card' })).toHaveLength(12));

    await user.click(cards[thirdIndex]);
    expect(screen.getAllByRole('button', { name: /^Card:/ })).toHaveLength(1);
    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('1');
  });
});

describe('game completion and lifecycle', () => {
  it('declares a win only after every pair has been matched', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const deck = createDeck(MODE_CONFIG.easy);
    const pairs = getAllPairs(deck);
    const user = userEvent.setup();
    const { container } = render(<Game />);
    const cards = await startGame(user, container);

    for (const [pairNumber, [firstIndex, secondIndex]] of pairs.entries()) {
      await user.click(cards[firstIndex]);
      await user.click(cards[secondIndex]);
      if (pairNumber < pairs.length - 1) {
        expect(screen.queryByRole('heading', { name: 'You found every pair!' })).not.toBeInTheDocument();
      }
    }

    expect(screen.getByRole('heading', { name: 'You found every pair!' })).toBeInTheDocument();
    expect(screen.getByText('Completed in 6 moves.')).toBeInTheDocument();
    expect(screen.getByText(/Matches/).querySelector('b')).toHaveTextContent('6/6');
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('restarts a completed game with moves and matched cards reset', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const deck = createDeck(MODE_CONFIG.easy);
    const user = userEvent.setup();
    const { container } = render(<Game />);
    const cards = await startGame(user, container);

    for (const [firstIndex, secondIndex] of getAllPairs(deck)) {
      await user.click(cards[firstIndex]);
      await user.click(cards[secondIndex]);
    }
    await user.click(screen.getByRole('button', { name: 'Restart Game' }));

    expect(screen.queryByRole('heading', { name: 'You found every pair!' })).not.toBeInTheDocument();
    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('0');
    expect(screen.getByText(/Matches/).querySelector('b')).toHaveTextContent('0/6');
    expect(container.querySelectorAll('.core-cards-grid .memory-card.matched')).toHaveLength(0);
    const restartedCards = [...container.querySelectorAll('.core-cards-grid .memory-card')];
    expect(restartedCards).toHaveLength(12);
    expect(restartedCards.every(card => card.getAttribute('aria-label') === 'Hidden card')).toBe(true);

    await user.click(restartedCards[0]);
    expect(screen.getAllByRole('button', { name: /^Card:/ })).toHaveLength(1);
    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('0');
  });

  it('returns to mode selection and can start the newly selected mode', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const deck = createDeck(MODE_CONFIG.easy);
    const user = userEvent.setup();
    const { container } = render(<Game />);
    const cards = await startGame(user, container);

    for (const [firstIndex, secondIndex] of getAllPairs(deck)) {
      await user.click(cards[firstIndex]);
      await user.click(cards[secondIndex]);
    }
    await user.click(screen.getByRole('button', { name: 'Choose Another Mode' }));

    const modeSelect = screen.getByRole('combobox', { name: 'Game mode' });
    expect(modeSelect).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Start Game' })).toBeInTheDocument();
    expect(container.querySelector('.core-cards-grid')).not.toBeInTheDocument();
    expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent('0');

    await user.selectOptions(modeSelect, 'relaxed');
    await user.click(screen.getByRole('button', { name: 'Start Game' }));
    expect(container.querySelectorAll('.core-cards-grid .memory-card')).toHaveLength(8);
    expect(screen.getByText(/Matches/).querySelector('b')).toHaveTextContent('0/4');
  });

  it('ends Limited Moves after the twentieth unsuccessful move', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const deck = createDeck(MODE_CONFIG.limitedMoves);
    const mismatchedPair = findMismatch(deck);
    const user = userEvent.setup();
    const { container } = render(<Game />);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Game mode' }), 'limitedMoves');
    const cards = await startGame(user, container);

    vi.useFakeTimers();
    for (let move = 1; move <= MODE_CONFIG.limitedMoves.moveLimit; move += 1) {
      fireEvent.click(cards[mismatchedPair[0]]);
      fireEvent.click(cards[mismatchedPair[1]]);
      expect(screen.getByText('Moves').querySelector('b')).toHaveTextContent(String(move));

      if (move < MODE_CONFIG.limitedMoves.moveLimit) {
        expect(screen.queryByRole('heading', { name: 'Move limit reached' })).not.toBeInTheDocument();
      }
      act(() => vi.advanceTimersByTime(850));
    }

    expect(screen.getByRole('heading', { name: 'Move limit reached' })).toBeInTheDocument();
    expect(screen.getByText(/Moves left/).querySelector('b')).toHaveTextContent('0');
    expect(screen.getByRole('button', { name: 'Restart Game' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Choose Another Mode' })).toBeInTheDocument();
  });
});
