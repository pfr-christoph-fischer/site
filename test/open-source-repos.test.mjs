import test from "node:test";
import assert from "node:assert/strict";
import {
  defaultOpenSourceRepositories,
  isExcludedGithubRepository,
  isExcludedProjectRepositoryUrl,
  sourceListFromEnv
} from "../scripts/lib/open-source-repos.mjs";

test("excludes only sermon repositories under pfr-christoph-fischer", () => {
  assert.equal(isExcludedGithubRepository({ owner: "pfr-christoph-fischer", name: "predigt-2027-01-01-test" }), true);
  assert.equal(isExcludedGithubRepository({ owner: "pfr-christoph-fischer", name: "material-schoepfungsbuch" }), false);
  assert.equal(isExcludedGithubRepository({ owner: "potofcoffee", name: "predigt-2027-01-01-test" }), false);
});

test("filters excluded project URLs from the generated index", () => {
  assert.equal(isExcludedProjectRepositoryUrl("https://github.com/pfr-christoph-fischer/predigt-2027-01-01-test"), true);
  assert.equal(isExcludedProjectRepositoryUrl("https://github.com/pfr-christoph-fischer/site"), false);
  assert.equal(isExcludedProjectRepositoryUrl("https://codeberg.org/peregrinus/site"), false);
});

test("uses source defaults when environment lists are missing or empty", () => {
  assert.deepEqual(sourceListFromEnv({}, "OPEN_SOURCE_GITHUB_ORGS", defaultOpenSourceRepositories.githubOrgs), ["pfr-christoph-fischer"]);
  assert.deepEqual(sourceListFromEnv({ OPEN_SOURCE_GITHUB_ORGS: "" }, "OPEN_SOURCE_GITHUB_ORGS", defaultOpenSourceRepositories.githubOrgs), ["pfr-christoph-fischer"]);
  assert.deepEqual(sourceListFromEnv({ OPEN_SOURCE_GITHUB_ORGS: "one,two" }, "OPEN_SOURCE_GITHUB_ORGS", ["fallback"]), ["one", "two"]);
});
