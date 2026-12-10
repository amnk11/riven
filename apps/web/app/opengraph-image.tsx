import { ImageResponse } from "next/og";

export const alt = "Riven – Modern Form Builder & Data Collection Platform";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#000000",
          color: "#ffffff",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Subtle radial glow */}
        <div
          style={{
            position: "absolute",
            width: "600px",
            height: "600px",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(255,255,255,0.08) 0%, rgba(0,0,0,0) 70%)",
          }}
        />

        {/* Brand Badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "8px 20px",
            borderRadius: "9999px",
            border: "1px solid rgba(255,255,255,0.15)",
            backgroundColor: "rgba(255,255,255,0.05)",
            fontSize: "18px",
            color: "#a3a3a3",
            marginBottom: "24px",
          }}
        >
          Modern Form Builder & Data Platform
        </div>

        {/* Brand Name */}
        <div
          style={{
            fontSize: "72px",
            fontWeight: 800,
            letterSpacing: "-0.04em",
            textAlign: "center",
            maxWidth: "900px",
            lineHeight: 1.1,
            color: "#ffffff",
          }}
        >
          Riven
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: "26px",
            color: "#a3a3a3",
            textAlign: "center",
            marginTop: "16px",
            maxWidth: "750px",
          }}
        >
          Build beautiful, intelligent forms with modern developer workflows.
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
