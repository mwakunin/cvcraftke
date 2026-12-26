// Loaded into the app's process by NODE_OPTIONS (see settings.ts). Sends every
// request for an outside service to stand-ins.ts instead, so the app itself
// needs no code for tests and can't reach a real service from one.
const { fetch } = globalThis;

globalThis.fetch = async (input, init) => {
  const { protocol, hostname, pathname } = new URL(input.url ?? input);
  const isOutside =
    protocol.startsWith("http") && // not data:, which Arcjet loads itself from
    hostname !== "localhost" &&
    hostname !== "127.0.0.1";
  return isOutside
    ? fetch(`${process.env.STAND_INS_URL}/${hostname}${pathname}`, init)
    : fetch(input, init);
};
