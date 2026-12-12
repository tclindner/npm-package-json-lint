import type {PackageJson} from 'type-fest';
import {exists} from '../validators/property';
import {LintIssue} from '../lint-issue';
import {RuleType} from '../types/rule-type';
import {Severity} from '../types/severity';

const lintId = 'no-restricted-properties';

export const ruleType = RuleType.Array;

export const minItems = 1;

export const lint = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  packageJsonData: PackageJson | any,
  severity: Severity,
  restrictedProperties: string[],
): LintIssue | null => {
  const presentProperties = restrictedProperties.filter((property) => exists(packageJsonData, property));

  if (presentProperties.length === 0) {
    return null;
  }

  const propertyList = presentProperties.join(', ');

  return new LintIssue(
    lintId,
    severity,
    propertyList,
    `You are using a restricted property. Please remove it. Restricted properties found: ${propertyList}`,
  );
};
