import type {PackageJson} from 'type-fest';
import {OptionalObjectRuleConfig} from '../types/lint-function';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const semver = require('semver');

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const hasExceptions = (config: any): boolean => typeof config === 'object' && config.hasOwnProperty('exceptions');

export interface RestrictedDependencyWithReplacement {
  name: string;
  replacement: string;
}

export interface AuditDependenciesWithRestrictedPackageResponse {
  hasDependencyWithRestrictedPackage: boolean;
  dependenciesWithRestrictedPackage: string[];
  dependenciesWithoutRestrictedPackage: string[];
  errorMessage: string;
}

/**
Determines whether or not the package has a given dependency
@param packageJsonData Valid JSON
@param nodeName Name of a node in the package.json file
@param depsToCheckFor An array of packages to check for
@return True if the package has a dependency. False if it is not or the node is missing.
*/
export const auditDependenciesWithRestrictedPackage = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  packageJsonData: PackageJson | any,
  nodeName: string,
  // depsToCheckFor can be an array of strings or objects with shape { name: string, replacement?: string }
  depsToCheckFor: string[] | RestrictedDependencyWithReplacement[],
  // eslint-disable-next-line max-lines-per-function
): AuditDependenciesWithRestrictedPackageResponse => {
  let hasDependencyWithRestrictedPackage = false;
  const dependenciesWithRestrictedPackage = [];
  const dependenciesWithoutRestrictedPackage = [];
  const errorMessages = [];

  if (!packageJsonData.hasOwnProperty(nodeName)) {
    return {
      hasDependencyWithRestrictedPackage,
      dependenciesWithRestrictedPackage,
      dependenciesWithoutRestrictedPackage,
      errorMessage: errorMessages.join(', '),
    };
  }

  // eslint-disable-next-line no-restricted-syntax, guard-for-in
  for (const dependencyName in packageJsonData[nodeName]) {
    // eslint-disable-next-line no-restricted-syntax
    for (const depToCheckFor of depsToCheckFor) {
      // normalize depToCheckFor to string
      let depToCheckForName;
      let replacement;

      if (typeof depToCheckFor === 'string') {
        depToCheckForName = depToCheckFor;
        replacement = '';
      } else {
        depToCheckForName = depToCheckFor.name;
        replacement = depToCheckFor.replacement;
      }

      if (
        depToCheckForName === dependencyName ||
        (depToCheckForName.endsWith('*') &&
          dependencyName.startsWith(depToCheckForName.slice(0, Math.max(0, depToCheckForName.length - 1))))
      ) {
        hasDependencyWithRestrictedPackage = true;
        dependenciesWithRestrictedPackage.push(dependencyName);
        errorMessages.push(replacement ? `${dependencyName} (recommended replacement: ${replacement})` : dependencyName);
      } else {
        dependenciesWithoutRestrictedPackage.push(dependencyName);
      }
    }
  }

  return {
    hasDependencyWithRestrictedPackage,
    dependenciesWithRestrictedPackage,
    dependenciesWithoutRestrictedPackage,
    errorMessage: errorMessages.join(', '),
  };
};

export interface AuditDependenciesWithRestrictedPrereleaseVersionResponse {
  hasDependencyWithRestrictedPrereleaseVersion: boolean;
  dependenciesWithRestrictedPrereleaseVersion: string[];
  dependenciesWithoutRestrictedPrereleaseVersion: string[];
}

