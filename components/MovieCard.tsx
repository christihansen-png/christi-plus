"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useRouter } from "next/navigation";
import { Movie } from "@/lib/types";
import { getImagePath } from "@/lib/getImagePath";
import { launchPosterFlight } from "@/lib/posterFlight";

// fluid = card stretches to fill a grid column (genre pages)
function MovieCard({ movie, fluid = false }: { movie: Movie; fluid?: boolean }) {
  const router = useRouter();
  const cardRef = useRef<HTMLAnchorElement>(null);
  const href = `/movie/${movie.id}`;

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    // Let new-tab clicks work like normal
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;

    const card = cardRef.current;
    const poster = card?.querySelector("img");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!card || !poster || reduceMotion) return;

    e.preventDefault();
    launchPosterFlight({
      card,
      poster,
      bigSrc: getImagePath(movie.poster_path, "w780"),
      movieId: movie.id,
      navigate: () => router.push(href),
    });
  }

  return (
    <Link
      ref={cardRef}
      href={href}
      onClick={handleClick}
      className={`block rounded-lg ${fluid ? "w-full" : "w-40 flex-shrink-0"} hover:scale-105 transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glam-gold focus-visible:ring-offset-4 focus-visible:ring-offset-glam-space`}
    >
      <Image
        src={getImagePath(movie.poster_path)}
        alt={movie.title}
        width={160}
        height={240}
        sizes={fluid ? "(min-width: 640px) 200px, 50vw" : "160px"}
        className={`object-cover rounded-lg ${fluid ? "w-full h-auto aspect-[2/3]" : "w-40 h-60"}`}
      />
      <p className="mt-2 text-sm truncate">{movie.title}</p>
    </Link>
  );
}

export default MovieCard;
