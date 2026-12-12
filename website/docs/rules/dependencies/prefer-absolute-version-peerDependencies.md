---
id: prefer-absolute-version-peerDependencies
title: prefer-absolute-version-peerDependencies
---

Enabling this rule will result in an error being generated if one of the dependencies in `peerDependencies` does not use an absolute version.

An absolute version is a single exact version such as `1.2.3`, `=1.2.3` or `1.2.3-beta.1`. Specs that are not semver versions or ranges, such as dist-tags (`latest`), npm aliases (`npm:pkg@^1.0.0`), and `file:`, `link:`, `workspace:`, git and URL specs, are ignored by this rule.

## Example .npmpackagejsonlintrc configuration

```json
{
  "rules": {
    "prefer-absolute-version-peerDependencies": "error"
  }
}
```

With exceptions

```json
{
  "rules": {
    "prefer-absolute-version-peerDependencies": ["error", {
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
    "npm-package-json-lint": "~0.3.0"
  }
}
```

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
    "npm-package-json-lint": "0.3.*"
  }
}
```

```json
{
  "peerDependencies": {
    "npm-package-json-lint": ">0.3.0"
  }
}
```

```json
{
  "peerDependencies": {
    "npm-package-json-lint": "<0.3.0"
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

## Related

* [prefer-caret-version-peerDependencies](prefer-caret-version-peerDependencies.md)
* [prefer-tilde-version-peerDependencies](prefer-tilde-version-peerDependencies.md)

## History

* Reports any dependency that does not use an absolute version, instead of only when no dependency uses one, in version 12.0.0
* Introduced in version 10.1.0
