import {describe, expect, test} from 'vitest';
import {lint, ruleType} from '../../../src/rules/prefer-absolute-version-peerDependencies';
import {Severity} from '../../../src/types/severity';

const nodeName = 'peerDependencies';

describe('prefer-absolute-version-peerDependencies Unit Tests', () => {
  describe('a rule type value should be exported', () => {
    test('it should equal "optionalObject"', () => {
      expect(ruleType).toStrictEqual('optionalObject');
    });
  });

  describe('when package.json has node with an invalid value', () => {
    test('LintIssue object should be returned', () => {
      const packageJsonData = {
        peerDependencies: {
          'npm-package-json-lint': '~1.0.0',
        },
      };
      const severity = Severity.Error;
      const config = {
        expections: ['grunt-npm-package-json-lint'],
      };
      const response = lint(packageJsonData, severity, config);

      expect(response.lintId).toStrictEqual('prefer-absolute-version-peerDependencies');
      expect(response.severity).toStrictEqual(severity);
      expect(response.node).toStrictEqual(nodeName);
      expect(response.lintMessage).toStrictEqual(
        'You are using an invalid version range. Please use absolute versions. Invalid peerDependencies include: npm-package-json-lint',
      );
    });
  });

  describe('when package.json has node with a valid value', () => {
    test('true should be returned', () => {
      const packageJsonData = {
        peerDependencies: {
          'gulp-npm-package-json-lint': '1.0.0',
        },
      };
      const severity = Severity.Error;
      const config = {
        expections: ['grunt-npm-package-json-lint'],
      };
      const response = lint(packageJsonData, severity, config);

      expect(response).toBeNull();
    });
  });

  describe('when package.json has a mix of absolute versions and ranges', () => {
    test('LintIssue object should be returned listing only the offending peerDependencies', () => {
      const packageJsonData = {
        peerDependencies: {
          pinned: '1.2.3',
          ranged: '^1.0.0',
        },
      };
      const response = lint(packageJsonData, Severity.Error, {});

      expect(response.lintId).toStrictEqual('prefer-absolute-version-peerDependencies');
      expect(response.node).toStrictEqual('peerDependencies');
      expect(response.lintMessage).toStrictEqual(
        'You are using an invalid version range. Please use absolute versions. Invalid peerDependencies include: ranged',
      );
    });
  });

  describe('when package.json only has non-semver specs', () => {
    test('null should be returned', () => {
      const packageJsonData = {
        peerDependencies: {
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
      const severity = Severity.Error;
      const config = {
        expections: ['grunt-npm-package-json-lint'],
      };
      const response = lint(packageJsonData, severity, config);

      expect(response).toBeNull();
    });
  });
});
