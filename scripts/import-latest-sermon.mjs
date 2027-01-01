import fs from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { stdin as input, stdout as output } from "node:process";
import { readMp3Duration } from "./lib/audio-metadata.mjs";
import { writeCcBySa40LicenseFile } from "./lib/license-files.mjs";
import { coverAltFromDescription, readImageDescription } from "./lib/image-metadata.mjs";
import { loadPfarrplanerHosts } from "./lib/pfarrplaner-config.mjs";
import {
  hasMissingMediaOptions,
  shouldAbortForMissingMedia,
  shouldRunFollowUp
} from "./lib/import-latest-sermon-flow.mjs";
import {
  normalizeSermonBody,
  stripBibleVersionTag,
  stripBibleVersionTagsFromText,
  textExcerpt
} from "./lib/sermon-markdown.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, "..");
const sermonsRoot = path.join(projectRoot, "src", "content", "sermons");

function parseArgs(argv) {
  const out = { audio: null, image: null, hidden: false, latest: false };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--audio") {
      out.audio = argv[i + 1] || null;
      i += 1;
    } else if (argv[i] === "--image") {
      out.image = argv[i + 1] || null;
      i += 1;
    } else if (argv[i] === "--hidden") {
      out.hidden = true;
    } else if (argv[i] === "--latest") {
      out.latest = true;
    }
  }
  return out;
}

function slugify(input) {
  return String(input)
    .replace(/ä/gi, "ae")
    .replace(/ö/gi, "oe")
    .replace(/ü/gi, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function yamlScalar(value) {
  if (value === null || value === undefined) return "null";
  if (typeof value === "boolean" || typeof value === "number") return String(value);
  if (/^[a-zA-Z0-9 _.,/()+-]+$/.test(value) && !String(value).includes("\n")) {
    return String(value);
  }
  return JSON.stringify(String(value));
}

function renderFrontmatter(data) {
  const lines = ["---"];
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) {
      if (value.length === 0) continue;
      lines.push(`${key}:`);
      for (const item of value) {
        if (typeof item === "object" && item !== null) {
          lines.push("  -");
          for (const [childKey, childValue] of Object.entries(item)) {
            if (childValue === undefined || childValue === null || childValue === "") continue;
            lines.push(`      ${childKey}: ${yamlScalar(childValue)}`);
          }
        } else {
          lines.push(`  - ${yamlScalar(item)}`);
        }
      }
      continue;
    }
    lines.push(`${key}: ${yamlScalar(value)}`);
  }
  lines.push("---", "");
  return lines.join("\n");
}

async function fetchJson(url, token) {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json"
    }
  });
  if (!response.ok) {
    throw new Error(`Request failed ${response.status} for ${url}`);
  }
  return response.json();
}

async function downloadFile(url, targetPath, token) {
  const response = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
  if (!response.ok) return false;
  const bytes = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(targetPath, bytes);
  return true;
}

