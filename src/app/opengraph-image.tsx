import { ImageResponse } from "next/og";

export const alt = "RoastMyCV.in — Indian AI Resume Roaster & ATS Fixer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFFDF5",
          border: "12px solid #0D0D0D",
          padding: "56px",
          fontFamily: "sans-serif",
          color: "#0D0D0D",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: "34px",
              fontWeight: 800,
            }}
          >
            <div
              style={{
                width: "52px",
                height: "52px",
                backgroundColor: "#FF4D4D",
                border: "4px solid #0D0D0D",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#C6FF00",
                fontSize: "28px",
              }}
            >
              🔥
            </div>
            <span>RoastMyCV.in</span>
          </div>

          <div
            style={{
              backgroundColor: "#C6FF00",
              border: "4px solid #0D0D0D",
              borderRadius: "999px",
              padding: "10px 24px",
              fontSize: "22px",
              fontWeight: 800,
            }}
          >
            FREE ROAST • ₹29 ATS FIX
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
            }}
          >
            Find out why HR ghosted your resume.
          </div>
          <div style={{ fontSize: "28px", color: "#333333", fontWeight: 500 }}>
            Brutal Indian AI recruiter verdict + 9:16 IG Story card + 1-page ATS PDF rewrite.
          </div>
        </div>

        <div style={{ display: "flex", gap: "18px" }}>
          <div
            style={{
              backgroundColor: "#FF4D4D",
              color: "#FFFFFF",
              border: "4px solid #0D0D0D",
              borderRadius: "14px",
              padding: "12px 22px",
              fontSize: "22px",
              fontWeight: 800,
            }}
          >
            34/100 — INSTANT REJECT
          </div>
          <div
            style={{
              backgroundColor: "#FFE500",
              border: "4px solid #0D0D0D",
              borderRadius: "14px",
              padding: "12px 22px",
              fontSize: "22px",
              fontWeight: 800,
            }}
          >
            CERTIFIED CANVA VICTIM
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
