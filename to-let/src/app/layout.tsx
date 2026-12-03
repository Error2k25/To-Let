import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans, Hind_Siliguri } from "next/font/google";
import { MotionProvider } from "@/components/MotionProvider";
import { FooterWrapper } from "@/components/FooterWrapper";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const hind = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Tolet Atelier — Architectural Residences in Dhaka", template: "%s | Tolet Atelier" },
  description: "Curated apartments and houses for rent in Gulshan, Dhanmondi, Baridhara and Banani, physically verified before listing.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${plusJakarta.variable} ${hind.variable} antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var f=function(n){if(!n||n.nodeType!==1)return;for(var i=n.attributes.length-1;i>=0;i--){var a=n.attributes[i].name;if(a&&a.indexOf("bis_")===0)n.removeAttribute(a)}for(var j=0;j<n.children.length;j++)f(n.children[j])};var o=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==="attributes"){var a=m.attributeName;if(a&&a.indexOf("bis_")===0)m.target.removeAttribute(a)}else if(m.type==="childList"){for(var j=0;j<m.addedNodes.length;j++)f(m.addedNodes[j])}}});o.observe(document.documentElement,{subtree:true,attributes:true,childList:true});var e=console.error;console.error=function(){var s="";for(var i=0;i<arguments.length;i++)s+=arguments[i]+" ";if(s.indexOf("bis_skin_checked")!==-1||s.indexOf("bis_register")!==-1)return;e.apply(console,arguments)}}catch(x){}})();`,
          }}
        />
      </head>
      <body className="flex min-h-dvh flex-col overflow-x-clip" suppressHydrationWarning>
        <a href="#main" className="sr-only rounded-full bg-ink px-5 py-3 font-semibold text-board focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100]">
          Skip to content
        </a>
        <MotionProvider>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
          <FooterWrapper />
        </MotionProvider>
      </body>
    </html>
  );
}
