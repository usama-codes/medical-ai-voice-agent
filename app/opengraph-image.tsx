import { ImageResponse } from "next/og";

export const alt = "MediAssist, a free AI health assistant";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", padding: 48, background: "#fbfcfa" }}>
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: 64,
            border: "4px solid #0b5d4a",
            borderTopWidth: 18,
            color: "#0b5d4a",
          }}
        >
          <div style={{ fontSize: 36 }}>MediAssist</div>
          <div style={{ fontSize: 72, marginTop: 24 }}>Fill this in before you see your doctor.</div>
          <div style={{ fontSize: 34, marginTop: 40, color: "#2334ad" }}>
            Free. Educational. Not a doctor.
          </div>
        </div>
      </div>
    ),
    size
  );
}
