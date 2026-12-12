import {lint, ruleType} from '../../../src/rules/prefer-no-bundledDependencies';
import {Severity} from '../../../src/types/severity';

describe('prefer-no-bundledDependencies Unit Tests', () => {
  describe('a rule type value should be exported', () => {
    test('it should equal "standard"', () => {
      expect(ruleType).toStrictEqual('standard');
    });
  });

  describe('when package.json has bundledDependencies node', () => {
    test('LintIssue object should be returned', () => {
      const packageJsonData = {
        bundledDependencies: ['dummy-value'],
      };
      const response = lint(packageJsonData, Severity.Error);

      expect(response.lintId).toStrictEqual('prefer-no-bundledDependencies');
      expect(response.severity).toStrictEqual('error');
      expect(response.node).toStrictEqual('bundledDependencies');
      expect(response.lintMessage).toStrictEqual('bundledDependencies should not be defined');
    });
  });

  describe('when package.json has bundleDependencies node', () => {
    test('LintIssue object should be returned', () => {
      const packageJsonData = {
        bundleDependencies: true,
      };
      const response = lint(packageJsonData, Severity.Error);

      expect(response.lintId).toStrictEqual('prefer-no-bundledDependencies');
      expect(response.severity).toStrictEqual('error');
      expect(response.node).toStrictEqual('bundleDependencies');
      expect(response.lintMessage).toStrictEqual('bundleDependencies should not be defined');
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
