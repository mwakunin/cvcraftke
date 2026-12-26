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
      "app/_fonts",
      `familjen-grotesk-latin-${weight}-normal.woff`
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
  const [medium, bold, front, back] = await Promise.all([
    font(500),
    font(700),
    cvPicture("executive-bold"),
    cvPicture("creative-modern"),
  ]);

  const cv = {
    position: "absolute",
    width: 380,
    height: 538,
    border: "1px solid #131b3f33",
  } as const;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#ffd43b",
          color: "#131b3f",
          fontFamily: "Familjen Grotesk",
          fontWeight: 500,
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
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: 38,
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            {/* The same drawing as app/icon.svg. */}
            <svg width="38" height="48" viewBox="0 0 22 28">
              <path
                d="M1 1h13l7 7v19H1z"
                fill="#fff"
                stroke="#131b3f"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M5 12h12" stroke="#1f3ed8" strokeWidth="3" />
              <path d="M5 17.5h12M5 22h8" stroke="#131b3f" strokeWidth="1.6" />
            </svg>
            <div style={{ marginLeft: 16 }}>CVCraft Kenya</div>
          </div>
          <div
            style={{
              marginTop: 28,
              fontSize: 80,
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
            }}
          >
            Make a CV on your phone
          </div>
          <div style={{ marginTop: 32, fontSize: 34, lineHeight: 1.35 }}>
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
        { name: "Familjen Grotesk", data: medium, weight: 500 },
        { name: "Familjen Grotesk", data: bold, weight: 700 },
      ],
    }
  );
}
