---
id: no-restricted-properties
title: no-restricted-properties
---

Enabling this rule will result in an error being generated if any of the properties in the array of restricted properties is present in package.json. A property counts as present even when its value is empty or `false`.

Names are matched exactly. npm accepts both `bundledDependencies` and `bundleDependencies`, so list both to forbid bundled dependencies.

## Example .npmpackagejsonlintrc configuration

```json
{
  "rules": {
    "no-restricted-properties": ["error", [
      "bundledDependencies",
      "bundleDependencies"
    ]]
  }
}
```

## Rule Details

### *Incorrect* example(s)

```json
{
  "bundledDependencies": [
    "renderized",
    "super-streams"
  ]
}
```

```json
{
  "bundleDependencies": true
}
```

### *Correct* example(s)

```json
{
  "dependencies": {
    "renderized": "^1.0.0"
  }
}
```

## History

* Introduced in version 11.6.0