/**
Determines whether or not the package has a pre-release version of a given dependency
@param packageJsonData Valid JSON
@param nodeName Name of a node in the package.json file
@param depsToCheckFor An array of packages to check for
@return True if the package has a pre-release version of a dependency. False if it is not or the node is missing.
*/
export const auditDependenciesWithRestrictedPrereleaseVersion = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  packageJsonData: PackageJson | any,
  nodeName: string,
  depsToCheckFor: string[],
): AuditDependenciesWithRestrictedPrereleaseVersionResponse => {
  let hasDependencyWithRestrictedPrereleaseVersion = false;
  const dependenciesWithRestrictedPrereleaseVersion = [];
  const dependenciesWithoutRestrictedPrereleaseVersion = [];

  if (!packageJsonData.hasOwnProperty(nodeName)) {
    return {
      hasDependencyWithRestrictedPrereleaseVersion,
      dependenciesWithRestrictedPrereleaseVersion,
      dependenciesWithoutRestrictedPrereleaseVersion,
    };
  }

  // eslint-disable-next-line no-restricted-syntax
  for (const dependencyName in packageJsonData[nodeName]) {
    if (!depsToCheckFor.includes(dependencyName)) {
      // eslint-disable-next-line no-continue
      continue;
    }

    const dependencyVersion = packageJsonData[nodeName][dependencyName];

    if (dependencyVersion.includes('-beta') || dependencyVersion.includes('-rc')) {
      hasDependencyWithRestrictedPrereleaseVersion = true;
      dependenciesWithRestrictedPrereleaseVersion.push(dependencyName);
    } else {
      dependenciesWithoutRestrictedPrereleaseVersion.push(dependencyName);
    }
  }

  return {
    hasDependencyWithRestrictedPrereleaseVersion,
    dependenciesWithRestrictedPrereleaseVersion,
    dependenciesWithoutRestrictedPrereleaseVersion,
  };
};

export interface AuditDependenciesWithMajorVersionOfZeroResponse {
  hasDependencyWithMajorVersionOfZero: boolean;
  dependenciesWithMajorVersionOfZero: string[];
  dependenciesWithoutMajorVersionOfZero: string[];
}

/**
Determines whether or not the package has a dependency with a major version of 0
@param packageJsonData Valid JSON
@param nodeName Name of a node in the package.json file
@param config Rule configuration
@return True if the package has a dependency with version 0. False if it does not or the node is missing.
*/
export const auditDependenciesWithMajorVersionOfZero = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  packageJsonData: PackageJson | any,
  nodeName: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: any,
): AuditDependenciesWithMajorVersionOfZeroResponse => {
  let hasDependencyWithMajorVersionOfZero = false;
  const dependenciesWithMajorVersionOfZero = [];
  const dependenciesWithoutMajorVersionOfZero = [];

  // eslint-disable-next-line no-restricted-syntax
  for (const dependencyName in packageJsonData[nodeName]) {
    if (hasExceptions(config) && config.exceptions.includes(dependencyName)) {
      // eslint-disable-next-line no-continue
      continue;
    }

    const dependencyVersRange = packageJsonData[nodeName][dependencyName];

    if (!semver.validRange(dependencyVersRange)) {
      // eslint-disable-next-line no-continue
      continue;
    }

    const startIndex = 0;
    const length = 1;
    // eslint-disable-next-line unicorn/prefer-string-replace-all
    const dependencyVersion = dependencyVersRange.replace(/\D+/g, '');
    // eslint-disable-next-line unicorn/prefer-string-slice
    const dependencyMjrVersion = dependencyVersion.substr(startIndex, length);

    // if first char is 0 then major version is 0
    if (dependencyMjrVersion === '0') {
      hasDependencyWithMajorVersionOfZero = true;
      dependenciesWithMajorVersionOfZero.push(dependencyName);
    } else {
      dependenciesWithoutMajorVersionOfZero.push(dependencyName);
    }
  }

  return {
    hasDependencyWithMajorVersionOfZero,
    dependenciesWithMajorVersionOfZero,
    dependenciesWithoutMajorVersionOfZero,
  };
};

/**
Determines if the dependencies version string starts with the specified range
@param  {String}   dependencyVersion   Dependency's version range
@param  {String}   rangeSpecifier      A version range specifier
@return {Boolean}                      True if the version starts with the range, false if it doesn't.
*/
export const isVersionStartingWithRange = (dependencyVersion: string, rangeSpecifier: string): boolean => {
  const firstCharOfStr = 0;

  return dependencyVersion.startsWith(rangeSpecifier, firstCharOfStr);
};

export interface AuditDependenciesForValidRangeResponse {
  onlyValidVersionsDetected: boolean;
  dependenciesWithValidVersionRange: string[];
  dependenciesWithoutValidVersionRange: string[];
}

