import { ImageResponse } from "next/og";

export const alt = "MediAssist, a free AI health assistant";
export const size = { width: 1200, height: 630 };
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
          justifyContent: "center",
          padding: 80,
          background: "#06302b",
          color: "white",
        }}
      >
        <div style={{ fontSize: 40, color: "#5eead4" }}>MediAssist</div>
        <div style={{ fontSize: 72, marginTop: 24 }}>Talk through your symptoms with AI</div>
        <div style={{ fontSize: 32, marginTop: 32, color: "#cbd5e1" }}>
          Free. Educational. Not a doctor.
        </div>
      </div>
    ),
    size
  );
}
