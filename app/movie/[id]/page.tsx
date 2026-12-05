import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Clock, Play, Star } from "lucide-react";
import MoviesCarousel from "@/components/MoviesCarousel";
import { getMovieDetails } from "@/lib/getMovies";
import { getImagePath } from "@/lib/getImagePath";

type Props = {
  params: Promise<{ id: string }>;
};

// Each piece of text floats up a little after the one before it
const rise = (delay: number) => ({ "--d": `${delay}s` }) as CSSProperties;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const movie = await getMovieDetails(id);
  return { title: movie ? `${movie.title} | Christi+` : "Christi+" };
}

export default async function MoviePage({ params }: Props) {
  const { id } = await params;
  const movie = await getMovieDetails(id);
  if (!movie) notFound();

  const year = movie.release_date?.slice(0, 4);
  const hours = Math.floor((movie.runtime ?? 0) / 60);
  const minutes = (movie.runtime ?? 0) % 60;
  const videos = movie.videos?.results ?? [];
  const trailer =
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ??
    videos.find((v) => v.site === "YouTube");
  const cast = (movie.credits?.cast ?? []).slice(0, 8);
  const moreLikeThis = (movie.recommendations?.results ?? []).filter(
    (m) => m.poster_path,
  );

  return (
    <main className="relative min-h-screen pb-16">
      {/* Big background picture */}
      <div className="absolute inset-x-0 top-[56px] sm:top-[68px] h-[75vh] overflow-hidden">
        {movie.backdrop_path && (
          <Image
            src={getImagePath(movie.backdrop_path, "w1280")}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover detail-backdrop"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-glam-space via-glam-space/70 to-glam-space/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-glam-space/90 via-glam-space/30 to-transparent" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 px-5 pt-28 md:flex-row md:items-end md:px-10 md:pt-40">
        {/* The poster lands here */}
        <div
          data-poster-target={movie.id}
          className="w-48 flex-shrink-0 md:w-64"
        >
          <Image
            src={getImagePath(movie.poster_path)}
            alt={`${movie.title} poster`}
            width={256}
            height={384}
            priority
            sizes="(min-width: 768px) 256px, 192px"
            className="aspect-[2/3] h-auto w-full rounded-[14px] object-cover shadow-[0_0_40px_rgba(244,143,177,0.35)] ring-1 ring-glam-pink/40"
          />
        </div>

        <div className="max-w-2xl text-center md:text-left">
          <h1
            className="detail-rise text-4xl font-bold md:text-5xl"
            style={rise(0.1)}
          >
            {movie.title}
          </h1>

          {movie.tagline && (
            <p
              className="detail-rise mt-2 text-lg italic text-glam-pink"
              style={rise(0.2)}
            >
              {movie.tagline}
            </p>
          )}

          <div
            className="detail-rise mt-4 flex flex-wrap items-center justify-center gap-4 text-sm text-white/80 md:justify-start"
            style={rise(0.3)}
          >
            {movie.vote_average > 0 && (
              <span className="flex items-center gap-1 font-semibold text-glam-gold">
                <Star className="h-4 w-4 fill-glam-gold" />
                {movie.vote_average.toFixed(1)}
              </span>
            )}
            {year && (
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {year}
              </span>
            )}
            {movie.runtime > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {hours > 0 ? `${hours}h ` : ""}
                {minutes}m
              </span>
            )}
          </div>

          <div
            className="detail-rise mt-4 flex flex-wrap justify-center gap-2 md:justify-start"
            style={rise(0.4)}
          >
            {movie.genres.map((genre) => (
              <Link
                key={genre.id}
                href={`/genre/${genre.id}?name=${encodeURIComponent(genre.name)}`}
                className="rounded-full border border-glam-pink/50 px-3 py-1 text-xs text-glam-pink transition hover:bg-glam-pink/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glam-gold"
              >
                {genre.name}
              </Link>
            ))}
          </div>

          {movie.overview && (
            <p
              className="detail-rise mt-5 leading-relaxed text-white/90"
              style={rise(0.5)}
            >
              {movie.overview}
            </p>
          )}

          {trailer && (
            <div className="detail-rise mt-6" style={rise(0.6)}>
              <a
                href={`https://www.youtube.com/watch?v=${trailer.key}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-glam-gold px-6 py-3 font-semibold text-glam-space shadow-[0_0_25px_rgba(242,201,76,0.45)] transition hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-glam-pink focus-visible:ring-offset-4 focus-visible:ring-offset-glam-space"
              >
                <Play className="h-5 w-5 fill-glam-space" />
                Watch trailer
              </a>
            </div>
          )}
        </div>
      </div>

      {cast.length > 0 && (
        <section
          className="detail-rise relative z-10 mt-14 px-5 md:px-10"
          style={rise(0.7)}
        >
          <h2 className="mb-4 text-xl font-bold">Star cast</h2>
          <div className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
            {cast.map((person) => (
              <div key={person.id} className="w-24 flex-shrink-0 text-center">
                <Image
                  src={getImagePath(person.profile_path, "w185")}
                  alt={person.name}
                  width={96}
                  height={96}
                  className="mx-auto h-24 w-24 rounded-full object-cover ring-2 ring-glam-pink/40"
                />
                <p className="mt-2 text-sm font-semibold leading-tight">
                  {person.name}
                </p>
                <p className="text-xs text-white/60 leading-tight">
                  {person.character}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {moreLikeThis.length > 0 && (
        <div className="detail-rise relative z-10 mt-12" style={rise(0.8)}>
          <MoviesCarousel title="More from this galaxy" movies={moreLikeThis} />
        </div>
      )}
    </main>
  );
}
