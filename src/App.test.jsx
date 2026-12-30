import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from './App';

describe('Coffee Shelf, Countertop Worktop & Hall of Fame', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('transitions from Configure -> Brew -> Summary, deducts bag weight, and logs brew', () => {
    vi.useFakeTimers();
    render(<App />);

    // 1. Verify heading, active bag on counter (250g), and unselected shelf bags
    expect(screen.getByRole('heading', { name: /Brew Lab/i })).toBeInTheDocument();
    expect(screen.getByText(/250g \/ 250g/i)).toBeInTheDocument();
    expect(screen.getByText(/Upper Wall Shelf/i)).toBeInTheDocument();

    // 2. Click Start Brewing (default 18g dose)
    fireEvent.click(screen.getByRole('button', { name: /Start Brewing/i }));
    expect(screen.getByText(/Grinding 18g/i)).toBeInTheDocument();

    // 3. Fast-forward through the 6000ms brew sequence
    act(() => {
      vi.advanceTimersByTime(6000);
    });

    // 4. Verify Summary Card shows 232g left in bag and History count incremented to 1
    expect(screen.getByText(/Tasting Notes/i)).toBeInTheDocument();
    expect(screen.getByText(/232g left in bag/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /History \(1\)/i })).toBeInTheDocument();

    // 5. Star the brew as a favourite, then open History and filter by Favourites
    fireEvent.click(screen.getByRole('button', { name: /Save/i }));
    expect(screen.getByRole('button', { name: /Saved/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /History \(1\)/i }));
    expect(screen.getByText(/Favourites \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/light Ethiopia Yirgacheffe/i)).toBeInTheDocument();

    vi.useRealTimers();
  });

  it('allows stocking a new regional bag onto the upper shelf', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /\+ Stock Shelf/i }));
    fireEvent.click(screen.getByRole('button', { name: /Latin America/i }));
    fireEvent.click(screen.getByRole('button', { name: /Panama/i }));
    fireEvent.click(screen.getByRole('button', { name: /Roast & Add Bag to Shelf/i }));

    expect(screen.getByText(/Added to Shelf:/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Bring to Counter/i }));
    expect(screen.getByText(/Latin America • Panama/i)).toBeInTheDocument();
  });
});
