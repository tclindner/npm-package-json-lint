---
id: prefer-no-bundledDependencies
title: prefer-no-bundledDependencies
---

Enabling this rule will result in an error being generated if `bundledDependencies` or `bundleDependencies` is present. npm accepts both spellings, so the rule checks for each.

## Example .npmpackagejsonlintrc configuration

```json
{
  "rules": {
    "prefer-no-bundledDependencies": "error"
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

}
```

## History

* Introduced in version 11.6.0
