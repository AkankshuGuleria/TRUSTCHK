import { ImageResponse } from "next/og";

export const alt = "TrustCheck: check before you trust";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#07060D",
          backgroundImage:
            "radial-gradient(60% 80% at 15% 20%, rgba(123,97,255,.55), transparent 70%), radial-gradient(50% 70% at 90% 90%, rgba(255,106,61,.45), transparent 70%), radial-gradient(40% 50% at 85% 10%, rgba(47,243,197,.35), transparent 70%)",
          color: "#F4F2FA",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 36, fontWeight: 700 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "linear-gradient(135deg,#7B61FF,#FF6A3D,#2FF3C5)" }} />
          TrustCheck
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 104, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>Check before</div>
          <div style={{ fontSize: 104, fontWeight: 800, letterSpacing: -4, lineHeight: 1.05, color: "#8DFBE1" }}>you trust.</div>
          <div style={{ marginTop: 28, fontSize: 32, color: "#B6B2C8" }}>Explainable scam checks for companies, offers and messages.</div>
        </div>
      </div>
    ),
    size,
  );
}
