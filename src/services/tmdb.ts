// TMDB API Service
const TMDB_API_KEY = "8b1bb525f738a87fc0a52f706522ab2c";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date: string;
  genre_ids: number[];
}

export interface TMDBGenre {
  id: number;
  name: string;
}

interface DiscoverParams {
  genreId?: number;
  minRuntime?: number;
  maxRuntime?: number;
  page?: number;
}

class TMDBService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = TMDB_API_KEY;
    this.baseUrl = TMDB_BASE_URL;
  }

  private async fetch<T>(
    endpoint: string,
    params: Record<string, string> = {}
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}${endpoint}`);
    url.searchParams.append("api_key", this.apiKey);

    Object.entries(params).forEach(([key, value]) => {
      if (value) url.searchParams.append(key, value);
    });

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }

    return response.json();
  }

  async getGenres(): Promise<TMDBGenre[]> {
    const data = await this.fetch<{ genres: TMDBGenre[] }>("/genre/movie/list");
    return data.genres;
  }

  async discoverMovies(params: DiscoverParams): Promise<TMDBMovie[]> {
    const queryParams: Record<string, string> = {
      sort_by: "popularity.desc",
      include_adult: "false",
      include_video: "false",
      page: (params.page || 1).toString(),
      "vote_count.gte": "100", // Only movies with enough votes
    };

    if (params.genreId) {
      queryParams.with_genres = params.genreId.toString();
    }

    if (params.minRuntime) {
      queryParams["with_runtime.gte"] = params.minRuntime.toString();
    }

    if (params.maxRuntime) {
      queryParams["with_runtime.lte"] = params.maxRuntime.toString();
    }

    const data = await this.fetch<{ results: TMDBMovie[] }>(
      "/discover/movie",
      queryParams
    );

    // Filter out movies without posters for better UX
    return data.results.filter((movie) => movie.poster_path !== null);
  }

  async getMovieDetails(movieId: number) {
    return this.fetch<TMDBMovie & { runtime: number }>(`/movie/${movieId}`);
  }

  async searchMovies(query: string): Promise<TMDBMovie[]> {
    const data = await this.fetch<{ results: TMDBMovie[] }>("/search/movie", {
      query,
      include_adult: "false",
    });
    return data.results;
  }

  getImageUrl(path: string | null, size: "w500" | "original" = "w500"): string {
    if (!path) return "/placeholder.svg";
    return `https://image.tmdb.org/t/p/${size}${path}`;
  }
}

export const tmdbService = new TMDBService();
