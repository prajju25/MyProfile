import { getStore } from "@netlify/blobs";
import { createHash, timingSafeEqual } from "node:crypto";

export const DOCS = {
  profile: { key: "profile", fallback: "/myProfile.json" },
  apps: { key: "apps", fallback: "/myApps.json" },
};

export const HISTORY_LIMIT = 10;

export const contentStore = () => getStore({ name: "portfolio-content", consistency: "strong" });
export const mediaStore = () => getStore({ name: "portfolio-media", consistency: "strong" });

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });

// Reads a document from Blobs, falling back to the JSON file bundled with the site.
export const readDoc = async (doc, requestUrl) => {
  const def = DOCS[doc];
  const stored = await contentStore().get(def.key, { type: "json" });
  if (stored) return { data: stored, source: "blobs" };

  const res = await fetch(new URL(def.fallback, requestUrl));
  if (!res.ok) throw new Error(`Fallback ${def.fallback} returned ${res.status}`);
  return { data: await res.json(), source: "file" };
};

const digest = (value) => createHash("sha256").update(String(value)).digest();

export const isAuthorized = (req) => {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length < 8) return false;
  const header = req.headers.get("authorization") || "";
  const provided = header.startsWith("Bearer ") ? header.slice(7) : "";
  // Compare fixed-length digests so timing does not leak the password length.
  return provided.length > 0 && timingSafeEqual(digest(provided), digest(expected));
};

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;
const PROFILE_LISTS = ["skills", "workHistory", "education", "certifications", "accomplishments", "interests"];

const validateProfile = (data) => {
  const p = isObject(data) && Array.isArray(data.data) ? data.data[0] : null;
  if (!isObject(p)) return "Profile must look like { data: [ { ... } ] }";
  if (!isNonEmptyString(p.name)) return "Profile name is required";
  const bad = PROFILE_LISTS.find((key) => p[key] !== undefined && !Array.isArray(p[key]));
  return bad ? `Profile ${bad} must be a list` : null;
};

const validateApp = (app, index, seenIds) => {
  if (!isObject(app)) return `App #${index + 1} is not an object`;
  if (typeof app.id !== "string" || !/^[a-z0-9-]+$/.test(app.id)) {
    return `App #${index + 1} needs an id using lowercase letters, numbers and dashes`;
  }
  if (seenIds.has(app.id)) return `Duplicate app id "${app.id}"`;
  seenIds.add(app.id);
  return isNonEmptyString(app.name) ? null : `App "${app.id}" needs a name`;
};

const validateApps = (data) => {
  if (!Array.isArray(data)) return "Apps must be a list";
  const seenIds = new Set();
  for (const [i, app] of data.entries()) {
    const problem = validateApp(app, i, seenIds);
    if (problem) return problem;
  }
  return null;
};

const VALIDATORS = { profile: validateProfile, apps: validateApps };

export const validateDoc = (doc, data) => {
  const validate = VALIDATORS[doc];
  return validate ? validate(data) : "Unknown document";
};
