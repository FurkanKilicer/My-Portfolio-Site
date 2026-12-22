import { ImageResponse } from "next/og";
import { PERSON_NAME } from "@/lib/seo";

const size = { width: 1200, height: 630 };

/** The picture shown when the site is shared. */
export function shareImage(line: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#2b3fff",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            color: "#ffc21a",
            fontSize: 22,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: 999,
              background: "#ffc21a",
            }}
          />
          Portfolio
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              color: "#ffffff",
              fontSize: 104,
              fontWeight: 600,
              letterSpacing: "-0.04em",
              lineHeight: 1.05,
            }}
          >
            {PERSON_NAME}
          </div>
          <div style={{ color: "#ffc21a", fontSize: 32, fontWeight: 500 }}>
            Senior Frontend Developer
          </div>
          <div style={{ color: "#ffffff", fontSize: 26, lineHeight: 1.4, maxWidth: 860 }}>
            {line}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
