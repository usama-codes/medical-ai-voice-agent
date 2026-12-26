import { ImageResponse } from "next/og";

export const alt = "MediAssist, a free AI health assistant";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", padding: 48, background: "#f4f8f8" }}>
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: 64,
            background: "white",
            borderLeft: "18px solid #0e6b70",
            color: "#102a2e",
          }}
        >
          <div style={{ fontSize: 36 }}>MediAssist</div>
          <div style={{ fontSize: 72, marginTop: 24 }}>Be ready for your doctor’s appointment</div>
          <div style={{ fontSize: 34, marginTop: 40, color: "#0e6b70" }}>
            Free. Educational. Not a doctor.
          </div>
        </div>
      </div>
    ),
    size
  );
}
