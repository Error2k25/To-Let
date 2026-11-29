import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/** Archivo (900 for the sign, 600 for text) as TTF; OG rendering can't use woff2 or next/font. */
async function loadFont(weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Archivo:wght@${weight}`)).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null; // offline build: fall back to the default font rather than failing
  }
}

/** Share image: a hung To-Let sign on mist, optionally beside a home photo. Default OG font has no ৳, so prices use "Tk". */
export async function ogImage({ lines, photo }: { lines: string[]; photo?: string }) {
  const [black, semibold] = await Promise.all([loadFont(900), loadFont(600)]);
  const fonts = [black && { name: "Archivo", data: black, weight: 900 as const }, semibold && { name: "Archivo", data: semibold, weight: 600 as const }].filter((f) => !!f);
  return new ImageResponse(
    <div style={{ fontFamily: fonts.length ? "Archivo" : undefined, width: "100%", height: "100%", display: "flex", background: "#eef2f3", padding: 56, gap: 48, alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", flexDirection: "column", alignSelf: "flex-start", transform: "rotate(-3deg)", background: "#fbfcfc", border: "6px solid #102a2e", borderRadius: 10, padding: "20px 32px", boxShadow: "12px 12px 0 #102a2e" }}>
          <div style={{ fontSize: 120, fontWeight: 900, color: "#ff5a3c", letterSpacing: -4, lineHeight: 1 }}>TO-LET</div>
        </div>
        {lines.map((l, i) => (
          <div key={l} style={{ marginTop: i === 0 ? 48 : 8, fontSize: i === 0 ? 56 : 34, fontWeight: i === 0 ? 900 : 600, color: i === 0 ? "#102a2e" : "#52696d" }}>
            {l}
          </div>
        ))}
      </div>
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img>
        <img src={photo} alt="" width={460} height={518} style={{ objectFit: "cover", borderRadius: 28 }} />
      )}
    </div>,
    { ...ogSize, fonts },
  );
}
