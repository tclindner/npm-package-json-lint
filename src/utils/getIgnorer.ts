import fs from 'node:fs';
import path from 'node:path';
import ignore, {Ignore} from 'ignore';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const debug = require('debug')('npm-package-json-lint:getIgnorer');

const DEFAULT_IGNORE_FILENAME = '.npmpackagejsonlintignore';
const FILE_NOT_FOUND_ERROR_CODE = 'ENOENT';

/**
Generates ignorer based on ignore file content.

@param cwd Current work directory.
@param ignorePath Ignore path.
@returns An instance of an Ignorer
*/
// eslint-disable-next-line unicorn/prefer-default-parameters -- ignorePath is always a string (defaults to '' upstream, never undefined), so a default parameter would never trigger
export const getIgnorer = (cwd: string, ignorePath: string): Ignore => {
  const ignoreFilePath = ignorePath || DEFAULT_IGNORE_FILENAME;

  debug(`ignoreFilePath: ${ignoreFilePath}`);
  const absoluteIgnoreFilePath = path.isAbsolute(ignoreFilePath) ? ignoreFilePath : path.resolve(cwd, ignoreFilePath);

  debug(`absoluteIgnoreFilePath: ${absoluteIgnoreFilePath}`);
  let ignoreText = '';

  try {
    ignoreText = fs.readFileSync(absoluteIgnoreFilePath, 'utf8');
  } catch (readError) {
    if (readError.code !== FILE_NOT_FOUND_ERROR_CODE) {
      throw readError;
    }
  }

  debug('Ignore text added');

  // Files outside cwd (e.g. `npmPkgJsonLint ../sibling`) produce `../` relative paths.
  // `ignore` throws on those by default, so allow them. Patterns are relative to cwd, so they won't match.
  return ignore({allowRelativePaths: true}).add(ignoreText);
};
