/**
 * The name and job someone types on the landing page, before they have an
 * account to keep them in. They stay in this browser and never go in an
 * address, where they would end up in server logs and analytics.
 *
 * Storage can be full or switched off, and then the person types them again.
 */
export interface StartDetails {
  name: string;
  job: string;
}

/** This tab only, so the next person at a shared computer starts empty. */
const DRAFT = "cvcraft:start";
/** Outlives the tab, because the link that verifies an email opens another. */
const KEPT = "cvcraft:start-kept";

const NONE: StartDetails = { name: "", job: "" };
const text = (value: unknown) => (typeof value === "string" ? value : "");

function read(storage: () => Storage, key: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(storage().getItem(key) ?? "{}");
    return value && typeof value === "object" ? { ...value } : {};
  } catch {
    return {};
  }
}

function write(storage: () => Storage, key: string, value: object | null) {
  try {
    if (value) storage().setItem(key, JSON.stringify(value));
    else storage().removeItem(key);
  } catch {
    // Nothing to do: see above.
  }
}

const tab = () => window.sessionStorage;
const browser = () => window.localStorage;

export function saveStartDraft(details: StartDetails) {
  write(tab, DRAFT, details);
}

export function readStartDraft(): StartDetails {
  const { name, job } = read(tab, DRAFT);
  return { name: text(name), job: text(job) };
}

/** After signing up by email: wait for this person to come back signed in. */
export function keepStartDetails(email: string, details: StartDetails) {
  write(browser, KEPT, { ...details, email: email.toLowerCase() });
}

/** What to put on this person's first CV. */
export function startDetailsFor(email: string): StartDetails {
  const draft = readStartDraft();
  if (draft.name || draft.job) return draft;

  const kept = read(browser, KEPT);
  return kept.email === email.toLowerCase()
    ? { name: text(kept.name), job: text(kept.job) }
    : NONE;
}

/** Once they are on a CV, or the person signs out. */
export function forgetStartDetails() {
  write(tab, DRAFT, null);
  write(browser, KEPT, null);
}
