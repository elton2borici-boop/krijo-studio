import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = "Krijo Studio — faqe interneti, domain dhe mirëmbajtje";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Generated at build/request time rather than shipped as a static PNG, so the
 * card stays in sync with the wordmark and the palette. Plain system type —
 * next/og would need the font binaries fetched to use Sora here.
 */
export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0c1830",
          padding: "72px 80px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 30,
            fontWeight: 700,
            color: "#eef2f8",
            letterSpacing: "-0.02em",
          }}
        >
          krijo<span style={{ color: "#8ab4f8" }}>.</span>
          <span
            style={{
              marginLeft: 18,
              fontSize: 20,
              fontWeight: 400,
              color: "#a9b6cc",
              alignSelf: "center",
            }}
          >
            studio · {site.city.toLowerCase()}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 82,
              fontWeight: 800,
              color: "#eef2f8",
              letterSpacing: "-0.035em",
              lineHeight: 1.02,
            }}
          >
            Krijojmë faqe që
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 82,
              fontWeight: 800,
              color: "#eef2f8",
              letterSpacing: "-0.035em",
              lineHeight: 1.02,
            }}
          >
            punojnë.
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 28,
              color: "#a9b6cc",
            }}
          >
            Zhvillim, hosting dhe mirëmbajtje — gjithçka në një vend.
          </div>
        </div>
      </div>
    ),
    size
  );
}