/**
Determines whether or not all dependency version ranges match expected range
@param packageJsonData Valid JSON
@param nodeName Name of a node in the package.json file
@param rangeSpecifier A version range specifier
@param config Rule configuration
@return False if the package has an invalid range. True if it is not or the node is missing.
*/
export const auditDependenciesForValidRangeVersions = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  packageJsonData: PackageJson | any,
  nodeName: string,
  rangeSpecifier: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: any,
): AuditDependenciesForValidRangeResponse => {
  let isOnlyValidVersionsDetected = true;

  if (!packageJsonData.hasOwnProperty(nodeName)) {
    return {
      onlyValidVersionsDetected: isOnlyValidVersionsDetected,
      dependenciesWithValidVersionRange: [],
      dependenciesWithoutValidVersionRange: [],
    };
  }

  const dependenciesWithValidVersionRange = [];
  const dependenciesWithoutValidVersionRange = [];

  // eslint-disable-next-line no-restricted-syntax
  for (const dependencyName in packageJsonData[nodeName]) {
    if (hasExceptions(config) && config.exceptions.includes(dependencyName)) {
      // eslint-disable-next-line no-continue
      continue;
    }

    const dependencyVersion = packageJsonData[nodeName][dependencyName];

    if (isVersionStartingWithRange(dependencyVersion, rangeSpecifier)) {
      dependenciesWithValidVersionRange.push(dependencyName);
    } else {
      isOnlyValidVersionsDetected = false;
      dependenciesWithoutValidVersionRange.push(dependencyName);
    }
  }

  return {
    onlyValidVersionsDetected: isOnlyValidVersionsDetected,
    dependenciesWithValidVersionRange,
    dependenciesWithoutValidVersionRange,
  };
};

export interface AuditDependenciesForInvalidRangeResponse {
  hasInvalidRangeVersions: boolean;
  dependenciesWithInvalidVersionRange: string[];
  dependenciesWithoutInvalidVersionRange: string[];
}

/**
Determines if any dependencies have a version string that starts with the specified invalid range
@param packageJsonData Valid JSON
@param nodeName Name of a node in the package.json file
@param rangeSpecifier A version range specifier
@param config Rule configuration
@return True if any dependencies versions start with the invalid range, false if they don't.
*/
export const auditDependenciesForInvalidRange = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  packageJsonData: PackageJson | any,
  nodeName: string,
  rangeSpecifier: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: any,
): AuditDependenciesForInvalidRangeResponse => {
  let hasInvalidRangeVersions = false;
  const dependenciesWithInvalidVersionRange = [];
  const dependenciesWithoutInvalidVersionRange = [];

  if (!packageJsonData.hasOwnProperty(nodeName)) {
    return {
      hasInvalidRangeVersions,
      dependenciesWithInvalidVersionRange,
      dependenciesWithoutInvalidVersionRange,
    };
  }

  // eslint-disable-next-line no-restricted-syntax
  for (const dependencyName in packageJsonData[nodeName]) {
    if (hasExceptions(config) && config.exceptions.includes(dependencyName)) {
      // eslint-disable-next-line no-continue
      continue;
    }

    const dependencyVersion = packageJsonData[nodeName][dependencyName];

    if (isVersionStartingWithRange(dependencyVersion, rangeSpecifier)) {
      hasInvalidRangeVersions = true;
      dependenciesWithInvalidVersionRange.push(dependencyName);
    } else {
      dependenciesWithoutInvalidVersionRange.push(dependencyName);
    }
  }

  return {
    hasInvalidRangeVersions,
    dependenciesWithInvalidVersionRange,
    dependenciesWithoutInvalidVersionRange,
  };
};

export interface AuditDependenciesForAbsoluteVersionResponse {
  dependenciesWithAbsoluteVersion: string[];
  dependenciesWithoutAbsoluteVersion: string[];
}

