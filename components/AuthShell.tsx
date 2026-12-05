import Link from "next/link";

// The same starry sky as the welcome screen. Star spots are worked out
// with math instead of random numbers so the server and browser match.
const STARS = Array.from({ length: 70 }, (_, i) => ({
  top: (i * 37) % 100,
  left: (i * 61 + 13) % 100,
  size: (i % 3) + 1,
  delay: (i % 7) * 0.6,
  duration: 2 + (i % 4),
}));

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-glam-space px-4 pb-12 pt-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {STARS.map((star, i) => (
          <span
            key={i}
            className="star"
            style={{
              top: `${star.top}%`,
              left: `${star.left}%`,
              width: star.size,
              height: star.size,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <p className="text-5xl" aria-hidden="true">🛸</p>
        <h1 className="mt-4 text-center text-3xl font-semibold text-glam-pink sm:text-4xl">{title}</h1>
        <p className="mb-8 mt-2 text-center text-white/80">{subtitle}</p>

        {children}

        <Link
          href="/browse"
          className="mt-6 rounded-full px-5 py-2 text-glam-gold underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glam-gold focus-visible:ring-offset-4 focus-visible:ring-offset-glam-space"
        >
          🚀 Explore as a guest instead
        </Link>
      </div>
    </main>
  );
}
