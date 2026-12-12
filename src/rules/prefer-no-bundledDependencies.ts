import type {PackageJson} from 'type-fest';
import {exists} from '../validators/property';
import {LintIssue} from '../lint-issue';
import {RuleType} from '../types/rule-type';
import {Severity} from '../types/severity';

const lintId = 'prefer-no-bundledDependencies';
// npm accepts both spellings, so check each one.
const nodeNames = ['bundledDependencies', 'bundleDependencies'];

export const ruleType = RuleType.Standard;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const lint = (packageJsonData: PackageJson | any, severity: Severity): LintIssue | null => {
  const nodeName = nodeNames.find((name) => exists(packageJsonData, name));

  return nodeName ? new LintIssue(lintId, severity, nodeName, `${nodeName} should not be defined`) : null;
};
