import MoviesCarousel from "@/components/MoviesCarousel";
import { getUpcomingMovies, getTopRatedMovies, getPopularMovies } from "@/lib/getMovies";
import HeroCarousel from "@/components/HeroCarousel";
import GalaxyTiles from "@/components/GalaxyTiles";


export default async function Home() {
  const upcomingMovies = await getUpcomingMovies();
  const topRatedMovies = await getTopRatedMovies();
  const popularMovies = await getPopularMovies();

  return (
    <main className="pt-[56px] sm:pt-[68px]">
      <HeroCarousel movies={popularMovies.slice(0, 5)} />
      <GalaxyTiles />
      <MoviesCarousel title="Launching Soon" movies={upcomingMovies} />
      <MoviesCarousel title="Brightest Stars" movies={topRatedMovies} />
      <MoviesCarousel title="Supernova Hits" movies={popularMovies} />
    </main>
  );
}