function findExistingBySourceId(sourceId) {
  for (const entry of fs.readdirSync(sermonsRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const indexPath = path.join(sermonsRoot, entry.name, "index.md");
    if (!fs.existsSync(indexPath)) continue;
    const raw = fs.readFileSync(indexPath, "utf8");
    if (raw.includes(`source_id: ${sourceId}`) || raw.includes(`source_id: "${sourceId}"`)) {
      return indexPath;
    }
  }
  return null;
}

function resolveOccasion(events) {
  for (const event of events || []) {
    if (Array.isArray(event.liturgy)) continue;
    if (event.liturgy?.Bezeichnung) return event.liturgy.Bezeichnung;
    if (event.liturgy?.title) return event.liturgy.title;
  }
  return null;
}

function resolveSubtitle(sermon) {
  const candidates = [sermon.subtitle, sermon.subTitle, sermon.alternativeHeadline];
  return candidates.find((value) => typeof value === "string" && value.trim()) || null;
}

function resolveLiturgyColor(liturgy) {
  if (!liturgy || Array.isArray(liturgy)) return null;
  return liturgy["CSS-Farbe"] || liturgy.litColor || liturgy.Farbe || null;
}

function resolvePrimaryLiturgyColor(events) {
  for (const event of events || []) {
    const color = resolveLiturgyColor(event.liturgy);
    if (color) return color;
  }
  return null;
}

function resolveSermonDateValue(sermon) {
  const candidates = [
    sermon?.events?.[0]?.date,
    sermon?.date,
    sermon?.updated_at,
    sermon?.updatedAt,
    sermon?.created_at,
    sermon?.createdAt
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    const timestamp = Date.parse(candidate);
    if (!Number.isNaN(timestamp)) {
      return timestamp;
    }
  }

  return 0;
}

function resolveDisplayDate(sermon) {
  const timestamp = resolveSermonDateValue(sermon);
  if (!timestamp) return "ohne Datum";
  return new Date(timestamp).toISOString().slice(0, 10);
}

function sortSermonsByDate(sermons) {
  return [...sermons].sort((left, right) => resolveSermonDateValue(right) - resolveSermonDateValue(left));
}

function renderSermonChoice(sermon, index) {
  const title = sermon.title || `Predigt ${sermon.id}`;
  const date = resolveDisplayDate(sermon);
  const occasion = sermon.occasion || resolveOccasion(sermon.events || []);
  const parts = [`${index + 1}.`, date, title];
  if (occasion) {
    parts.push(`(${occasion})`);
  }
  return parts.join(" ");
}

async function chooseSermon(sermons, options) {
  const sorted = sortSermonsByDate(sermons);
  if (sorted.length === 0) {
    throw new Error("No sermons returned by Pfarrplaner");
  }

  if (options.latest || !input.isTTY || !output.isTTY || sorted.length === 1) {
    return sorted[0];
  }

  const choices = sorted.slice(0, 10);
  console.log("Select sermon to import:");
  for (const [index, sermon] of choices.entries()) {
    console.log(renderSermonChoice(sermon, index));
  }

  const rl = createInterface({ input, output });
  try {
    while (true) {
      const answer = (await rl.question(`Choose 1-${choices.length} [1]: `)).trim();
      if (!answer) {
        return choices[0];
      }

      const selection = Number.parseInt(answer, 10);
      if (Number.isInteger(selection) && selection >= 1 && selection <= choices.length) {
        return choices[selection - 1];
      }

      console.log(`Invalid selection: ${answer}`);
    }
  } finally {
    rl.close();
  }
}

async function askYesNo(question) {
  const rl = createInterface({ input, output });
  try {
    return await rl.question(`${question} [y/N] `);
  } finally {
    rl.close();
  }
}

function isInteractive() {
  return input.isTTY && output.isTTY;
}

function runFollowUpScript(folderName) {
  const npmCommand = process.env.npm_execpath ? process.execPath : "npm";
  const npmArgs = process.env.npm_execpath ? [process.env.npm_execpath] : [];
  execFileSync(npmCommand, [
    ...npmArgs,
    "run",
    "extract:materials",
    "--",
    folderName,
    "sermons"
  ], { cwd: projectRoot, stdio: "inherit" });
}

function pushRepository() {
  execFileSync("git", ["push"], { cwd: projectRoot, stdio: "inherit" });
}

async function main() {
  const overrides = parseArgs(process.argv.slice(2));
  const hosts = loadPfarrplanerHosts(projectRoot);
  const host = hosts[0];
  const latest = await fetchJson(`https://${host.host}/extranet/user/sermons/latest`, host.token);
  const sermonsPayload = latest.sermons || latest.data || [];
  const sermons = Array.isArray(sermonsPayload) ? sermonsPayload : Object.values(sermonsPayload);
  if (!Array.isArray(sermons) || sermons.length === 0) {
    throw new Error("No sermons returned by Pfarrplaner");
  }

  const sermonHeader = await chooseSermon(sermons, overrides);
  const sermonId = sermonHeader.id;
  const sermon = await fetchJson(`https://${host.host}/extranet/sermon/${sermonId}`, host.token);
  const date = new Date(sermon.events?.[0]?.date || sermon.date || Date.now()).toISOString().slice(0, 10);
  const slug = sermon.slug || slugify(sermon.title || `sermon-${sermonId}`);
  const sourceId = `${sermon.id}@${host.host}`;
  const targetDir = path.join(sermonsRoot, `${date}-${slug}`);

  const existingBySourceId = findExistingBySourceId(sourceId);
  if (existingBySourceId) {
    console.log(`Skipping existing source_id: ${existingBySourceId}`);
    return;
  }

  if (fs.existsSync(targetDir)) {
    console.log(`Skipping existing sermon: ${targetDir}`);
    return;
  }

  if (hasMissingMediaOptions(overrides)) {
    console.warn("Warning: --image and --audio were not both provided.");
    if (isInteractive()) {
      const answer = await askYesNo("Abort the import?");
      if (shouldAbortForMissingMedia(answer)) {
        console.log("Import aborted.");
        return;
      }
    }
  }

  fs.mkdirSync(targetDir, { recursive: true });
  writeCcBySa40LicenseFile(targetDir);
  let coverFile = null;
  let audioFile = null;
  let audioDuration = sermon.audio_duration || null;
  const sanitizedReference = stripBibleVersionTag(sermon.reference || null);
  const sanitizedSummary = stripBibleVersionTagsFromText(sermon.summary || "") || "";
  const sanitizedText = stripBibleVersionTagsFromText(sermon.text || "") || "";

  if (overrides.image) {
    const ext = path.extname(overrides.image) || ".jpg";
    coverFile = `${slug}${ext}`;
    fs.copyFileSync(path.resolve(overrides.image), path.join(targetDir, coverFile));
  } else if (sermon.image && String(sermon.image).startsWith("attachments/")) {
    const imageUrl = `https://${host.host}/image/${String(sermon.image).replace("attachments/", "")}`;
    const ext = path.extname(sermon.image) || ".jpg";
    const candidateCoverFile = `${slug}${ext}`;
    const downloaded = await downloadFile(imageUrl, path.join(targetDir, candidateCoverFile), host.token);
    if (downloaded) {
      coverFile = candidateCoverFile;
    }
  }

  const coverDescription = coverFile
    ? readImageDescription(path.join(targetDir, coverFile))
    : "";

  if (overrides.audio) {
    const ext = path.extname(overrides.audio) || ".mp3";
    audioFile = `${slug}${ext}`;
    const sourceAudioPath = path.resolve(overrides.audio);
    fs.copyFileSync(sourceAudioPath, path.join(targetDir, audioFile));
    if (!audioDuration && ext.toLowerCase() === ".mp3") {
      audioDuration = readMp3Duration(sourceAudioPath);
    }
  } else if (sermon.audio_recording) {
    const audioUrl = String(sermon.audio_recording).startsWith("http")
      ? sermon.audio_recording
      : `https://www.christoph-fischer.de${sermon.audio_recording}`;
    const ext = path.extname(audioUrl) || ".mp3";
    audioFile = `${slug}${ext}`;
    const targetAudioPath = path.join(targetDir, audioFile);
    await downloadFile(audioUrl, targetAudioPath);
    if (!audioDuration && ext.toLowerCase() === ".mp3") {
      audioDuration = readMp3Duration(targetAudioPath);
    }
  }

  const frontmatter = renderFrontmatter({
    title: sermon.title,
    subtitle: resolveSubtitle(sermon),
    date,
    slug,
    scripture: sanitizedReference,
    occasion: sermon.occasion || resolveOccasion(sermon.events || []),
    liturgy_color: resolvePrimaryLiturgyColor(sermon.events || []),
    series: sermon.series || null,
    summary: sanitizedSummary || textExcerpt(sanitizedText),
    source: "pfarrplaner",
    source_id: sourceId,
    cover: coverFile,
    cover_alt: coverFile ? coverAltFromDescription(coverDescription, sermon.title) : null,
    audio: audioFile,
    audio_duration: audioDuration,
    listed: overrides.hidden ? false : true,
    index: overrides.hidden ? false : true,
    federate: overrides.hidden ? false : true,
    events: (sermon.events || []).map((event) => ({
      date: event.date || null,
      time: event.time || null,
      title: event.title || null,
      location: event.location || null,
      occasion: Array.isArray(event.liturgy) ? null : event.liturgy?.Bezeichnung || event.liturgy?.title || null,
      liturgy_color: resolveLiturgyColor(event.liturgy)
    }))
  });

  const body = sanitizedText
    ? `${normalizeSermonBody(sanitizedText, sanitizedSummary)}\n`
    : `${sanitizedSummary}\n`;

  fs.writeFileSync(path.join(targetDir, "index.md"), `${frontmatter}${body}`);
  console.log(`Imported sermon to ${targetDir}`);

  if (!isInteractive()) return;

  const extractAnswer = await askYesNo(`Run extract:materials for ${path.basename(targetDir)} now?`);
  if (shouldRunFollowUp(extractAnswer)) {
    runFollowUpScript(path.basename(targetDir));
  }

  const pushAnswer = await askYesNo("Push the whole repository now?");
  if (shouldRunFollowUp(pushAnswer)) {
    pushRepository();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
