import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Favicon: a tiny To-Let board. */
export default function Icon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#fbfcfc", border: "6px solid #102a2e", borderRadius: 12, color: "#ff5a3c", fontSize: 44, fontWeight: 900 }}>T</div>,
    size,
  );
}
