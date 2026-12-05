import { ImageResponse } from "next/og";

// The preview picture Facebook and other sites show when the link is shared
export const alt = "Christi+ — a Galaxy Glam streaming app";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const stars = Array.from({ length: 60 }, (_, i) => ({
  left: (i * 197) % 1200,
  top: (i * 113) % 630,
  size: (i % 3) + 2,
}));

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
          background: "radial-gradient(circle at 50% 40%, #2a2152 0%, #140F2E 70%)",
          position: "relative",
        }}
      >
        {stars.map((s, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              borderRadius: 9999,
              background: "#ffffff",
              opacity: 0.7,
            }}
          />
        ))}
        <div style={{ display: "flex", alignItems: "center" }}>
          <span style={{ fontSize: 170, fontStyle: "italic", fontFamily: "Georgia, serif", color: "#F48FB1" }}>
            Christi
          </span>
          <span style={{ fontSize: 180, fontWeight: 700, color: "#ffffff", textShadow: "0 0 24px rgba(255,255,255,0.8)" }}>+</span>
        </div>
        <div style={{ fontSize: 40, color: "#ffffff", marginTop: 10 }}>A Galaxy Glam streaming app</div>
        <div style={{ fontSize: 28, color: "#F2C94C", marginTop: 18 }}>by Christi Hansen Moore</div>
      </div>
    ),
    size
  );
}
