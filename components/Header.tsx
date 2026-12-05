"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Show, UserButton } from "@clerk/nextjs";

// Twinkling stars across the nav bar (math instead of random so server and browser match)
const NAV_STARS = Array.from({ length: 40 }, (_, i) => ({
  top: (i * 41 + 7) % 100,
  left: (i * 53 + 11) % 100,
  size: (i % 3) + 1,
  delay: (i % 7) * 0.5,
  duration: 2 + (i % 4),
}));

function Header() {
  const pathname = usePathname();

  // The welcome screen has its own big logo, so hide the header there
  if (pathname === "/") return null;

  return (
    <header className="fixed w-full z-20 top-0 flex items-center justify-between h-[56px] sm:h-[68px] overflow-hidden border-b border-glam-pink/20 bg-glam-space px-5 shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {NAV_STARS.map((star, i) => (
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
      <Link href="/browse" className="relative mr-4 sm:mr-10 flex items-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glam-gold focus-visible:ring-offset-4 focus-visible:ring-offset-glam-space">
        <Image
          src="/christi-plus-logo.svg"
          alt="Christi+ logo"
          width={214}
          height={48}
          priority
          className="h-[40px] w-auto cursor-pointer sm:h-[52px]"
        />
      </Link>

      <div className="relative flex items-center space-x-3">
        {/* Genre dropdown goes here later */}
        {/* Search goes here later */}
        <Show when="signed-out">
          <Link
            href="/signin"
            className="rounded-full border border-glam-pink/70 px-4 py-1.5 text-sm font-semibold text-glam-pink transition hover:bg-glam-pink/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glam-gold focus-visible:ring-offset-4 focus-visible:ring-offset-glam-space"
          >
            Sign in
          </Link>
        </Show>
        <Show when="signed-in">
          <UserButton
            appearance={{
              elements: {
                avatarBox: "!h-11 !w-11 ring-2 ring-glam-pink/50",
                userButtonAvatarBox: "!h-11 !w-11 ring-2 ring-glam-pink/50",
              },
            }}
          />
        </Show>
      </div>
    </header>
  );
}

export default Header;
