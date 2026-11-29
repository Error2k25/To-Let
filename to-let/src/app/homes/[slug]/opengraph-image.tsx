import { getProperty, properties } from "@/lib/data";
import { ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Home for rent on Tolet";

export function generateStaticParams() {
  return properties.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProperty((await params).slug);
  if (!p) return ogImage({ lines: ["Homes for rent in Dhaka"] });
  return ogImage({
    lines: [p.title, `${p.neighborhood}, ${p.beds} bed`, `Tk ${p.rent.toLocaleString("en-IN")} a month`],
    photo: p.images[0].replace("w=1600", "w=920"),
  });
}
