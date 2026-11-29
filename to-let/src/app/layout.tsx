import type { Metadata } from "next";
import { Archivo, Hind_Siliguri } from "next/font/google";
import { MotionProvider } from "@/components/MotionProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const hind = Hind_Siliguri({ variable: "--font-hind", subsets: ["bengali"], weight: ["600"] });


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Tolet — Rent a home in Dhaka", template: "%s | Tolet" },
  description: "Apartments and houses to rent in Gulshan, Dhanmondi, Baridhara and Uttara, visited before they're listed.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${hind.variable} antialiased`} data-scroll-behavior="smooth" suppressHydrationWarning>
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
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
