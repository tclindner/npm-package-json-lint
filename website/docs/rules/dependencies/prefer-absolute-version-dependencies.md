---
id: prefer-absolute-version-dependencies
title: prefer-absolute-version-dependencies
---

Enabling this rule will result in an error being generated if one of the dependencies in `dependencies` does not use an absolute version.

An absolute version is a single exact version such as `1.2.3`, `=1.2.3` or `1.2.3-beta.1`. Specs that are not semver versions or ranges, such as dist-tags (`latest`), npm aliases (`npm:pkg@^1.0.0`), and `file:`, `link:`, `workspace:`, git and URL specs, are ignored by this rule.

## Example .npmpackagejsonlintrc configuration

```json
{
  "rules": {
    "prefer-absolute-version-dependencies": "error"
  }
}
```

With exceptions

```json
{
  "rules": {
    "prefer-absolute-version-dependencies": ["error", {
      "exceptions": ["myModule"]
    }]
  }
}
```

## Rule Details

### *Incorrect* example(s)

```json
{
  "dependencies": {
    "grunt-npm-package-json-lint": "~0.3.0"
  }
}
```

```json
{
  "dependencies": {
    "grunt-npm-package-json-lint": "^0.3.0"
  }
}
```

```json
{
  "dependencies": {
    "grunt-npm-package-json-lint": "0.3.*"
  }
}
```

```json
{
  "dependencies": {
    "grunt-npm-package-json-lint": ">0.3.0"
  }
}
```

```json
{
  "dependencies": {
    "grunt-npm-package-json-lint": "<0.3.0"
  }
}
```

```json
{
  "dependencies": {
    "grunt-npm-package-json-lint": "0.3.0",
    "gulp-npm-package-json-lint": "^0.3.0"
  }
}
```

### *Correct* example(s)

```json
{
  "dependencies": {
    "gulp-npm-package-json-lint": "0.3.0"
  }
}
```

```json
{
  "dependencies": {
    "gulp-npm-package-json-lint": "=0.3.0"
  }
}
```

## Related

* [prefer-caret-version-dependencies](prefer-caret-version-dependencies.md)
* [prefer-tilde-version-dependencies](prefer-tilde-version-dependencies.md)

## History

* Reports any dependency that does not use an absolute version, instead of only when no dependency uses one, in version 12.0.0
* Improved messaging when an invalid configuration is detected in version 6.3.0
* Enhanced in version 2.5.0. No longer requires the version to be prefixed with an equals sign, =
* Introduced in version 2.4.0
