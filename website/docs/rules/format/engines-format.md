---
id: engines-format
title: engines-format
---

Enabling this rule will result in an error being generated if any value in `engines` is not a valid [semver range](https://github.com/npm/node-semver#ranges).

This rule only checks the format of each version range. Use [valid-values-engines](../valid-values/valid-values-engines.md) to require specific values.

## Example .npmpackagejsonlintrc configuration

```json
{
  "rules": {
    "engines-format": "error"
  }
}
```

## Rule Details

### *Incorrect* example(s)

```json
{
  "engines": {
    "node": "^6.a.0"
  }
}
```

```json
{
  "engines": {
    "node": 18
  }
}
```

### *Correct* example(s)

```json
{
  "engines": {
    "node": "^20.19.0 || >=22.12.0",
    "npm": ">=10"
  }
}
```

## Resources

* [node-semver ranges](https://github.com/npm/node-semver#ranges)

## History

* Introduced in version 11.5.0
