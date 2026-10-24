// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import generator from '../src/generator.js';
import { loadNames } from '../src/loadNames.js';

vi.mock('../src/loadNames.js', () => ({ loadNames: vi.fn() }));
beforeEach(() => vi.resetAllMocks());

describe('Optional name generator', () => {
  it('returns the highest-scoring name and forwards the filters', async () => {
    loadNames.mockResolvedValue(['Luke', 'Leia', 'R2-D2']);
    expect(await generator('Leia', 'Leia', 'human', 'female')).toBe('Leia');
    expect(loadNames).toHaveBeenCalledWith('human', 'female');
  });

  it('treats regex metacharacters as ordinary input', async () => {
    loadNames.mockResolvedValue(['Luke', 'R2-D2']);
    expect(await generator('[', '*')).toMatch(/^(Luke|R2-D2)$/);
  });

  it('returns null when no names match the filters', async () => {
    loadNames.mockResolvedValue([]);
    expect(await generator('Test', 'Name')).toBeNull();
  });
});
