import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Home from '../src/app/views/home/Home.jsx';
import { generateTranslationImage } from '../src/app/services/translationImage.js';

vi.mock('../src/app/services/translationImage.js', () => ({ generateTranslationImage: vi.fn() }));

const png = 'data:image/png;base64,dGVzdA==';

beforeEach(() => {
  vi.resetAllMocks();
  generateTranslationImage.mockResolvedValue(png);
});

describe('Aurebesh translator', () => {
  it('starts empty and prevents generating an empty image', () => {
    render(<Home />);
    expect(screen.getByLabelText('Text To Translate')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Get Translation Image' })).toBeDisabled();
    expect(screen.queryByRole('link', { name: 'Download Image' })).not.toBeInTheDocument();
  });

  it('mirrors text and newlines in a read-only Aurebesh output', async () => {
    const user = userEvent.setup();
    render(<Home />);
    const input = screen.getByLabelText('Text To Translate');
    await user.type(input, 'May the Force{enter}be with you!');
    const output = screen.getByRole('textbox', { name: 'Text Translated in Aurebesh' });
    expect(output).toHaveAttribute('aria-readonly', 'true');
    expect(output.textContent).toBe('May the Force\nbe with you!');
    expect(screen.getByRole('button', { name: 'Get Translation Image' })).toBeEnabled();
    await user.clear(input);
    await user.type(input, '   ');
    expect(screen.getByRole('button', { name: 'Get Translation Image' })).toBeDisabled();
  });

  it('generates a PNG preview and a downloadable image', async () => {
    const user = userEvent.setup();
    render(<Home />);
    await user.type(screen.getByLabelText('Text To Translate'), 'Hello there');
    await user.click(screen.getByRole('button', { name: 'Get Translation Image' }));
    expect(generateTranslationImage).toHaveBeenCalledWith(screen.getByRole('textbox', {
      name: 'Text Translated in Aurebesh',
    }));
    expect(await screen.findByRole('img')).toHaveAttribute('src', png);
    const download = screen.getByRole('link', { name: 'Download Image' });
    expect(download).toHaveAttribute('href', png);
    expect(download).toHaveAttribute('download', 'Aurebesh Translation.png');
    await user.type(screen.getByLabelText('Text To Translate'), '!');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Download Image' })).not.toBeInTheDocument();
  });

  it('handles capture errors and permits retrying', async () => {
    const user = userEvent.setup();
    generateTranslationImage.mockRejectedValueOnce(new Error('Canvas failed'));
    render(<Home />);
    await user.type(screen.getByLabelText('Text To Translate'), 'Hello');
    await user.click(screen.getByRole('button', { name: 'Get Translation Image' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('could not be generated');
    expect(screen.queryByRole('link', { name: 'Download Image' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Get Translation Image' }));
    expect(await screen.findByRole('img')).toHaveAttribute('src', png);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('does not publish a stale image when text changes during generation', async () => {
    const user = userEvent.setup();
    let resolveImage;
    generateTranslationImage.mockReturnValueOnce(new Promise(resolve => { resolveImage = resolve; }));
    render(<Home />);
    await user.type(screen.getByLabelText('Text To Translate'), 'Hello');
    await user.click(screen.getByRole('button', { name: 'Get Translation Image' }));
    expect(screen.getByRole('button', { name: 'Generating image…' })).toBeDisabled();
    await user.type(screen.getByLabelText('Text To Translate'), ' there');
    await act(async () => resolveImage(png));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Get Translation Image' })).toBeEnabled());
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders HTML input as text, not executable markup', async () => {
    const user = userEvent.setup();
    render(<Home />);
    await user.type(screen.getByLabelText('Text To Translate'), '<img src=x onerror=alert(1)>');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Text Translated in Aurebesh' }).textContent)
      .toBe('<img src=x onerror=alert(1)>');
  });
});
