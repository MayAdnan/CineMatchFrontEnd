import { Movie } from "@/types/movie";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Sparkles, ExternalLink } from "lucide-react";

interface MatchScreenProps {
  movie: Movie;
  onContinue: () => void;
}

export const MatchScreen = ({ movie, onContinue }: MatchScreenProps) => {
  const imageUrl =
    movie.poster_path && movie.poster_path.startsWith("/")
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      : movie.poster_path || "/placeholder.svg";

  const tmdbUrl = `https://www.themoviedb.org/movie/${movie.id}`;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md p-8 text-center space-y-6 animate-scale-in match-glow">
        <div className="space-y-4">
          <div className="animate-match-bounce">
            <Sparkles className="w-20 h-20 mx-auto text-[hsl(var(--match))]" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[hsl(var(--like))] to-[hsl(var(--accent))] bg-clip-text text-transparent">
            It's a Match!
          </h1>
          <p className="text-muted-foreground">You both loved this movie</p>
        </div>

        <div className="rounded-2xl overflow-hidden">
          <img
            src={imageUrl}
            alt={movie.title}
            className="w-full aspect-[2/3] object-cover"
          />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold">{movie.title}</h2>
          <p className="text-sm text-muted-foreground line-clamp-3">
            {movie.overview}
          </p>
          <div className="flex items-center justify-center gap-3 text-sm text-muted-foreground">
            <span>⭐ {movie.vote_average.toFixed(1)}</span>
            <span>•</span>
            <span>{new Date(movie.release_date).getFullYear()}</span>
          </div>
        </div>

        <div className="space-y-3">
          <Button
            onClick={() => window.open(tmdbUrl, "_blank")}
            className="w-full bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))] hover:bg-[hsl(var(--accent))]/90"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            View on TMDB
          </Button>
          <Button onClick={onContinue} variant="outline" className="w-full">
            Keep Swiping
          </Button>
        </div>
      </Card>
    </div>
  );
};
