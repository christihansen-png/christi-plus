import Link from "next/link";

export default function ComingSoon({ title, ship }: { title: string; ship: string }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-glam-space px-6 text-center">
      <p className="text-6xl" aria-hidden="true">{ship}</p>
      <h1 className="mt-6 text-3xl font-semibold text-glam-pink sm:text-4xl">{title} is coming soon!</h1>
      <p className="mt-3 max-w-md text-white/80">
        This part of Christi+ is still being built. For now, hop in the rocket and explore as a guest.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          href="/browse"
          className="rounded-full border-2 border-glam-gold px-6 py-2 font-semibold text-glam-gold transition hover:bg-glam-gold/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glam-gold focus-visible:ring-offset-4 focus-visible:ring-offset-glam-space"
        >
          Explore as a guest
        </Link>
        <Link
          href="/"
          className="rounded-full px-6 py-2 text-white/80 underline-offset-4 transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glam-gold focus-visible:ring-offset-4 focus-visible:ring-offset-glam-space"
        >
          Back to launch pad
        </Link>
      </div>
    </main>
  );
}
