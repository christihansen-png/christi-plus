export type Movie = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
};

export type MovieDetails = Movie & {
  tagline: string;
  runtime: number;
  genres: { id: number; name: string }[];
  videos?: {
    results: { key: string; site: string; type: string; name: string }[];
  };
  credits?: {
    cast: { id: number; name: string; character: string; profile_path: string | null }[];
  };
  recommendations?: { results: Movie[] };
};
