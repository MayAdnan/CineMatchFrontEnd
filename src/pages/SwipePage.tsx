import { useEffect, useState } from "react";
import { Movie } from "@/types/movie";
import { MovieCard } from "../components/MovieCard";
import { tmdbService } from "../services/tmdb";
import { Button } from "@/components/ui/button";
import { User, Users, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

export const SwipePage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [index, setIndex] = useState(0);

  // Get session info from localStorage
  const friendSession = JSON.parse(
    localStorage.getItem("friendSession") || "{}"
  );
  const isFriendSession = friendSession.isFriendSession;
  const friendId = friendSession.friendId;
  const sessionId = friendSession.sessionId;
  const genreId = friendSession.genreId;
  const maxRuntime = friendSession.maxRuntime;

  // Get user info
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");

  // Track if we have a match
  const [hasMatch, setHasMatch] = useState(false);
  const [matchedMovie, setMatchedMovie] = useState<Movie | null>(null);
  const [allMoviesSwiped, setAllMoviesSwiped] = useState(false);
  const [swipes, setSwipes] = useState<
    { userId: string; movieId: number; isLiked: boolean; sessionId: string }[]
  >([]);

  useEffect(() => {
    // Reset match state when starting a new session
    setHasMatch(false);
    setMatchedMovie(null);
    setAllMoviesSwiped(false);
    setIndex(0);
    setSwipes([]);

    // Check for existing match when starting the session
    if (isFriendSession && sessionId) {
      checkForExistingMatch();
    }

    // For friend sessions, load 10 movies (enough to find a match, but not too many)
    const movieCount = isFriendSession ? 10 : 10;

    const loadMovies = async () => {
      try {
        const params: { genreId?: number; maxRuntime?: number } = {};

        // Use friend session preferences if available, otherwise use defaults
        if (genreId) {
          params.genreId = genreId;
        } else {
          params.genreId = 28; // Default to Action
        }

        if (maxRuntime) {
          params.maxRuntime = maxRuntime;
        }

        const tmdbMovies = await tmdbService.discoverMovies(params);
        const processedMovies = tmdbMovies.map((movie) => ({
          id: movie.id,
          title: movie.title,
          overview: movie.overview,
          poster_path: movie.poster_path || "",
          backdrop_path: movie.backdrop_path || "",
          vote_average: Number(movie.vote_average) || 0,
          release_date: movie.release_date,
          genre_ids: movie.genre_ids,
        }));
        setMovies(processedMovies.slice(0, movieCount));
      } catch (error) {
        console.error("Failed to load movies:", error);
        // Fallback to empty array if TMDB fails
        setMovies([]);
      }
    };
    loadMovies();
  }, [isFriendSession, genreId, maxRuntime, sessionId]); // Added sessionId dependency to ensure fresh start

  // Function to check for existing match
  const checkForExistingMatch = async () => {
    if (!token || !sessionId) return;

    try {
      // Check if session already has a match by looking at session data
      const response = await fetch(
        `http://localhost:5008/api/swipe/session/${sessionId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const sessionData = await response.json();
        console.log("Session data check:", sessionData);
        if (sessionData.matchedMovieId && sessionData.matchedMovieId > 0) {
          console.log(
            "Found existing match in session:",
            sessionData.matchedMovieId
          );

          // Fetch movie details from TMDB
          try {
            const tmdbResponse = await fetch(
              `https://api.themoviedb.org/3/movie/${sessionData.matchedMovieId}?api_key=8b1bb525f738a87fc0a52f706522ab2c`
            );
            if (tmdbResponse.ok) {
              const movieData = await tmdbResponse.json();
              console.log("Movie data for match:", movieData);
              const movieMatch = {
                id: movieData.id,
                title: movieData.title || "Matched Movie",
                overview: movieData.overview || "You both liked this movie!",
                poster_path: movieData.poster_path || "/placeholder.jpg",
                backdrop_path: movieData.backdrop_path || "",
                vote_average: movieData.vote_average || 0,
                release_date: movieData.release_date || "",
                genre_ids: movieData.genre_ids || [],
              };

              setHasMatch(true);
              setMatchedMovie(movieMatch);
              console.log("Set existing match:", movieMatch.title);
            }
          } catch (tmdbError) {
            console.error("Error fetching movie details:", tmdbError);
          }
        } else {
          console.log("No existing match found in session");
        }
      } else {
        console.log("Failed to fetch session data:", response.status);
      }
    } catch (error) {
      console.error("Error checking for existing match:", error);
    }
  };
  console.log(
    `[SwipePage] Starting swipe session - SessionId: ${sessionId}, isFriendSession: ${isFriendSession}, userId: ${userId}`
  );

  const handleSwipe = async (liked: boolean) => {
    console.log(liked ? "Liked" : "Disliked", movies[index]);

    // Always send the swipe first, then check if we need to move to next movie
    const currentMovie = movies[index];

    // For friend sessions, send swipes to backend to check for matches
    if (isFriendSession && token) {
      const userId = localStorage.getItem("userId") || "";
      const swipeData = {
        userId: userId,
        movieId: currentMovie.id,
        isLiked: liked,
        sessionId: sessionId || "solo-session",
      };

      console.log(
        `[SwipePage] Sending swipe - User: ${userId}, Movie: ${currentMovie.id}, Liked: ${liked}, Session: ${sessionId}`
      );

      try {
        const response = await fetch("http://localhost:5008/api/swipe", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(swipeData),
        });

        console.log("Swipe response status:", response.status);

        if (response.ok) {
          const result = await response.json();
          console.log("Swipe result:", result);

          // Force match check after any swipe in friend sessions
          if (isFriendSession) {
            setTimeout(() => checkForExistingMatch(), 1000);
          }

          if (result.isMatch && result.matchedMovie) {
            console.log("Match found!", result.matchedMovie);

            // Create movie object from API response
            const movieMatch = {
              id: result.matchedMovie.id || 0,
              title: result.matchedMovie.title || "Matched Movie",
              overview:
                result.matchedMovie.overview || "You both liked this movie!",
              poster_path:
                result.matchedMovie.poster_path || "/placeholder.jpg",
              backdrop_path: null,
              vote_average: 0,
              release_date: "",
              genre_ids: [],
            };

            setHasMatch(true);
            setMatchedMovie(movieMatch);
            console.log("Match recorded:", movieMatch.title);

            // Show match notification
            toast({
              title: "🎉 It's a Match!",
              description: `You both liked: ${movieMatch.title}!`,
              duration: 5000,
            });
          } else {
            console.log("No match yet, continue swiping");
            // If all movies are swiped and no match, check for matches after a delay
            console.log(`[SwipePage] Swipe API response:`, result);
            console.log(
              `[SwipePage] isMatch returned: ${result.isMatch}, matchedMovie: ${
                result.matchedMovie?.title || "none"
              }`
            );

            if (allMoviesSwiped && isFriendSession) {
              setTimeout(() => checkForExistingMatch(), 2000);
            }
          }
        } else {
          // Only log error if it's not a duplicate swipe (which is allowed now)
          const errorText = await response.text();
          console.log("Swipe failed with error:", errorText);
          if (!errorText.includes("duplicate") && response.status !== 400) {
            console.error(
              "Swipe request failed:",
              response.status,
              response.statusText,
              errorText
            );
          }
        }
      } catch (error) {
        console.error("Failed to save swipe:", error);
      }
    }

    // Now handle movie navigation after the swipe is sent
    if (index >= movies.length - 1) {
      // Reached end of movies
      console.log("Reached end of movies, setting allMoviesSwiped=true");
      setAllMoviesSwiped(true);
      console.log(
        `[SwipePage] End of swipes - allMoviesSwiped: ${allMoviesSwiped}, hasMatch: ${hasMatch}, current index: ${index}, movies length: ${movies.length}`
      );
      // Stay at current movie - don't move
      // After all swipes are done, check once more for matches
      if (isFriendSession && sessionId) {
        console.log("All swipes done, doing final match check");
        // Check for matches multiple times with increasing delays
        setTimeout(() => checkForExistingMatch(), 500);
        setTimeout(() => checkForExistingMatch(), 1500);
        setTimeout(() => checkForExistingMatch(), 3000);
      }
    } else {
      // Move to next movie
      setIndex(index + 1);
    }
  };

  if (movies.length === 0) return <p>Loading movies...</p>;

  // If we have a match, show the match card immediately
  console.log("Match card check:", {
    hasMatch,
    matchedMovie: !!matchedMovie,
    allMoviesSwiped,
    movieTitle: matchedMovie?.title,
  });
  if (hasMatch && matchedMovie) {
    return (
      <div className="flex flex-col items-center min-h-screen bg-background p-4">
        {/* Header with user and session info */}
        <div className="w-full max-w-4xl mb-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="w-4 h-4" />
              <span>You: {localStorage.getItem("userEmail") || "Unknown"}</span>
            </div>
            {isFriendSession && friendId && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="w-4 h-4" />
                <span>
                  With:{" "}
                  {localStorage.getItem("friendEmail") ||
                    friendId.substring(0, 8) + "..."}
                </span>
              </div>
            )}
          </div>
          <div className="text-sm text-muted-foreground">
            Session: {sessionId ? sessionId.substring(0, 8) + "..." : "Solo"}
          </div>
          <Button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("userId");
              localStorage.removeItem("userEmail");
              localStorage.removeItem("friendSession");
              localStorage.removeItem("friendEmail");
              // Force page reload to clear component state and go to login
              window.location.href = "/";
            }}
            variant="outline"
            size="sm"
          >
            <LogOut className="w-4 h-4 mr-2" />
            End Session
          </Button>
        </div>

        {/* Match Card */}
        <div className="w-full max-w-md text-center">
          <div className="bg-gradient-to-br from-pink-500 to-red-500 text-white p-6 rounded-lg mb-4">
            <h2 className="text-2xl font-bold mb-2">🎉 It's a Match!</h2>
            <p className="text-lg">You both liked this movie!</p>
          </div>
          <MovieCard
            movie={matchedMovie}
            onLike={() => {}} // Disabled for match screen
            onDislike={() => {}} // Disabled for match screen
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-background p-4">
      {/* Header with user and session info */}
      <div className="w-full max-w-4xl mb-6 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="w-4 h-4" />
            <span>You: {localStorage.getItem("userEmail") || "Unknown"}</span>
          </div>
          {isFriendSession && friendId && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="w-4 h-4" />
              <span>
                With:{" "}
                {localStorage.getItem("friendEmail") ||
                  friendId.substring(0, 8) + "..."}
              </span>
            </div>
          )}
        </div>
        <div className="text-sm text-muted-foreground">
          Session: {sessionId ? sessionId.substring(0, 8) + "..." : "Solo"}
        </div>
        <Button
          onClick={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("userId");
            localStorage.removeItem("userEmail");
            localStorage.removeItem("friendSession");
            localStorage.removeItem("friendEmail");
            // Force page reload to clear component state and go to login
            window.location.href = "/";
          }}
          variant="outline"
          size="sm"
        >
          <LogOut className="w-4 h-4 mr-2" />
          End Session
        </Button>
      </div>

      <div className="w-full max-w-sm text-center mb-4">
        <p className="text-muted-foreground">
          Swipe {index + 1} of {movies.length}
          {isFriendSession && " (Friend Session)"}
          {hasMatch &&
            !allMoviesSwiped &&
            " - Match found! Finishing swipes..."}
        </p>
      </div>
      {movies[index] && (
        <MovieCard
          movie={movies[index]}
          onLike={() => handleSwipe(true)}
          onDislike={() => handleSwipe(false)}
        />
      )}
    </div>
  );
};
