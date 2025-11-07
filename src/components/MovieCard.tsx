import { Movie } from "@/types/movie";
import { Heart, X } from "lucide-react";
import { Button } from "./ui/button";
import { useState, useEffect } from "react";

interface MovieCardProps {
  movie: Movie;
  onLike: () => void;
  onDislike: () => void;
}

export const MovieCard = ({ movie, onLike, onDislike }: MovieCardProps) => {
  const [swipeDirection, setSwipeDirection] = useState<"left" | "right" | null>(
    null
  );

  // Reset swipe direction when movie changes
  useEffect(() => {
    setSwipeDirection(null);
  }, [movie.id]);

  const imageUrl =
    movie.poster_path && movie.poster_path.startsWith("/")
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      : movie.poster_path || "/placeholder.svg";

  const handleLike = () => {
    setSwipeDirection("right");
    setTimeout(onLike, 500);
  };

  const handleDislike = () => {
    setSwipeDirection("left");
    setTimeout(onDislike, 500);
  };

  return (
    <div
      className={`relative w-full max-w-sm mx-auto ${
        swipeDirection === "left"
          ? "animate-swipe-left"
          : swipeDirection === "right"
          ? "animate-swipe-right"
          : "animate-scale-in"
      }`}
    >
      <div className="movie-card-shadow rounded-3xl overflow-hidden bg-card">
        <div className="relative aspect-[2/3]">
          <img
            src={imageUrl}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/50 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 p-6 space-y-3">
            <h2 className="text-3xl font-bold text-foreground">
              {movie.title}
            </h2>
            <p className="text-sm text-muted-foreground line-clamp-3">
              {movie.overview}
            </p>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <span>⭐ {movie.vote_average.toFixed(1)}</span>
              <span>•</span>
              <span>{new Date(movie.release_date).getFullYear()}</span>
              {movie.runtime && (
                <>
                  <span>•</span>
                  <span>{movie.runtime} min</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 flex justify-center gap-6">
          <Button
            onClick={handleDislike}
            size="lg"
            variant="outline"
            className="rounded-full w-16 h-16 border-2 hover:border-[hsl(var(--dislike))] hover:bg-[hsl(var(--dislike))]/10 transition-all"
          >
            <X className="w-8 h-8 text-[hsl(var(--dislike))]" />
          </Button>
          <Button
            onClick={handleLike}
            size="lg"
            className="rounded-full w-16 h-16 bg-[hsl(var(--like))] hover:bg-[hsl(var(--like))]/90 transition-all"
          >
            <Heart className="w-8 h-8 fill-current" />
          </Button>
        </div>
      </div>
    </div>
  );
};