/**
Sorts the dependencies in a node into absolute (pinned) versions and version ranges.

A dependency is absolute when its spec is a single exact semver version, optionally
prefixed with `=` or `v` (for example `1.2.3`, `=1.2.3`, `1.2.3-beta.1`).
A dependency is a range when its spec is a valid semver range that is not exact
(for example `^1.0.0`, `~1.0.0`, `>=1.0.0`, `1.x`, `*`, `1.0.0 - 2.0.0`).
Anything else (dist-tags, git, file, link, workspace, npm alias and URL specs)
is neither, and is not included in either list.
@param packageJsonData Valid JSON
@param nodeName Name of a node in the package.json file
@param config Rule configuration
@return Lists of dependencies with absolute versions and with version ranges
*/
export const auditDependenciesForAbsoluteVersion = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  packageJsonData: PackageJson | any,
  nodeName: string,
  config: OptionalObjectRuleConfig,
): AuditDependenciesForAbsoluteVersionResponse => {
  const dependenciesWithAbsoluteVersion: string[] = [];
  const dependenciesWithoutAbsoluteVersion: string[] = [];

  // eslint-disable-next-line no-restricted-syntax
  for (const dependencyName in packageJsonData[nodeName]) {
    if (hasExceptions(config) && config.exceptions.includes(dependencyName)) {
      // eslint-disable-next-line no-continue
      continue;
    }

    const dependencyVersion = packageJsonData[nodeName][dependencyName];

    if (typeof dependencyVersion !== 'string') {
      // eslint-disable-next-line no-continue
      continue;
    }

    if (semver.clean(dependencyVersion) !== null) {
      dependenciesWithAbsoluteVersion.push(dependencyName);
    } else if (semver.validRange(dependencyVersion) !== null) {
      dependenciesWithoutAbsoluteVersion.push(dependencyName);
    }
  }

  return {
    dependenciesWithAbsoluteVersion,
    dependenciesWithoutAbsoluteVersion,
  };
};

const GITHUB_SHORTCUT_URL = /^(github:)?[^/]+\/[^/]+/;
const SPEC_PROTOCOL = /^[a-z][\d+.a-z-]*:/i;
// based on https://github.com/npm/hosted-git-info
const HOSTED_GIT_SHORTCUT_PROTOCOLS = new Set(['github:', 'gitlab:', 'bitbucket:', 'gist:']);
const LOCAL_PATH_PREFIXES = ['./', '../', '/', '~/'];

/**
Determines whether or not version is a shortcut to GitHub repository
@param version       value of package's version
@return {boolean}    True if the version is a shortcut to GitHub repository
*/
const isGithubRepositoryShortcut = (version: string): boolean => {
  // Local paths (`../pkg`, `./pkg`, `/abs/pkg`, `~/pkg`) contain slashes but aren't GitHub shortcuts.
  if (LOCAL_PATH_PREFIXES.some((prefix) => version.startsWith(prefix))) {
    return false;
  }

  // Specs with a protocol (`npm:`, `file:`, `workspace:`, `link:`, ...) are only git when the protocol is a
  // hosted git shortcut. Full git URLs are handled by `isGitRepositoryUrl`.
  const protocolMatch = SPEC_PROTOCOL.exec(version);
  const hasNonGitProtocol = protocolMatch !== null && !HOSTED_GIT_SHORTCUT_PROTOCOLS.has(protocolMatch[0].toLowerCase());

  return !hasNonGitProtocol && GITHUB_SHORTCUT_URL.test(version);
};

/**
Determines whether or not version is URL to archive
@param version       value of package's version
@return {boolean}    True if the version is URL to archive
*/
const isArchiveUrl = (version: string): boolean =>
  version.endsWith('.tgz') || version.endsWith('.tar.gz') || version.endsWith('.zip');

/**
Determines whether or not version is Git repository URL
@param version       value of package's version
@return {boolean}    True if the version is an Git repo URL.
*/
const isGitRepositoryUrl = (version: string): boolean => {
  if (isArchiveUrl(version)) {
    return false;
  }

  // based on https://github.com/npm/hosted-git-info
  const protocols = new Set(['git@', 'git://', 'git+https://', 'git+ssh://', 'http://', 'https://']);

  let isMatch = false;

  // eslint-disable-next-line no-restricted-syntax
  for (const protocol of protocols) {
    if (!version.startsWith(protocol)) {
      // eslint-disable-next-line no-continue
      continue;
    }

    isMatch = true;
    break;
  }

  return isMatch;
};

export interface AuditDependenciesForGitRepositoryVersionResponse {
  hasGitRepositoryVersions: boolean;
  dependenciesWithGitRepositoryVersion: string[];
  dependenciesWithoutGitRepositoryVersion: string[];
}

