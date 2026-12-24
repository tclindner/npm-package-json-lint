import {describe, expect, test} from 'vitest';
import chalk from 'chalk';
import {LintIssue} from '../../src/lint-issue';
import {Severity} from '../../src/types/severity';

describe('LintIssue Unit Tests', () => {
  describe('constructor', () => {
    describe('when a new object is created', () => {
      const lintIssue = new LintIssue('lintId', Severity.Error, 'node', 'lintMessage');

      test('the lintId should be set', () => {
        expect(lintIssue.lintId).toStrictEqual('lintId');
      });

      test('the severity should be set', () => {
        expect(lintIssue.severity).toStrictEqual('error');
      });

      test('the node should be set', () => {
        expect(lintIssue.node).toStrictEqual('node');
      });

      test('the lintMessage should be set', () => {
        expect(lintIssue.lintMessage).toStrictEqual('lintMessage');
      });
    });
  });

  describe('toString method', () => {
    describe('when the severity is an error', () => {
      test('the formattedMessage should equal', () => {
        const formattedSeverity = chalk.bgRedBright('ERROR');
        const formattedLintId = chalk.cyan.bold('lintId');
        const formattedNode = chalk.magenta.bold('node');
        const formattedMessage = chalk.red.bold('lintMessage');
        const output = `${formattedSeverity} ${formattedLintId} - node: ${formattedNode} - ${formattedMessage}`;
        const lintIssue = new LintIssue('lintId', Severity.Error, 'node', 'lintMessage');

        expect(lintIssue.toString()).toStrictEqual(output);
      });

      test('when an array with one error is passed a formatted message should be returned saying there is one error', () => {
        const formattedSeverity = chalk.bgYellowBright('WARNING');
        const formattedLintId = chalk.cyan.bold('lintId');
        const formattedNode = chalk.magenta.bold('node');
        const formattedMessage = chalk.yellow('lintMessage');
        const output = `${formattedSeverity} ${formattedLintId} - node: ${formattedNode} - ${formattedMessage}`;
        const lintIssue = new LintIssue('lintId', Severity.Warning, 'node', 'lintMessage');

        expect(lintIssue.toString()).toStrictEqual(output);
      });
    });
  });
});
