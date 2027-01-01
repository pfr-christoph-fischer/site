export const defaultOpenSourceRepositories = {
  githubUsers: ["potofcoffee"],
  githubOrgs: ["pfr-christoph-fischer"],
  codebergUsers: ["peregrinus"],
  codebergOrgs: ["pfarr.tools"]
};

const sermonRepositoryPattern = /^predigt(?:-|$)/i;

export function splitSourceList(value) {
  return String(value || "")
    .split(/[\r\n,]/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function sourceListFromEnv(env, name, fallback) {
  const configured = splitSourceList(env?.[name]);
  return configured.length ? configured : fallback;
}

export function isExcludedGithubRepository(repo) {
  const owner = String(repo?.owner || "").trim().toLowerCase();
  const name = String(repo?.name || "").trim();
  return owner === "pfr-christoph-fischer" && sermonRepositoryPattern.test(name);
}

export function isExcludedProjectRepositoryUrl(repositoryUrl) {
  const value = String(repositoryUrl || "").trim();
  if (!value) return false;
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    if (host !== "github.com") return false;
    const [owner, name] = parsed.pathname.split("/").filter(Boolean);
    return isExcludedGithubRepository({ owner, name });
  } catch {
    return false;
  }
}
