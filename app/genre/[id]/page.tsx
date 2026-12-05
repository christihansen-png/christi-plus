import MovieCard from "@/components/MovieCard";
import { getDiscoverMovies } from "@/lib/getMovies";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ name?: string }>;
};

export default async function GenrePage({ params, searchParams }: Props) {
  const { id } = await params;
  const { name } = await searchParams;
  const movies = await getDiscoverMovies(id);

  return (
    <main className="pt-28 px-5 pb-10">
      <h1 className="text-3xl font-bold mb-6">{name ?? "Movies"}</h1>

      <div className="flex flex-wrap gap-6">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </main>
  );
}