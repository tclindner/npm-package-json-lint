import {describe, expect, test} from 'vitest';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const {spawnSync} = require('node:child_process');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pkg = require('../../package.json');

const relativePathToCli = './dist/cli.js';

// Paths to config file and package.json fixtures
const fixturesPath = './test/fixtures';
const validFixturesPath = `${fixturesPath}/valid`;
const validRcFile = `${validFixturesPath}/.npmpackagejsonlintrc.json`;
const validPkg = `${validFixturesPath}/package.json`;
const errorFixturesPath = `${fixturesPath}/errors`;
const errorPkg = `${errorFixturesPath}/package.json`;
const errorRcFile = `${errorFixturesPath}/.npmpackagejsonlintrc.json`;
const warningFixturesPath = `${fixturesPath}/warnings`;
const warningPkg = `${warningFixturesPath}/package.json`;
const warningRcFile = `${warningFixturesPath}/.npmpackagejsonlintrc.json`;
const errAndWarnsFixturesPath = `${fixturesPath}/errorsAndWarnings`;
const errorWarningPkg = `${errAndWarnsFixturesPath}/package.json`;
const errorWarningRcFile = `${errAndWarnsFixturesPath}/.npmpackagejsonlintrc.json`;
const configJsFileFixturesPath = `${fixturesPath}/configJavaScriptFile`;
const configJavaScriptFile = `${configJsFileFixturesPath}/npmpackagejsonlint.config.js`;
const configJavaScriptFilePkg = `${configJsFileFixturesPath}/package.json`;
const pkgJsonPropFixturePath = `${fixturesPath}/packageJsonProperty`;
const packageJsonPropertyPkg = `${pkgJsonPropFixturePath}/package.json`;
const invalidFixturesPath = `${fixturesPath}/invalidConfig`;
const invalidRcFile = `${invalidFixturesPath}/.npmpackagejsonlintrc.json`;
const invalidPkgJsonPropertyPkg = `${invalidFixturesPath}/package.json`;
const invalidConfigJsFile = `${invalidFixturesPath}/npmpackagejsonlint.config.json`;
const extendsBuiltInFixturesPath = `${fixturesPath}/extendsBuiltIn`;
const extendsBuiltInPkg = `${extendsBuiltInFixturesPath}/package.json`;
const extendsBuiltInRcFile = `${extendsBuiltInFixturesPath}/.npmpackagejsonlintrc.json`;

// Exit codes
const zeroClean = 0;
const twoLintErrorsDetected = 2;
const threeRunTimeException = 3;

// Force child process to run without colors
const {env} = process;

// @ts-expect-error-error test
env.FORCE_COLOR = 0;

