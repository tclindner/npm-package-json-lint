---
id: require-publishConfig
title: require-publishConfig
---

Enabling this rule will result in an error being generated if `publishConfig` is missing from the package.json file.

Packages with `"private": true` are skipped, because npm never publishes them.

## Example .npmpackagejsonlintrc configuration

```json
{
  "rules": {
    "require-publishConfig": "error"
  }
}
```

## Rule Details

### *Incorrect* example(s)

```json
{

}
```

### *Correct* example(s)

```json
{
  "publishConfig": {
    "port": "8080"
  }
}
```

```json
{
  "private": true
}
```

## History

* Skips packages with `"private": true` in version 11.4.0
* Introduced in version 1.0.0
