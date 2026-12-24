import {describe, expect, test} from 'vitest';
import {lint, ruleType} from '../../../src/rules/engines-format';
import {Severity} from '../../../src/types/severity';

describe('engines-format Unit Tests', () => {
  describe('a rule type value should be exported', () => {
    test('it should equal "standard"', () => {
      expect(ruleType).toStrictEqual('standard');
    });
  });

  describe('when package.json has an engine with an invalid version range', () => {
    test('LintIssue object should be returned', () => {
      const packageJsonData = {
        engines: {
          node: '>= 18',
          npm: '^6.a.0',
        },
      };
      const response = lint(packageJsonData, Severity.Error);

      expect(response.lintId).toStrictEqual('engines-format');
      expect(response.severity).toStrictEqual('error');
      expect(response.node).toStrictEqual('engines');
      expect(response.lintMessage).toStrictEqual('engines, npm version range is invalid. Currently set to ^6.a.0');
    });
  });

  describe('when package.json has an engine with a non-string version range', () => {
    test('LintIssue object should be returned', () => {
      const packageJsonData = {
        engines: {
          node: 18,
        },
      };
      const response = lint(packageJsonData, Severity.Error);

      expect(response.lintId).toStrictEqual('engines-format');
      expect(response.severity).toStrictEqual('error');
      expect(response.node).toStrictEqual('engines');
      expect(response.lintMessage).toStrictEqual('engines, node version range must be a string. Currently set to 18');
    });
  });

  describe('when package.json has engines with valid version ranges', () => {
    test('null should be returned', () => {
      const packageJsonData = {
        engines: {
          node: '^20.19.0 || >=22.12.0',
          npm: '>=10',
          pnpm: '*',
        },
      };
      const response = lint(packageJsonData, Severity.Error);

      expect(response).toBeNull();
    });
  });

  describe('when package.json has an empty engines object', () => {
    test('null should be returned', () => {
      const packageJsonData = {
        engines: {},
      };
      const response = lint(packageJsonData, Severity.Error);

      expect(response).toBeNull();
    });
  });

  describe('when package.json has engines with an invalid type', () => {
    test('null should be returned', () => {
      const packageJsonData = {
        engines: '^20.0.0',
      };
      const response = lint(packageJsonData, Severity.Error);

      expect(response).toBeNull();
    });
  });

  describe('when package.json does not have node', () => {
    test('null should be returned', () => {
      const packageJsonData = {};
      const response = lint(packageJsonData, Severity.Error);

      expect(response).toBeNull();
    });
  });
});
