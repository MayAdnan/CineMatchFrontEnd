export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  release_date: string;
  runtime?: number;
  genre_ids: number[];
}

export interface Genre {
  id: number;
  name: string;
}

export interface RuntimeFilter {
  label: string;
  value: string;
  maxMinutes?: number;
  minMinutes?: number;
}

export interface UserPreferences {
  genreId: number;
  runtimeFilter: string;
}

export interface SwipeAction {
  userId: string;
  movieId: number;
  isLiked: boolean;
  sessionId: string;
}

export interface MatchResponse {
  isMatch: boolean;
  movie?: Movie;
}
