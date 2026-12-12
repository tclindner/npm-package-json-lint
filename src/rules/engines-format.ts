import semver from 'semver';
import type {PackageJson} from 'type-fest';
import {LintIssue} from '../lint-issue';
import {RuleType} from '../types/rule-type';
import {Severity} from '../types/severity';
import {isObject} from '../validators/type';

const lintId = 'engines-format';
const nodeName = 'engines';

export const ruleType = RuleType.Standard;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const lint = (packageJsonData: PackageJson | any, severity: Severity): LintIssue | null => {
  if (!packageJsonData.hasOwnProperty(nodeName) || !isObject(packageJsonData, nodeName)) {
    // A missing node is handled by require-engines and an invalid type by engines-type
    return null;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const engines: Record<string, any> = packageJsonData[nodeName];
  const invalidEngine = Object.keys(engines).find(
    (engineName) => typeof engines[engineName] !== 'string' || semver.validRange(engines[engineName]) === null,
  );

  if (!invalidEngine) {
    return null;
  }

  const versionRange = engines[invalidEngine];
  const message =
    typeof versionRange === 'string'
      ? `engines, ${invalidEngine} version range is invalid. Currently set to ${versionRange}`
      : `engines, ${invalidEngine} version range must be a string. Currently set to ${JSON.stringify(versionRange)}`;

  return new LintIssue(lintId, severity, nodeName, message);
};
