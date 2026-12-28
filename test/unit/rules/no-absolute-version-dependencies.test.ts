import {describe, expect, test} from 'vitest';
import {lint, ruleType} from '../../../src/rules/no-absolute-version-dependencies';
import {Severity} from '../../../src/types/severity';

describe('no-absolute-version-dependencies Unit Tests', () => {
  describe('a rule type value should be exported', () => {
    test('it should equal "optionalObject"', () => {
      expect(ruleType).toStrictEqual('optionalObject');
    });
  });

  describe('when package.json has node with an invalid value', () => {
    test('LintIssue object should be returned', () => {
      const packageJsonData = {
        dependencies: {
          'npm-package-json-lint': '1.0.0',
        },
      };
      const response = lint(packageJsonData, Severity.Error, {exceptions: ['grunt-npm-package-json-lint']});

      expect(response.lintId).toStrictEqual('no-absolute-version-dependencies');
      expect(response.severity).toStrictEqual('error');
      expect(response.node).toStrictEqual('dependencies');
      expect(response.lintMessage).toStrictEqual(
        'You are using an invalid version range. Please do not use absolute versions. Invalid dependencies include: npm-package-json-lint',
      );
    });
  });

  describe('when package.json has node with an invalid value (= prefixed)', () => {
    test('LintIssue object should be returned', () => {
      const packageJsonData = {
        dependencies: {
          'npm-package-json-lint': '=1.0.0',
        },
      };
      const response = lint(packageJsonData, Severity.Error, {});

      expect(response.lintId).toStrictEqual('no-absolute-version-dependencies');
      expect(response.severity).toStrictEqual('error');
      expect(response.node).toStrictEqual('dependencies');
      expect(response.lintMessage).toStrictEqual(
        'You are using an invalid version range. Please do not use absolute versions. Invalid dependencies include: npm-package-json-lint',
      );
    });
  });

  describe('when package.json has node with a invalid value and config exception', () => {
    test('true should be returned', () => {
      const packageJsonData = {
        dependencies: {
          'gulp-npm-package-json-lint': '=1.0.0',
        },
      };
      const response = lint(packageJsonData, Severity.Error, {exceptions: ['gulp-npm-package-json-lint']});

      expect(response).toBeNull();
    });
  });

  describe('when package.json has node with a valid value', () => {
    test('true should be returned', () => {
      const packageJsonData = {
        dependencies: {
          'gulp-npm-package-json-lint': '~1.0.0',
        },
      };
      const response = lint(packageJsonData, Severity.Error, {});

      expect(response).toBeNull();
    });
  });

  describe('when package.json has node with an invalid value and an exception', () => {
    test('true should be returned', () => {
      const packageJsonData = {
        dependencies: {
          'gulp-npm-package-json-lint': '~1.0.0',
        },
      };
      const response = lint(packageJsonData, Severity.Error, {exceptions: ['grunt-npm-package-json-lint']});

      expect(response).toBeNull();
    });
  });

  describe('when package.json has a mix of absolute versions and ranges', () => {
    test('LintIssue object should be returned listing only the offending dependencies', () => {
      const packageJsonData = {
        dependencies: {
          pinned: '1.2.3',
          ranged: '^1.0.0',
        },
      };
      const response = lint(packageJsonData, Severity.Error, {});

      expect(response.lintId).toStrictEqual('no-absolute-version-dependencies');
      expect(response.node).toStrictEqual('dependencies');
      expect(response.lintMessage).toStrictEqual(
        'You are using an invalid version range. Please do not use absolute versions. Invalid dependencies include: pinned',
      );
    });
  });

  describe('when package.json only has non-semver specs', () => {
    test('null should be returned', () => {
      const packageJsonData = {
        dependencies: {
          alias: 'npm:@babel/core@^7.0.0',
          local: 'file:../local-pkg',
          ws: 'workspace:*',
          git: 'github:user/repo',
          tag: 'latest',
        },
      };
      const response = lint(packageJsonData, Severity.Error, {});

      expect(response).toBeNull();
    });
  });

  describe('when package.json does not have node', () => {
    test('true should be returned', () => {
      const packageJsonData = {};
      const response = lint(packageJsonData, Severity.Error, {});

      expect(response).toBeNull();
    });
  });
});