describe('cli Integration Tests', () => {
  describe('when the help command is run', () => {
    const expected = `
  Configurable linter for package.json files.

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
    $ npmPkgJsonLint . -mw 10\n\n`;

    test('with --help, a list of commands is printed', () => {
      const cli = spawnSync(relativePathToCli, ['--help']);

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(zeroClean);
    });
  });

  describe('when the version command is run', () => {
    const expected = `${pkg.version}\n`;

    test('with --version, a list of commands is printed', () => {
      const cli = spawnSync(relativePathToCli, ['--version']);

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(zeroClean);
    });
  });

  // NOTE: also tests loading config and package.json files
  describe('when the cli is run without targets', () => {
    test('patterns default to "."', () => {
      const cli = spawnSync(relativePathToCli, ['--configFile', warningRcFile], {env});
      const expected = `No lint targets provided, defaulting to the current working directory.

./test/fixtures/config-file-with-overrides/package.json
WARNING require-license - node: license - license is required
0 errors
1 warning

./test/fixtures/configJavaScriptFile/package.json
WARNING require-license - node: license - license is required
0 errors
1 warning

${errorPkg}
WARNING require-license - node: license - license is required
0 errors
1 warning

${errorWarningPkg}
WARNING require-license - node: license - license is required
0 errors
1 warning

./test/fixtures/extendsBuiltIn/package.json
ERROR require-author - node: author - author is required
ERROR require-description - node: description - description is required
ERROR require-devDependencies - node: devDependencies - devDependencies is required
ERROR require-homepage - node: homepage - homepage is required
ERROR require-keywords - node: keywords - keywords is required
WARNING require-license - node: license - license is required
ERROR require-repository - node: repository - repository is required
ERROR require-version - node: version - version is required
7 errors
1 warning

./test/fixtures/hierarchyWithoutRoot/package.json
WARNING require-license - node: license - license is required
0 errors
1 warning

./test/fixtures/ignorePath/package.json
WARNING require-license - node: license - license is required
0 errors
1 warning

./test/fixtures/invalidConfig/package.json
WARNING require-license - node: license - license is required
0 errors
1 warning

./test/fixtures/npmPackageJsonLintIgnore/package.json
WARNING require-license - node: license - license is required
0 errors
1 warning

./test/fixtures/overrides/package.json
WARNING require-license - node: license - license is required
0 errors
1 warning

${packageJsonPropertyPkg}
WARNING require-license - node: license - license is required
0 errors
1 warning

./test/fixtures/valid/package.json
WARNING require-license - node: license - license is required
0 errors
1 warning

${warningPkg}
WARNING require-license - node: license - license is required
0 errors
1 warning

./test/fixtures/hierarchyWithoutRoot/subdirectory/package.json
WARNING require-license - node: license - license is required
0 errors
1 warning

./test/fixtures/ignorePath/ignoredDirectory/package.json
ERROR require-author - node: author - author is required
WARNING require-license - node: license - license is required
1 error
1 warning

./test/fixtures/npmPackageJsonLintIgnore/ignoredDirectory/package.json
ERROR require-author - node: author - author is required
WARNING require-license - node: license - license is required
1 error
1 warning

./test/fixtures/config-file-with-overrides/packages/my-package/package.json
WARNING require-license - node: license - license is required
0 errors
1 warning

Totals
9 errors
17 warnings
0 files ignored
`;

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });
  });

  describe('when the cli is run without quiet', () => {
    test('and one error, zero warnings is expected', () => {
      const cli = spawnSync(relativePathToCli, ['-c', errorRcFile, errorPkg], {env});
      const expected = `
${errorPkg}
ERROR require-scripts - node: scripts - scripts is required
1 error
0 warnings
`;

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });

    test('and no errors, one warning is expected', () => {
      const cli = spawnSync(relativePathToCli, ['--configFile', warningRcFile, warningPkg], {env});
      const expected = `
${warningPkg}
WARNING require-license - node: license - license is required
0 errors
1 warning
`;

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(zeroClean);
    });

    test('and one error, one warning is expected', () => {
      const cli = spawnSync(relativePathToCli, ['-c', errorWarningRcFile, errorWarningPkg], {env});
      const expected = `
${errorWarningPkg}
WARNING require-license - node: license - license is required
ERROR require-scripts - node: scripts - scripts is required
1 error
1 warning
`;

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });
  });

  describe('when the cli is run and quiet is set', () => {
    test('and no errors, no warnings is expected', () => {
      const cli = spawnSync(relativePathToCli, ['-c', validRcFile, '-q', validPkg], {env});
      const expected = '';

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(zeroClean);
    });

    test('and one error, zero warnings is expected', () => {
      const cli = spawnSync(relativePathToCli, ['-c', errorRcFile, errorPkg, '-q'], {env});
      const expected = `
${errorPkg}
ERROR require-scripts - node: scripts - scripts is required
1 error
`;

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });

    test('and no errors, one warning is expected', () => {
      const cli = spawnSync(relativePathToCli, ['--configFile', warningRcFile, warningPkg, '--quiet'], {env});
      const expected = '';

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.status).toStrictEqual(zeroClean);
    });

    test('and one error, one warning is expected', () => {
      const cli = spawnSync(relativePathToCli, ['-c', errorWarningRcFile, errorWarningPkg, '--quiet'], {env});
      const expected = `
${errorWarningPkg}
ERROR require-scripts - node: scripts - scripts is required
1 error
`;

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });
  });

  describe('when the cli has the config as a package.json property', () => {
    test('and one error, one warning is expected', () => {
      const cli = spawnSync(relativePathToCli, [packageJsonPropertyPkg], {env});
      const expected = `
${packageJsonPropertyPkg}
WARNING require-license - node: license - license is required
ERROR require-scripts - node: scripts - scripts is required
1 error
1 warning
`;

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });
  });

  describe('when the cli has the config as a JavaScript export', () => {
    test('and one error, one warning is expected', () => {
      const cli = spawnSync(relativePathToCli, ['-c', configJavaScriptFile, configJavaScriptFilePkg], {env});
      const expected = `
${configJavaScriptFilePkg}
WARNING require-license - node: license - license is required
ERROR require-scripts - node: scripts - scripts is required
1 error
1 warning
`;

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });
  });

  describe('when the cli is run with invalid config', () => {
    test('invalid rcfile', () => {
      const cli = spawnSync(relativePathToCli, ['-c', invalidRcFile, validPkg], {env});

      expect(cli.status).toStrictEqual(threeRunTimeException);
    });

    test('invalid package.json config property', () => {
      const cli = spawnSync(relativePathToCli, [invalidPkgJsonPropertyPkg]);

      expect(cli.status).toStrictEqual(threeRunTimeException);
    });

    test('invalid JavaScript config file', () => {
      const cli = spawnSync(relativePathToCli, ['-c', invalidConfigJsFile, validPkg], {env});

      expect(cli.status).toStrictEqual(threeRunTimeException);
    });
  });

  describe('when the cli is run with a config that extends the built-in default config', () => {
    test('and one error, zero warnings is expected', () => {
      const cli = spawnSync(relativePathToCli, ['-c', extendsBuiltInRcFile, extendsBuiltInPkg], {env});
      const expected = `
${extendsBuiltInPkg}
ERROR require-version - node: version - version is required
1 error
0 warnings
`;

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });
  });

  describe('when the cli is run against all fixtures using pattern', () => {
    test('each file results and totals will be output', () => {
      const cli = spawnSync(
        relativePathToCli,
        [
          validFixturesPath,
          errorFixturesPath,
          warningFixturesPath,
          errAndWarnsFixturesPath,
          configJsFileFixturesPath,
          pkgJsonPropFixturePath,
        ],
        {env},
      );
      const expected = `
${errorPkg}
ERROR require-scripts - node: scripts - scripts is required
1 error
0 warnings

${warningPkg}
WARNING require-license - node: license - license is required
0 errors
1 warning

${errorWarningPkg}
WARNING require-license - node: license - license is required
ERROR require-scripts - node: scripts - scripts is required
1 error
1 warning

${configJavaScriptFilePkg}
WARNING require-license - node: license - license is required
ERROR require-scripts - node: scripts - scripts is required
1 error
1 warning

${packageJsonPropertyPkg}
WARNING require-license - node: license - license is required
ERROR require-scripts - node: scripts - scripts is required
1 error
1 warning

Totals
4 errors
4 warnings
0 files ignored
`;

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });
  });

  describe('when the cli is run using a config file with overrides and nested packages', () => {
    test('run for main pkg. results and totals will be output', () => {
      const cli = spawnSync('../../../dist/cli.js', ['-c', '.npmpackagejsonlintrc.json', './package.json'], {
        env,
        cwd: './test/fixtures/config-file-with-overrides',
      });
      const expected = `
./package.json
ERROR require-private - node: private - private is required
1 error
0 warnings
`;

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });

    test('run for sub pkg. results and totals will be output', () => {
      const cli = spawnSync(
        '../../../dist/cli.js',
        ['-c', '.npmpackagejsonlintrc.json', './packages/my-package/package.json'],
        {
          env,
          cwd: './test/fixtures/config-file-with-overrides',
        },
      );
      const expected = `
./packages/my-package/package.json
ERROR require-repository-directory - node: repository - repository object missing directory property
1 error
0 warnings
`;

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });
  });

  describe('when the cli is run against a monorepo with overrides', () => {
    test('each file results and totals will be output', () => {
      const cli = spawnSync('../../../dist/cli.js', [`**/package.json`], {
        env,
        cwd: './test/fixtures/monorepo',
      });
      const expected = `
./package.json
ERROR license-type - node: license - Type should be a string
1 error
0 warnings

./packages/packageOne/package.json
WARNING license-type - node: license - Type should be a string
ERROR prefer-property-order - node:  - Your package.json properties are not in the desired order. Please move "author" after "license".
1 error
1 warning

./packages/packageTwo/package.json
WARNING license-type - node: license - Type should be a string
ERROR valid-values-author - node: author - Invalid value for author. Current value is Thomas Lindner. Value values include: TC.
1 error
1 warning

Totals
3 errors
2 warnings
0 files ignored
`;

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });

    describe('when the cli is run against a monorepo without directory input', () => {
      test('each file results and totals will be output', () => {
        const cli = spawnSync('../../../dist/cli.js', [`.`], {
          env,
          cwd: './test/fixtures/monorepo',
        });
        const expected = `
./package.json
ERROR license-type - node: license - Type should be a string
1 error
0 warnings

./packages/packageOne/package.json
WARNING license-type - node: license - Type should be a string
ERROR prefer-property-order - node:  - Your package.json properties are not in the desired order. Please move "author" after "license".
1 error
1 warning

./packages/packageTwo/package.json
WARNING license-type - node: license - Type should be a string
ERROR valid-values-author - node: author - Invalid value for author. Current value is Thomas Lindner. Value values include: TC.
1 error
1 warning

Totals
3 errors
2 warnings
0 files ignored
`;

        expect(cli.stdout.toString()).toStrictEqual(expected);
        expect(cli.stderr.toString()).toStrictEqual('');
        expect(cli.status).toStrictEqual(twoLintErrorsDetected);
      });
    });
  });

  describe('when the cli is run against a sibling package outside cwd', () => {
    const siblingCwd = './test/fixtures/monorepo/packages/packageOne';
    const expected = `
../packageTwo/package.json
ERROR license-type - node: license - Type should be a string
1 error
0 warnings
`;

    test('with a ../ directory pattern, the sibling is linted', () => {
      const cli = spawnSync('../../../../../dist/cli.js', ['../packageTwo'], {
        env,
        cwd: siblingCwd,
      });

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });

    test('with a ../ file pattern, the sibling is linted', () => {
      const cli = spawnSync('../../../../../dist/cli.js', ['../packageTwo/package.json'], {
        env,
        cwd: siblingCwd,
      });

      expect(cli.stdout.toString()).toStrictEqual(expected);
      expect(cli.stderr.toString()).toStrictEqual('');
      expect(cli.status).toStrictEqual(twoLintErrorsDetected);
    });
  });
});