/**
Determines whether or not dependency versions are Git repository
@param packageJsonData Valid JSON
@param nodeName Name of a node in the package.json file
@param config Rule configuration
@return True if the package has an Git repo.
*/
export const auditDependenciesForGitRepositoryVersion = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  packageJsonData: PackageJson | any,
  nodeName: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: any,
): AuditDependenciesForGitRepositoryVersionResponse => {
  let hasGitRepositoryVersions = false;
  const dependenciesWithGitRepositoryVersion = [];
  const dependenciesWithoutGitRepositoryVersion = [];

  // eslint-disable-next-line no-restricted-syntax
  for (const dependencyName in packageJsonData[nodeName]) {
    if (hasExceptions(config) && config.exceptions.includes(dependencyName)) {
      // eslint-disable-next-line no-continue
      continue;
    }

    const dependencyVersion = packageJsonData[nodeName][dependencyName];

    if (isGitRepositoryUrl(dependencyVersion) || isGithubRepositoryShortcut(dependencyVersion)) {
      hasGitRepositoryVersions = true;
      dependenciesWithGitRepositoryVersion.push(dependencyName);
    } else {
      dependenciesWithoutGitRepositoryVersion.push(dependencyName);
    }
  }

  return {
    hasGitRepositoryVersions,
    dependenciesWithGitRepositoryVersion,
    dependenciesWithoutGitRepositoryVersion,
  };
};

export interface AuditDependenciesForArchiveUrlVersionResponse {
  hasArchiveUrlVersions: boolean;
  dependenciesWithArchiveUrlVersion: string[];
  dependenciesWithoutArchiveUrlVersion: string[];
}

/**
Determines whether or not dependency versions contains archive URL
@param packageJsonData Valid JSON
@param nodeName Name of a node in the package.json file
@param config Rule configuration
@return True if the package contain archive URL.
*/
export const auditDependenciesForArchiveUrlVersion = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  packageJsonData: PackageJson | any,
  nodeName: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: any,
): AuditDependenciesForArchiveUrlVersionResponse => {
  let hasArchiveUrlVersions = false;
  const dependenciesWithArchiveUrlVersion = [];
  const dependenciesWithoutArchiveUrlVersion = [];

  // eslint-disable-next-line no-restricted-syntax
  for (const dependencyName in packageJsonData[nodeName]) {
    if (hasExceptions(config) && config.exceptions.includes(dependencyName)) {
      // eslint-disable-next-line no-continue
      continue;
    }

    const dependencyVersion = packageJsonData[nodeName][dependencyName];

    if (isArchiveUrl(dependencyVersion)) {
      hasArchiveUrlVersions = true;
      dependenciesWithArchiveUrlVersion.push(dependencyName);
    } else {
      dependenciesWithoutArchiveUrlVersion.push(dependencyName);
    }
  }

  return {
    hasArchiveUrlVersions,
    dependenciesWithArchiveUrlVersion,
    dependenciesWithoutArchiveUrlVersion,
  };
};

export interface AuditDependenciesForFileUrlVersionResponse {
  hasFileUrlVersions: boolean;
  dependenciesWithFileUrlVersion: string[];
  dependenciesWithoutFileUrlVersion: string[];
}

/**
Determines whether or not dependency versions contains file URL
@param packageJsonData Valid JSON
@param nodeName Name of a node in the package.json file
@param config Rule configuration
@return True if the package contain file URL.
*/
export const auditDependenciesForFileUrlVersion = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  packageJsonData: PackageJson | any,
  nodeName: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: any,
): AuditDependenciesForFileUrlVersionResponse => {
  let hasFileUrlVersions = false;
  const dependenciesWithFileUrlVersion = [];
  const dependenciesWithoutFileUrlVersion = [];

  // eslint-disable-next-line no-restricted-syntax
  for (const dependencyName in packageJsonData[nodeName]) {
    if (hasExceptions(config) && config.exceptions.includes(dependencyName)) {
      // eslint-disable-next-line no-continue
      continue;
    }

    const dependencyVersion = packageJsonData[nodeName][dependencyName];

    if (dependencyVersion.startsWith('file:')) {
      hasFileUrlVersions = true;
      dependenciesWithFileUrlVersion.push(dependencyName);
    } else {
      dependenciesWithoutFileUrlVersion.push(dependencyName);
    }
  }

  return {
    hasFileUrlVersions,
    dependenciesWithFileUrlVersion,
    dependenciesWithoutFileUrlVersion,
  };
};
