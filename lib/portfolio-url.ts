/**
 * Where a portfolio lives.
 *
 * By default that is a path on this site: `https://cvcraft.co.ke/portfolio/wanjiru`,
 * which needs no setup. Setting NEXT_PUBLIC_PORTFOLIO_DOMAIN (say `cvcraft.me`)
 * turns on `https://wanjiru.cvcraft.me` instead. That needs a wildcard DNS record
 * and certificate pointing at this deployment; proxy.ts does the rest.
 *
 * Safe to import from client components.
 */

/** 3 to 40 letters, digits, or hyphens, and no hyphen at either end. */
export const PORTFOLIO_NAME = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

/**
 * Names nobody can take: hosts we may need ourselves, and ones a scammer could
 * use to pass a page off as ours.
 */
const RESERVED = new Set([
  "about",
  "account",
  "accounts",
  "admin",
  "api",
  "app",
  "assets",
  "auth",
  "billing",
  "blog",
  "cdn",
  "cvcraft",
  "dashboard",
  "dev",
  "docs",
  "email",
  "help",
  "login",
  "mail",
  "mpesa",
  "pay",
  "payment",
  "payments",
  "portfolio",
  "safaricom",
  "secure",
  "security",
  "smtp",
  "staging",
  "static",
  "status",
  "support",
  "test",
  "verify",
  "www",
]);

export function isReservedName(name: string): boolean {
  return RESERVED.has(name);
}

const appUrl = () =>
  new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");

const portfolioDomain = () =>
  process.env.NEXT_PUBLIC_PORTFOLIO_DOMAIN?.toLowerCase() || null;

export function portfolioUrl(name: string): string {
  const app = appUrl();
  const domain = portfolioDomain();

  return domain
    ? `${app.protocol}//${name}.${domain}`
    : `${app.origin}/portfolio/${name}`;
}

/** The address as a person would read it out: no `https://`. */
export function portfolioAddress(name: string): string {
  return portfolioUrl(name).replace(/^https?:\/\//, "");
}

/** The portfolio a request's Host header asks for, or null for our own pages. */
export function portfolioNameFromHost(host: string | null): string | null {
  const domain = portfolioDomain();
  const requested = host?.toLowerCase();

  if (!domain || !requested || requested === appUrl().host) return null;
  if (!requested.endsWith(`.${domain}`)) return null;

  const name = requested.slice(0, -(domain.length + 1));
  return PORTFOLIO_NAME.test(name) && !isReservedName(name) ? name : null;
}

/** A first suggestion, from someone's name or email. */
export function suggestPortfolioName(text: string): string {
  const name = text
    .split("@")[0]
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 40);

  return PORTFOLIO_NAME.test(name) && !isReservedName(name) ? name : "";
}
