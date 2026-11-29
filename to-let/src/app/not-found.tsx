import Link from "next/link";

export default function NotFound() {
  return (
    <div className="px-4 py-8 sm:py-20 text-center">
            <h1 className="type-sign text-[clamp(2.5rem,8vw,5.5rem)]">Already let</h1>
      <p className="mt-4 text-base sm:text-lg text-muted">This home is no longer listed, or the link is wrong.</p>
      <Link href="/explore" className="mt-6 sm:mt-8 inline-block rounded-full bg-accent px-4 sm:px-6 py-3 font-bold text-ink hover:bg-ink hover:text-board">
        Browse available homes
      </Link>
    </div>
  );
}
