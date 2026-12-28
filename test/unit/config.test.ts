import {describe, expect, test, vi} from 'vitest';
import '../helpers/register-rules';
import * as cosmiconfig from 'cosmiconfig';
import {Config} from '../../src/configuration';
import * as applyOverrides from '../../src/config/applyOverrides';
import * as applyExtendsIfSpecified from '../../src/config/applyExtendsIfSpecified';
import {Rules} from '../../src/native-rules';

const rules = new Rules();
rules.load();

vi.mock('cosmiconfig');
vi.mock('../../src/config/applyOverrides');
vi.mock('../../src/config/applyExtendsIfSpecified');

describe('Config Unit Tests', () => {
  describe('getConfigForFile method tests', () => {
    describe('when config is undefined, but configFile is', () => {
      test('a config object should returned with all rules', () => {
        const cwd = process.cwd();
        const configFile = './npmpackagejsonlintrc.json';
        const configBaseDirectory = '';

        const loadMock = vi.fn().mockReturnValue({
          'require-version': 'error',
          'require-name': 'error',
          'require-scripts': 'error',
        });
        const searchMock = vi.fn();

        // @ts-expect-error-error test
        vi.spyOn(cosmiconfig, 'cosmiconfigSync').mockImplementation(() => ({
          load: loadMock,
          search: searchMock,
        }));

        const configObj = new Config(cwd, undefined, configFile, configBaseDirectory, rules);

        const expectedConfigObj = {
          'require-version': 'error',
          'require-name': 'error',
          'require-scripts': 'error',
        };
        const filePath = './package.json';
        const result = configObj.getConfigForFile(filePath);

        expect(result).toStrictEqual(expectedConfigObj);
        expect(applyExtendsIfSpecified.applyExtendsIfSpecified).toHaveBeenCalledTimes(0);
        expect(applyOverrides.applyOverrides).toHaveBeenCalledTimes(0);
        expect(loadMock).toHaveBeenCalledTimes(1);
        expect(loadMock).toHaveBeenCalledWith(configFile);
        expect(searchMock).toHaveBeenCalledTimes(0);
      });
    });

    describe('when config and configFile are undefined', () => {
      test('a config object should returned with all rules', () => {
        const cwd = process.cwd();
        const configBaseDirectory = '';

        const loadMock = vi.fn();
        const searchMock = vi.fn().mockReturnValue({
          'require-version': 'error',
          'require-name': 'error',
          'require-scripts': 'error',
        });

        // @ts-expect-error-error test
        vi.spyOn(cosmiconfig, 'cosmiconfigSync').mockImplementation(() => ({
          load: loadMock,
          search: searchMock,
        }));

        const configObj = new Config(cwd, undefined, undefined, configBaseDirectory, rules);

        const expectedConfigObj = {
          'require-version': 'error',
          'require-name': 'error',
          'require-scripts': 'error',
        };
        const filePath = './package.json';
        const result = configObj.getConfigForFile(filePath);

        expect(result).toStrictEqual(expectedConfigObj);
        expect(applyExtendsIfSpecified.applyExtendsIfSpecified).toHaveBeenCalledTimes(0);
        expect(applyOverrides.applyOverrides).toHaveBeenCalledTimes(0);
        expect(searchMock).toHaveBeenCalledTimes(1);
        expect(searchMock).toHaveBeenCalledWith(filePath);
        expect(loadMock).toHaveBeenCalledTimes(0);
      });
    });

    describe('when config and configFile are undefined and no config found', () => {
      test('an error should be thrown', () => {
        const cwd = process.cwd();
        const configBaseDirectory = '';

        const loadMock = vi.fn();
        const searchMock = vi.fn();

        // @ts-expect-error-error test
        vi.spyOn(cosmiconfig, 'cosmiconfigSync').mockImplementation(() => ({
          load: loadMock,
          search: searchMock,
        }));

        const configObj = new Config(cwd, undefined, undefined, configBaseDirectory, rules);

        const filePath = './package.json';

        expect(() => {
          configObj.getConfigForFile(filePath);
        }).toThrow(`No npm-package-json-lint configuration found.\n${filePath}`);
      });
    });

    describe('when config and configFile are undefined, config is found, but has no rules', () => {
      test('a config object should returned with all rules', () => {
        const cwd = process.cwd();
        const configBaseDirectory = '';

        const loadMock = vi.fn();
        const searchMock = vi.fn().mockReturnValue({});

        // @ts-expect-error-error test
        vi.spyOn(cosmiconfig, 'cosmiconfigSync').mockImplementation(() => ({
          load: loadMock,
          search: searchMock,
        }));

        const configObj = new Config(cwd, undefined, undefined, configBaseDirectory, rules);

        const filePath = './package.json';

        expect(() => {
          configObj.getConfigForFile(filePath);
        }).toThrow(`No rules specified in configuration.\n${filePath}`);
      });
    });

    describe('when config is defined', () => {
      test('a config object should returned with all rules', () => {
        const cwd = process.cwd();
        const config = {
          rules: {
            'require-version': 'error',
            'require-name': 'error',
            'require-scripts': 'error',
          },
          overrides: [
            {
              patterns: ['**/package.json'],
              rules: {
                'require-name': 'warning',
              },
            },
          ],
        };
        const configBaseDirectory = '';

        const loadMock = vi.fn();
        const searchMock = vi.fn();

        // @ts-expect-error-error test
        vi.spyOn(cosmiconfig, 'cosmiconfigSync').mockImplementation(() => ({
          load: loadMock,
          search: searchMock,
        }));
        vi.spyOn(applyExtendsIfSpecified, 'applyExtendsIfSpecified').mockReturnValue({
          rules: {
            'require-version': 'error',
            'require-name': 'error',
            'require-scripts': 'error',
          },
          overrides: [
            {
              patterns: ['**/package.json'],
              rules: {
                'require-name': 'warning',
              },
            },
          ],
        });
        vi.spyOn(applyOverrides, 'applyOverrides').mockReturnValue({
          'require-version': 'error',
          'require-name': 'warning',
          'require-scripts': 'error',
        });

        const configObj = new Config(cwd, config, undefined, configBaseDirectory, rules);

        const expectedConfigObj = {
          'require-version': 'error',
          'require-name': 'warning',
          'require-scripts': 'error',
        };
        const filePath = './package.json';
        const result = configObj.getConfigForFile(filePath);

        expect(result).toStrictEqual(expectedConfigObj);
        expect(applyExtendsIfSpecified.applyExtendsIfSpecified).toHaveBeenCalledTimes(1);
        expect(applyExtendsIfSpecified.applyExtendsIfSpecified).toHaveBeenCalledWith(config, 'PassedConfig');
        expect(applyOverrides.applyOverrides).toHaveBeenCalledTimes(1);
        expect(applyOverrides.applyOverrides).toHaveBeenCalledWith(cwd, filePath, config.rules, config.overrides);
        expect(searchMock).toHaveBeenCalledTimes(0);
        expect(loadMock).toHaveBeenCalledTimes(0);
      });
    });
  });
});
