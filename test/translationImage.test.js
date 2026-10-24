import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import html2canvas from 'html2canvas';
import { generateTranslationImage } from '../src/app/services/translationImage.js';

vi.mock('html2canvas', () => ({ default: vi.fn() }));

beforeEach(() => {
  vi.resetAllMocks();
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { load: vi.fn().mockResolvedValue([]), ready: Promise.resolve() },
  });
});

afterEach(() => { delete document.fonts; });

describe('PNG generation', () => {
  it('loads the Aurebesh font before capture and uses the current html2canvas API', async () => {
    const element = document.createElement('div');
    const toDataURL = vi.fn().mockReturnValue('data:image/png;base64,abc');
    html2canvas.mockResolvedValue({ toDataURL });
    expect(await generateTranslationImage(element)).toBe('data:image/png;base64,abc');
    expect(document.fonts.load).toHaveBeenCalledWith('24px "Conv_Aurek-Besh"');
    expect(document.fonts.load.mock.invocationCallOrder[0]).toBeLessThan(html2canvas.mock.invocationCallOrder[0]);
    expect(html2canvas).toHaveBeenCalledWith(element, {
      backgroundColor: '#ffffff', scale: 1, logging: false,
    });
    expect(toDataURL).toHaveBeenCalledWith('image/png');
  });

  it('rejects an empty canvas rather than offering a broken download', async () => {
    html2canvas.mockResolvedValue({ toDataURL: () => 'data:,' });
    await expect(generateTranslationImage(document.createElement('div'))).rejects.toThrow('PNG');
  });

  it('propagates font-loading failures', async () => {
    document.fonts.load.mockRejectedValue(new Error('Font unavailable'));
    await expect(generateTranslationImage(document.createElement('div'))).rejects.toThrow('Font unavailable');
    expect(html2canvas).not.toHaveBeenCalled();
  });
});
