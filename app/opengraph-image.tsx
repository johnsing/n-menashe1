import { ImageResponse } from "next/og";

export const alt = "N-MENASHE — Torah, times, and community";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#09090b",
          color: "#fafafa",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -180,
            right: -120,
            width: 560,
            height: 560,
            borderRadius: 9999,
            background: "#f5c518",
            opacity: 0.08,
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -220,
            left: -140,
            width: 620,
            height: 620,
            borderRadius: 9999,
            background: "#f5c518",
            opacity: 0.05,
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "56px 88px",
            border: "2px solid rgba(245, 197, 24, 0.45)",
            borderRadius: 32,
          }}
        >
          <div
            style={{
              fontSize: 28,
              letterSpacing: 8,
              color: "#f5c518",
              textTransform: "uppercase",
            }}
          >
            Torah · Times · Community
          </div>
          <div
            style={{
              marginTop: 24,
              fontSize: 112,
              fontWeight: 700,
              letterSpacing: 4,
              lineHeight: 1,
            }}
          >
            N-MENASHE
          </div>
          <div
            style={{
              marginTop: 28,
              width: 140,
              height: 6,
              borderRadius: 9999,
              background: "#f5c518",
            }}
          />
          <div
            style={{
              marginTop: 28,
              fontSize: 34,
              color: "#d4d4d8",
              textAlign: "center",
            }}
          >
            A Hebrew-first home for Torah, prayer, and learning
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
