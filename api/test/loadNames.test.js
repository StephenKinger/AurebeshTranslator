// @vitest-environment node
import mongoose from 'mongoose';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Character, loadNames, reloadDatabase } from '../src/loadNames.js';

afterEach(() => vi.restoreAllMocks());

describe('Optional MongoDB name loader', () => {
  it('does not connect or reload data at import time', () => {
    expect(mongoose.connection.readyState).toBe(0);
  });

  it('connects explicitly and filters names by gender', async () => {
    const connect = vi.spyOn(mongoose, 'connect').mockResolvedValue(mongoose);
    const distinct = vi.fn().mockResolvedValue(['Leia Organa']);
    const find = vi.spyOn(Character, 'find').mockReturnValue({ distinct });
    expect(await loadNames(undefined, 'female')).toEqual(['Leia Organa']);
    expect(connect).toHaveBeenCalledOnce();
    expect(find).toHaveBeenCalledWith({ gender: 'female' });
    expect(distinct).toHaveBeenCalledWith('name');
  });

  it('loads all names when no gender is supplied', async () => {
    vi.spyOn(mongoose, 'connect').mockResolvedValue(mongoose);
    const find = vi.spyOn(Character, 'find').mockReturnValue({ distinct: vi.fn().mockResolvedValue([]) });
    expect(await loadNames()).toEqual([]);
    expect(find).toHaveBeenCalledWith({});
  });

  it('imports the bundled dataset through non-destructive upserts', async () => {
    vi.spyOn(mongoose, 'connect').mockResolvedValue(mongoose);
    const write = vi.spyOn(Character, 'bulkWrite').mockResolvedValue({});
    await reloadDatabase();
    const [operations] = write.mock.calls[0];
    expect(operations.length).toBeGreaterThan(1);
    expect(operations[0]).toMatchObject({
      updateOne: { filter: { name: 'Luke Skywalker' }, upsert: true },
    });
    expect(operations.every(operation => Object.keys(operation).join() === 'updateOne')).toBe(true);
  });
});
