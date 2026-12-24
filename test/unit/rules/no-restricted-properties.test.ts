import {describe, expect, test} from 'vitest';
import {lint, ruleType, minItems} from '../../../src/rules/no-restricted-properties';
import {Severity} from '../../../src/types/severity';

describe('no-restricted-properties Unit Tests', () => {
  describe('a rule type value should be exported', () => {
    test('it should equal "array"', () => {
      expect(ruleType).toStrictEqual('array');
    });
  });

  describe('a minItems value should be exported', () => {
    test('it should equal 1', () => {
      expect(minItems).toStrictEqual(1);
    });
  });

  describe('when package.json has one restricted property', () => {
    test('LintIssue object should be returned', () => {
      const packageJsonData = {
        name: 'my-package',
        bundledDependencies: ['dummy-value'],
      };
      const response = lint(packageJsonData, Severity.Error, ['bundledDependencies', 'bundleDependencies']);

      expect(response.lintId).toStrictEqual('no-restricted-properties');
      expect(response.severity).toStrictEqual('error');
      expect(response.node).toStrictEqual('bundledDependencies');
      expect(response.lintMessage).toStrictEqual(
        'You are using a restricted property. Please remove it. Restricted properties found: bundledDependencies',
      );
    });
  });

  describe('when package.json has several restricted properties', () => {
    test('LintIssue object should list each of them', () => {
      const packageJsonData = {
        bundleDependencies: true,
        files: ['dist'],
        name: 'my-package',
      };
      const response = lint(packageJsonData, Severity.Warning, ['bundleDependencies', 'files', 'man']);

      expect(response.lintId).toStrictEqual('no-restricted-properties');
      expect(response.severity).toStrictEqual('warning');
      expect(response.node).toStrictEqual('bundleDependencies, files');
      expect(response.lintMessage).toStrictEqual(
        'You are using a restricted property. Please remove it. Restricted properties found: bundleDependencies, files',
      );
    });
  });

  describe('when a restricted property is set to a falsy value', () => {
    test('LintIssue object should be returned', () => {
      const packageJsonData = {
        bundleDependencies: false,
      };
      const response = lint(packageJsonData, Severity.Error, ['bundleDependencies']);

      expect(response.node).toStrictEqual('bundleDependencies');
    });
  });

  describe('when package.json does not have any restricted property', () => {
    test('null should be returned', () => {
      const packageJsonData = {
        name: 'my-package',
      };
      const response = lint(packageJsonData, Severity.Error, ['bundledDependencies', 'files']);

      expect(response).toBeNull();
    });
  });
});
