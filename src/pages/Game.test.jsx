import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Game, { createDeck } from './Game.jsx';
import { MODE_CONFIG } from '../data/gameModes.js';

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
    expect(screen.getByText('Moves').nextElementSibling).toHaveTextContent('0');
    expect(screen.getByText(/Matches/).querySelector('b')).toHaveTextContent('0/6');
    expect(screen.queryByRole('button', { name: /^Card:/ })).not.toBeInTheDocument();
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
    expect(screen.getByText('Moves').nextElementSibling).toHaveTextContent('0');
  });
});
