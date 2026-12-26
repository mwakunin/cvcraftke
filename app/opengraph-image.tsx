// The picture that appears with a link to CVCraft on WhatsApp and elsewhere.
// Drawn once, when the app is built. WhatsApp ignores one over about 600 KB.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { formatKes, PRODUCTS } from "@/lib/plans";
import { templatePreviewPath } from "@/lib/templates";

export const alt =
  "CVCraft Kenya. Make a CV on your phone. Free to start, pay by M-Pesa. Two sample CVs are shown.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Each folder is written out, or the build packs the whole project with this.
const font = (weight: number) =>
  readFile(
    path.join(
      process.cwd(),
      "lib/pdf/fonts",
      `inter-latin-${weight}-normal.woff`
    )
  );

const cvPicture = async (templateId: string) => {
  const png = await readFile(
    path.join(
      process.cwd(),
      "public/templates",
      path.basename(templatePreviewPath(templateId))
    )
  );
  return `data:image/png;base64,${png.toString("base64")}`;
};

export default async function SharingImage() {
  const [regular, bold, front, back] = await Promise.all([
    font(400),
    font(700),
    cvPicture("executive-bold"),
    cvPicture("creative-modern"),
  ]);

  const cv = {
    position: "absolute",
    width: 380,
    height: 538,
    border: "1px solid #cbd5e1",
    borderRadius: 8,
  } as const;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#eff6ff",
          color: "#0f172a",
          fontFamily: "Inter",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            width: 620,
            paddingLeft: 72,
          }}
        >
          <div style={{ fontSize: 34, fontWeight: 700, color: "#1356ed" }}>
            CVCraft Kenya
          </div>
          <div
            style={{
              marginTop: 28,
              fontSize: 72,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
            }}
          >
            Make a CV on your phone
          </div>
          <div style={{ marginTop: 32, fontSize: 32, lineHeight: 1.4 }}>
            {`Free to start. KES ${formatKes(PRODUCTS.single_cv.amountKes)} by M-Pesa for one without a watermark.`}
          </div>
        </div>

        <div style={{ display: "flex", position: "relative", flex: 1 }}>
          <img
            alt=""
            src={back}
            style={{ ...cv, left: 170, top: 30, transform: "rotate(6deg)" }}
          />
          <img
            alt=""
            src={front}
            style={{ ...cv, left: 50, top: 100, transform: "rotate(-3deg)" }}
          />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: regular, weight: 400 },
        { name: "Inter", data: bold, weight: 700 },
      ],
    }
  );
}
