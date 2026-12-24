#!/usr/bin/env node

import chalk from 'chalk';
import meow from 'meow';
import {NpmPackageJsonLint} from './npm-package-json-lint';
import {write} from './console-reporter';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const debug = require('debug')('npm-package-json-lint:cli');

const exitCodes = {
  zeroClean: 0,
  twoLintErrorsDetected: 2,
  runTimeException: 3,
  exceedMaxWarnings: 4,
};

// configure CLI
const {input, flags} = meow(
  `
      Usage
        $ npmPkgJsonLint <patterns>

      Options
        --quiet, -q Report errors only
        --noConfigFiles, -ncf Disables use of .npmpackagejsonlintrc.json files, npmpackagejsonlint.config.js files, and npmpackagejsonlint object in package.json file.
        --configFile, -c File path of .npmpackagejsonlintrc.json
        --ignorePath, -i Path to a file containing patterns that describe files to ignore. The path can be absolute or relative to process.cwd(). By default, npm-package-json-lint looks for .npmpackagejsonlintignore in process.cwd().
        --maxWarnings, -mw Maximum number of warnings that can be detected before an error is thrown.

      Examples
        $ npmPkgJsonLint --version
        $ npmPkgJsonLint .
        $ npmPkgJsonLint ./packages
        $ npmPkgJsonLint ./package1 ./package2
        $ npmPkgJsonLint -c ./config/.npmpackagejsonlintrc.json .
        $ npmPkgJsonLint --configFile ./config/npmpackagejsonlint.config.json .
        $ npmPkgJsonLint -q .
        $ npmPkgJsonLint --quiet ./packages
        $ npmPkgJsonLint . --ignorePath .gitignore
        $ npmPkgJsonLint . -i .gitignore
        $ npmPkgJsonLint . --maxWarnings 10
        $ npmPkgJsonLint . -mw 10
`,
  {
    importMeta: {url: import.meta.url} as ImportMeta,
    flags: {
      quiet: {
        type: 'boolean',
        shortFlag: 'q',
        default: false,
      },
      noConfigFiles: {
        type: 'boolean',
        aliases: ['ncf'],
        default: false,
      },
      configFile: {
        type: 'string',
        shortFlag: 'c',
        default: '',
      },
      ignorePath: {
        type: 'string',
        shortFlag: 'i',
        default: '',
      },
      maxWarnings: {
        type: 'number',
        aliases: ['mw'],
        default: 10000000,
      },
    },
  },
);

// Validate
const noPatternsProvided = 0;
let patterns = input;

debug(`patterns: ${patterns}`);

if (patterns.length === noPatternsProvided) {
  debug(`No lint targets provided, defaulting to "."`);
  console.log(chalk.red.bold('No lint targets provided, defaulting to the current working directory.'));

  patterns = ['.'];
}

try {
  let exitCode = exitCodes.zeroClean;
  const noIssues = 0;

  debug(`Creating NpmPackageJsonLint instance`);
  const npmPackageJsonLint = new NpmPackageJsonLint({
    cwd: process.cwd(),
    configFile: flags.configFile,
    patterns,
    ignorePath: flags.ignorePath,
    quiet: flags.quiet,
  });
  const linterOutput = npmPackageJsonLint.lint();

  debug(`NpmPackageJsonLint.lint complete`);

  debug(`Reporter.write starting`);
  write(linterOutput, flags.quiet);
  debug(`Reporter.write complete`);

  if (linterOutput.warningCount > flags.maxWarnings) {
    debug(`Max warnings exceeded`);
    exitCode = exitCodes.exceedMaxWarnings;
  }

  if (linterOutput.errorCount > noIssues) {
    debug(`Lint errors detected`);
    exitCode = exitCodes.twoLintErrorsDetected;
  }

  process.exit(exitCode);
} catch (error) {
  console.log(chalk.red.bold(error.message));
  process.exit(exitCodes.runTimeException);
}
