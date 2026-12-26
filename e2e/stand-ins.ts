import { createServer, type IncomingMessage } from "node:http";
import { createTestDb } from "@/lib/test/db";
import { STAND_INS_URL } from "./settings";

/**
 * What the app talks to in place of the outside world: a Postgres in memory,
 * and an inbox the tests can read. Anything else it asks for gets a 404.
 */
const database = createTestDb();

export interface Email {
  to: string;
  subject: string;
  html: string;
}
const inbox: Email[] = [];

// Neon's HTTP protocol passes values as Postgres writes them, and leaves the
// reading of them to its client. So keep PGlite from reading them first.
const asIs = (types: Record<string, unknown>) =>
  Object.fromEntries(Object.keys(types).map((type) => [type, String]));

async function runQuery({ query, params }: { query: string; params: unknown[] }) {
  const { $client: postgres } = (await database).db;
  const { fields, rows } = await postgres.query(query, params, {
    rowMode: "array",
    parsers: asIs(postgres.parsers),
    serializers: asIs(postgres.serializers),
  });
  return { fields, rows, rowCount: rows.length, rowAsArray: true };
}

async function bodyOf(request: IncomingMessage) {
  let body = "";
  for await (const chunk of request) body += chunk;
  return JSON.parse(body);
}

async function answer(request: IncomingMessage): Promise<[number, unknown]> {
  switch (`${request.method} ${request.url}`) {
    case "GET /inbox":
      return [200, inbox];

    case "POST /api.resend.com/emails":
      inbox.push(await bodyOf(request));
      return [200, { id: String(inbox.length) }];

    case "POST /api.stand-in.invalid/sql":
      try {
        return [200, await runQuery(await bodyOf(request))];
      } catch (error) {
        const { message, code, detail, constraint } = error as Error &
          Record<string, string>;
        return [400, { message, code, detail, constraint }];
      }

    default:
      return [404, { message: "No stand-in for this" }];
  }
}

createServer(async (request, response) => {
  const [status, body] = await answer(request);
  response
    .writeHead(status, { "Content-Type": "application/json" })
    .end(JSON.stringify(body));
}).listen(new URL(STAND_INS_URL).port);
