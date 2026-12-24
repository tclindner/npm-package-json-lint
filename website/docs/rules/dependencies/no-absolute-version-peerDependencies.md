---
id: no-absolute-version-peerDependencies
title: no-absolute-version-peerDependencies
---

Enabling this rule will result in an error being generated if one of the dependencies in `peerDependencies` uses absolute versions.

An absolute version is a single exact version such as `1.2.3`, `=1.2.3` or `1.2.3-beta.1`. Specs that are not semver versions or ranges, such as dist-tags (`latest`), npm aliases (`npm:pkg@^1.0.0`), and `file:`, `link:`, `workspace:`, git and URL specs, are ignored by this rule.

## Example .npmpackagejsonlintrc configuration

```json
{
  "rules": {
    "no-absolute-version-peerDependencies": "error"
  }
}
```

With exceptions

```json
{
  "rules": {
    "no-absolute-version-peerDependencies": ["error", {
      "exceptions": ["myModule"]
    }]
  }
}
```

## Rule Details

### *Incorrect* example(s)

```json
{
  "peerDependencies": {
    "npm-package-json-lint": "0.3.0"
  }
}
```

```json
{
  "peerDependencies": {
    "npm-package-json-lint": "=0.3.0"
  }
}
```

```json
{
  "peerDependencies": {
    "grunt-npm-package-json-lint": "0.3.0",
    "gulp-npm-package-json-lint": "^0.3.0"
  }
}
```

### *Correct* example(s)

```json
{
  "peerDependencies": {
    "npm-package-json-lint": "^0.3.0"
  }
}
```

```json
{
  "peerDependencies": {
    "npm-package-json-lint": "~0.3.0"
  }
}
```

```json
{
  "peerDependencies": {
    "npm-package-json-lint": ">=0.3.0"
  }
}
```

```json
{
  "peerDependencies": {
    "npm-package-json-lint": "<=0.3.0"
  }
}
```

```json
{
  "peerDependencies": {
    "npm-package-json-lint": "*"
  }
}
```

## Shorthand for disabling the rule in .npmpackagejsonlintrc configuration

```json
{
  "rules": {
    "no-absolute-version-peerDependencies": "off"
  }
}
```

## History

* Reports any dependency that uses an absolute version, instead of only when every dependency uses one, in version 12.0.0
* Introduced in version 10.1.0
