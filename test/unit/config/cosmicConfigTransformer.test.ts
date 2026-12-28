import {describe, expect, test, vi} from 'vitest';
import path from 'node:path';
import {transform} from '../../../src/config/cosmicConfigTransformer';
import * as applyExtendsIfSpecified from '../../../src/config/applyExtendsIfSpecified';
import * as applyOverrides from '../../../src/config/applyOverrides';

vi.mock('path');
vi.mock('../../../src/config/applyExtendsIfSpecified');
vi.mock('../../../src/config/applyOverrides');

describe('cosmicConfigTransformer Unit Tests', () => {
  describe('transform method', () => {
    describe('no cosmiconfigResult', () => {
      test('null should be returned', () => {
        const cwd = 'cwd';
        const configBaseDirectory = 'configBaseDirectory';
        const filePathBeingLinted = 'myLintedFilePath';

        const transformer = transform(cwd, configBaseDirectory, filePathBeingLinted);
        const actual = transformer(null);
        expect(actual).toBeNull();
      });
    });

    describe('valid cosmiconfigResult - configBaseDirectory', () => {
      test('null should be returned', () => {
        vi.spyOn(path, 'dirname').mockReturnValue('./myConfig');
        vi.spyOn(applyExtendsIfSpecified, 'applyExtendsIfSpecified').mockReturnValue({
          rules: 'rules',
          overrides: 'overrides',
        });
        vi.spyOn(applyOverrides, 'applyOverrides').mockReturnValue('appliedOverrides');

        const cwd = 'cwd';
        const configBaseDirectory = 'configBaseDirectory';
        const filePathBeingLinted = 'myLintedFilePath';

        const transformer = transform(cwd, configBaseDirectory, filePathBeingLinted);
        const cosmiconfigResult = {
          config: {
            property: 'value',
          },
          filepath: 'myFilePath',
        };
        const actual = transformer(cosmiconfigResult);
        expect(actual).toStrictEqual('appliedOverrides');

        expect(path.dirname).toHaveBeenCalledTimes(0);
        expect(applyExtendsIfSpecified.applyExtendsIfSpecified).toHaveBeenCalledTimes(1);
        expect(applyExtendsIfSpecified.applyExtendsIfSpecified).toHaveBeenCalledWith(
          cosmiconfigResult.config,
          filePathBeingLinted,
        );
        expect(applyOverrides.applyOverrides).toHaveBeenCalledTimes(1);
        expect(applyOverrides.applyOverrides).toHaveBeenCalledWith(cwd, filePathBeingLinted, 'rules', 'overrides');
      });
    });

    describe('valid cosmiconfigResult - no configBaseDirectory', () => {
      test('null should be returned', () => {
        vi.spyOn(path, 'dirname').mockReturnValue('./myConfig');
        vi.spyOn(applyExtendsIfSpecified, 'applyExtendsIfSpecified').mockReturnValue({
          rules: 'rules',
          overrides: 'overrides',
        });
        vi.spyOn(applyOverrides, 'applyOverrides').mockReturnValue('appliedOverrides');

        const cwd = 'cwd';
        const configBaseDirectory = null;
        const filePathBeingLinted = 'myLintedFilePath';

        const transformer = transform(cwd, configBaseDirectory, filePathBeingLinted);
        const cosmiconfigResult = {
          config: {
            property: 'value',
          },
          filepath: 'myFilePath',
        };
        const actual = transformer(cosmiconfigResult);
        expect(actual).toStrictEqual('appliedOverrides');

        expect(path.dirname).toHaveBeenCalledTimes(1);
        expect(path.dirname).toHaveBeenCalledWith(cosmiconfigResult.filepath);
        expect(applyExtendsIfSpecified.applyExtendsIfSpecified).toHaveBeenCalledTimes(1);
        expect(applyExtendsIfSpecified.applyExtendsIfSpecified).toHaveBeenCalledWith(
          cosmiconfigResult.config,
          filePathBeingLinted,
        );
        expect(applyOverrides.applyOverrides).toHaveBeenCalledTimes(1);
        expect(applyOverrides.applyOverrides).toHaveBeenCalledWith(cwd, filePathBeingLinted, 'rules', 'overrides');
      });
    });
  });
});
