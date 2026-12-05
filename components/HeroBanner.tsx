import Image from "next/image";
import Link from "next/link";
import { Info } from "lucide-react";
import { Movie } from "@/lib/types";
import { getImagePath } from "@/lib/getImagePath";

function HeroBanner({ movie }: { movie: Movie }) {
  return (
    <section className="relative flex min-h-[max(420px,min(56.25vw,85vh))] w-full flex-col justify-end px-5 pb-10 pt-16 sm:pb-16 sm:pt-20">
      <Image
        src={getImagePath(movie.backdrop_path, "w1280")}
        alt={movie.title}
        fill
        priority
        sizes="100vw"
        className="object-cover object-top"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-glam-space via-glam-space/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-glam-space/90 via-transparent to-transparent" />

      <div className="relative z-10 max-w-xl">
        <h2 className="mb-3 text-2xl font-bold sm:mb-4 sm:text-4xl">{movie.title}</h2>
        <p className="line-clamp-2 text-sm text-gray-200 sm:line-clamp-3 sm:text-base">{movie.overview}</p>
        <Link
          href={`/movie/${movie.id}`}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-glam-pink/70 bg-glam-space/60 px-5 py-2 text-sm font-semibold text-glam-pink transition hover:bg-glam-pink/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glam-gold focus-visible:ring-offset-4 focus-visible:ring-offset-glam-space"
        >
          <Info className="h-4 w-4" />
          More info
        </Link>
      </div>
    </section>
  );
}

export default HeroBanner;
