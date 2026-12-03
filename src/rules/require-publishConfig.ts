import type {PackageJson} from 'type-fest';
import {LintIssue} from '../lint-issue';
import {RuleType} from '../types/rule-type';
import {Severity} from '../types/severity';

const lintId = 'require-publishConfig';
const nodeName = 'publishConfig';
const message = 'publishConfig is required';

export const ruleType = RuleType.Standard;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const lint = (packageJsonData: PackageJson | any, severity: Severity): LintIssue | null =>
  // npm never publishes private packages, so publishConfig has no effect on them
  packageJsonData.private === true || packageJsonData.hasOwnProperty(nodeName)
    ? null
    : new LintIssue(lintId, severity, nodeName, message);
