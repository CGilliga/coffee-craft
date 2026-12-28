import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from './App';

describe('Coffee Brewing Flow & History', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('transitions from Configure -> Brew -> Summary and logs brew to History', () => {
    vi.useFakeTimers();
    render(<App />);

    // 1. Start on Configure screen with 0 history items
    expect(screen.getByText(/Brew Lab/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /History \(0\)/i })).toBeInTheDocument();

    // 2. Click Start Brewing
    fireEvent.click(screen.getByRole('button', { name: /Start Brewing/i }));
    expect(screen.getByText(/Grinding 18g/i)).toBeInTheDocument();

    // 3. Fast-forward through the 6000ms brew sequence
    act(() => {
      vi.advanceTimersByTime(6000);
    });

    // 4. Verify Summary Card appears and History count incremented to 1
    expect(screen.getByText(/Tasting Notes/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /History \(1\)/i })).toBeInTheDocument();

    // 5. Star the brew as a favourite, then open History and filter by Favourites
    fireEvent.click(screen.getByRole('button', { name: /Save/i }));
    expect(screen.getByRole('button', { name: /Saved/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /History \(1\)/i }));
    expect(screen.getByText(/Favourites \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/light Ethiopia Yirgacheffe/i)).toBeInTheDocument();

    vi.useRealTimers();
  });
});
