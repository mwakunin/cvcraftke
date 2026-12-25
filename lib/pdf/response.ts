import { NextResponse } from "next/server";

/**
 * A PDF download called `name`.pdf.
 *
 * Header values can't carry most letters outside English, so the real name goes
 * in `filename*` (RFC 6266) and `filename` is a plain fallback for old browsers.
 */
export function pdfResponse(pdf: Uint8Array, name: string): NextResponse {
  const title = name.trim().replace(/[/\\:*?"<>|]+/g, " ") || "CV";
  const plain = title.replace(/[^A-Za-z0-9 ._-]+/g, "_");
  const encoded = encodeURIComponent(title).replace(
    /['()]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );

  // Uint8Array because Buffer is not a valid BodyInit.
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${plain}.pdf"; filename*=UTF-8''${encoded}.pdf`,
      "Cache-Control": "private, no-store",
    },
  });
}
