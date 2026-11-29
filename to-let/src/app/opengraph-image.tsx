import { ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Tolet: homes for rent in Dhaka";

export default function Image() {
  return ogImage({ lines: ["Homes for rent in Dhaka", "Gulshan, Dhanmondi, Baridhara, Uttara"] });
}
