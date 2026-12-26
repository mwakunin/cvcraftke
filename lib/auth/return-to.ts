/** Where people go once they have signed in, unless they were on their way. */
export const HOME = "/dashboard";

/**
 * The page someone asked for before `proxy.ts` sent them to sign in. It comes
 * from the address bar, so anything but a plain path on this site is refused:
 * a link could otherwise lead from our sign-in page to a copy of it.
 */
export function returnTo(callbackUrl: unknown): string {
  return typeof callbackUrl === "string" &&
    /^\/(?!\/)[\w\-/]*(?:\?[\w\-=&]*)?$/.test(callbackUrl)
    ? callbackUrl
    : HOME;
}
