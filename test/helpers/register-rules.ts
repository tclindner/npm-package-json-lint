import {readdirSync} from 'node:fs';
import Module, {createRequire} from 'node:module';
import path from 'node:path';

/*
`Rules.get()` loads rules with a synchronous `require()` of a file path. That works for the built CommonJS output, but
in the unit tests the path points at a TypeScript source file, and Vitest does not transform files loaded by `require()`.

Importing this file loads every rule through Vitest and puts the results in Node's `require()` cache, so `Rules.get()`
returns the same module instances (and coverage) that the test files get when they import a rule directly.
*/
const nodeRequire = createRequire(import.meta.url);
const rulesDirectory = path.resolve(import.meta.dirname, '../../src/rules');

await Promise.all(
  readdirSync(rulesDirectory).map(async (fileName) => {
    const filePath = path.join(rulesDirectory, fileName);
    const ruleModule = new Module(filePath);

    ruleModule.exports = await import(filePath);
    ruleModule.loaded = true;
    nodeRequire.cache[filePath] = ruleModule;
  }),
);
