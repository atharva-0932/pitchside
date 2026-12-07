import { ImageResponse } from "next/og"

export const alt = "Pitchside — Read the XI before you lock it"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          background: "#ECEEF1",
          color: "#0E1116",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ width: 22, height: 22, borderRadius: 4, background: "#0E1116" }} />
          <div style={{ width: 22, height: 22, borderRadius: 4, background: "#0E1116" }} />
          <div style={{ width: 22, height: 22, borderRadius: 4, background: "#0E1116" }} />
          <div style={{ width: 22, height: 22, borderRadius: 4, background: "#2E5BFF" }} />
        </div>
        <div style={{ fontSize: 28, letterSpacing: 6, marginTop: 28 }}>PITCHSIDE</div>
        <div style={{ fontSize: 76, lineHeight: 1, marginTop: 18, maxWidth: 920 }}>
          Read the XI before you lock it.
        </div>
      </div>
    ),
    { ...size },
  )
}
