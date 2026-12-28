import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import App from './App';

describe('Coffee Brewing Flow', () => {
  it('transitions from Configure -> Brew -> Summary', () => {
    vi.useFakeTimers();
    render(<App />);

    // 1. Start on Configure screen
    expect(screen.getByText(/Brew Lab/i)).toBeInTheDocument();

    // 2. Click Start Brewing
    fireEvent.click(screen.getByRole('button', { name: /Start Brewing/i }));
    expect(screen.getByText(/Grinding 18g/i)).toBeInTheDocument();

    // 3. Fast-forward through the 6000ms brew sequence
    act(() => {
      vi.advanceTimersByTime(6000);
    });

    // 4. Verify Summary Card appears
    expect(screen.getByText(/Tasting Notes/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Brew Another Cup/i })).toBeInTheDocument();

    vi.useRealTimers();
  });
});
