import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/app/containers/app/App.jsx';

afterEach(() => vi.restoreAllMocks());

describe('Navigation', () => {
  it('skips to main content without navigating away from the translator', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><App /></MemoryRouter>);
    await user.click(screen.getByRole('link', { name: 'Skip to content' }));
    expect(screen.getByRole('main')).toHaveFocus();
    expect(screen.getByLabelText('Text To Translate')).toBeInTheDocument();
  });

  it('navigates between Home and About', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Enter your text');
    await user.click(screen.getByRole('link', { name: 'About' }));
    expect(screen.getByRole('heading', { level: 1, name: 'About' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
    await user.click(screen.getByRole('link', { name: 'Home' }));
    expect(screen.getByLabelText('Text To Translate')).toBeInTheDocument();
  });

  it('opens and closes mobile navigation when selecting a page', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><App /></MemoryRouter>);
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('link', { name: 'About' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows a not-found view with a working return link', async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={['/unknown']}><App /></MemoryRouter>);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('does not exist');
    await user.click(screen.getByRole('link', { name: 'Return to the translator' }));
    expect(screen.getByLabelText('Text To Translate')).toBeInTheDocument();
  });

  it('offers back-to-top after scrolling and respects reduced motion', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })));
    render(<MemoryRouter><App /></MemoryRouter>);
    expect(screen.queryByRole('button', { name: 'Back to top' })).not.toBeInTheDocument();
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 100 });
    fireEvent.scroll(window);
    await user.click(screen.getByRole('button', { name: 'Back to top' }));
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
    vi.unstubAllGlobals();
  });
});
