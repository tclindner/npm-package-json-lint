---
id: no-absolute-version-devDependencies
title: no-absolute-version-devDependencies
---

Enabling this rule will result in an error being generated if one of the dependencies in `devDependencies` uses absolute versions.

An absolute version is a single exact version such as `1.2.3`, `=1.2.3` or `1.2.3-beta.1`. Specs that are not semver versions or ranges, such as dist-tags (`latest`), npm aliases (`npm:pkg@^1.0.0`), and `file:`, `link:`, `workspace:`, git and URL specs, are ignored by this rule.

## Example .npmpackagejsonlintrc configuration

```json
{
  "rules": {
    "no-absolute-version-devDependencies": "error"
  }
}
```

With exceptions

```json
{
  "rules": {
    "no-absolute-version-devDependencies": ["error", {
      "exceptions": ["myModule"]
    }]
  }
}
```

## Rule Details

### *Incorrect* example(s)

```json
{
  "devDependencies": {
    "grunt-npm-package-json-lint": "0.3.0"
  }
}
```

```json
{
  "devDependencies": {
    "grunt-npm-package-json-lint": "=0.3.0"
  }
}
```

```json
{
  "devDependencies": {
    "grunt-npm-package-json-lint": "0.3.0",
    "gulp-npm-package-json-lint": "^0.3.0"
  }
}
```

### *Correct* example(s)

```json
{
  "devDependencies": {
    "gulp-npm-package-json-lint": "^0.3.0"
  }
}
```

```json
{
  "devDependencies": {
    "gulp-npm-package-json-lint": "~0.3.0"
  }
}
```

```json
{
  "devDependencies": {
    "gulp-npm-package-json-lint": ">=0.3.0"
  }
}
```

```json
{
  "devDependencies": {
    "gulp-npm-package-json-lint": "<=0.3.0"
  }
}
```

```json
{
  "devDependencies": {
    "gulp-npm-package-json-lint": "*"
  }
}
```

## Shorthand for disabling the rule in .npmpackagejsonlintrc configuration

```json
{
  "rules": {
    "no-absolute-version-devDependencies": "off"
  }
}
```

## History

* Reports any dependency that uses an absolute version, instead of only when every dependency uses one, in version 12.0.0
* Improved messaging when an invalid configuration is detected in version 6.3.0
* Introduced in version 3.2.0
