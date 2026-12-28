import {describe, expect, test, vi} from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import ignore from 'ignore';
import {getIgnorer} from '../../../src/utils/getIgnorer';

vi.mock('fs');
vi.mock('ignore');

describe('getIgnorer Unit Tests', () => {
  test('ignore file passed (relative) and found', () => {
    const ignorePath = '../../fixtures/ignorePath/.gitignore-example';
    const cwd = process.cwd();

    const addMock = vi.fn().mockReturnValue('done');
    // @ts-expect-error-error test
    ignore.mockImplementation(() => ({
      add: addMock,
    }));
    // @ts-expect-error-error test
    fs.readFileSync.mockReturnValue('ignore content');

    const actual = getIgnorer(cwd, ignorePath);

    expect(addMock).toHaveBeenCalledTimes(1);
    expect(addMock).toHaveBeenCalledWith('ignore content');

    expect(actual).toStrictEqual('done');
  });

  test('ignorer allows paths outside cwd (relative paths starting with ../)', () => {
    const ignorePath = '../../fixtures/ignorePath/.gitignore-example';
    const cwd = process.cwd();

    const addMock = vi.fn().mockReturnValue('done');
    // @ts-expect-error-error test
    ignore.mockImplementation(() => ({
      add: addMock,
    }));
    // @ts-expect-error-error test
    fs.readFileSync.mockReturnValue('ignore content');

    getIgnorer(cwd, ignorePath);

    expect(ignore).toHaveBeenLastCalledWith({allowRelativePaths: true});
  });

  test('ignore file passed (absolute) and found', () => {
    const ignorePath = '/home/fixtures/ignorePath/.gitignore-example';
    const cwd = process.cwd();

    const addMock = vi.fn().mockReturnValue('done');
    // @ts-expect-error-error test
    ignore.mockImplementation(() => ({
      add: addMock,
    }));
    // @ts-expect-error-error test
    fs.readFileSync.mockReturnValue('ignore content');

    const actual = getIgnorer(cwd, ignorePath);

    expect(addMock).toHaveBeenCalledTimes(1);
    expect(addMock).toHaveBeenCalledWith('ignore content');

    expect(actual).toStrictEqual('done');
  });

  test('ignore file passed as empty string reads the default ignore file in cwd', () => {
    const ignorePath = '';
    const cwd = process.cwd();

    const addMock = vi.fn().mockReturnValue('done');
    // @ts-expect-error-error test
    ignore.mockImplementation(() => ({
      add: addMock,
    }));
    // @ts-expect-error-error test
    fs.readFileSync.mockReturnValue('ignore content');

    const actual = getIgnorer(cwd, ignorePath);

    expect(fs.readFileSync).toHaveBeenCalledWith(path.resolve(cwd, '.npmpackagejsonlintignore'), 'utf8');
    expect(addMock).toHaveBeenCalledWith('ignore content');

    expect(actual).toStrictEqual('done');
  });

  test('ignore file not passed and not found', () => {
    // eslint-disable-next-line no-unassigned-vars
    let ignorePath;
    const cwd = process.cwd();

    // @ts-expect-error-error test
    fs.readFileSync.mockImplementation(() => {
      const error = new Error('Failed to read config file: missing.json. \nError: Error');

      // @ts-expect-error-error test
      error.code = 'ENOENT';
      throw error;
    });

    expect(() => {
      getIgnorer(cwd, ignorePath);
    }).toThrow('');

    expect(fs.readFileSync).toHaveBeenCalledTimes(1);
    expect(fs.readFileSync).toHaveBeenCalledWith(expect.stringContaining('/.npmpackagejsonlintignore'), 'utf8');
  });
});
