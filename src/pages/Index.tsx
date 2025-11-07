import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthForm } from "@/components/AuthForm";
import { PreferencesForm } from "@/components/PreferencesForm";
import { MovieCard } from "@/components/MovieCard";
import { MatchScreen } from "@/components/MatchScreen";
import { Movie, UserPreferences } from "@/types/movie";
import { movieApi, swipeApi, friendsApi } from "@/services/api";
import { tmdbService } from "@/services/tmdb";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogOut, Settings, Loader2, Users, User } from "lucide-react";

type AppState = "auth" | "preferences" | "swiping" | "match";

const Index = () => {
  const navigate = useNavigate();
  const [appState, setAppState] = useState<AppState>("auth");
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [currentMovieIndex, setCurrentMovieIndex] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [swipes, setSwipes] = useState<
    { userId: string; movieId: number; isLiked: boolean; sessionId: string }[]
  >([]);
  const [matchedMovie, setMatchedMovie] = useState<Movie | null>(null);
  const [loadingMovies, setLoadingMovies] = useState(false);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    // Check for saved token and userId on app start
    const savedToken = localStorage.getItem("token");
    const savedUserId = localStorage.getItem("userId");
    console.log(
      "Index useEffect - savedToken:",
      savedToken ? "present" : "missing"
    );
    console.log(
      "Index useEffect - savedUserId:",
      savedUserId ? "present" : "missing"
    );
    if (savedToken && savedUserId) {
      console.log("Setting token and userId, navigating to preferences");
      setToken(savedToken);
      setUserId(savedUserId);
      setAppState("preferences");
    } else {
      console.log("No saved credentials, staying on auth screen");
    }
  }, []);

  const handleAuthSuccess = async (newToken: string, newUserId: string) => {
    setToken(newToken);
    setUserId(newUserId);

    // Check for pending friend requests
    try {
      const pendingRequests = await friendsApi.getPendingRequests(newToken);
      setPendingRequestsCount(pendingRequests.length);

      if (pendingRequests.length > 0) {
        toast({
          title: "Friend Requests Pending!",
          description: `You have ${pendingRequests.length} friend request(s) waiting for you.`,
          duration: 5000,
        });
      }
    } catch (error) {
      console.error("Failed to check pending requests:", error);
      // Don't block login if this fails
    }

    setAppState("preferences");
  };

  const handlePreferencesSubmit = async (prefs: UserPreferences) => {
    setPreferences(prefs);
    setLoadingMovies(true);

    try {
      // Fetch from TMDB API
      let minRuntime: number | undefined;
      let maxRuntime: number | undefined;

      if (prefs.runtimeFilter === "short") {
        maxRuntime = 90;
      } else if (prefs.runtimeFilter === "medium") {
        minRuntime = 90;
        maxRuntime = 120;
      } else if (prefs.runtimeFilter === "long") {
        minRuntime = 120;
      }

      const tmdbMovies = await tmdbService.discoverMovies({
        genreId: prefs.genreId,
        minRuntime,
        maxRuntime,
      });

      // Convert TMDB format to our Movie format
      const fetchedMovies = tmdbMovies.map((movie) => ({
        id: movie.id,
        title: movie.title,
        overview: movie.overview,
        poster_path: movie.poster_path || "",
        backdrop_path: movie.backdrop_path || "",
        vote_average: movie.vote_average,
        release_date: movie.release_date,
        genre_ids: movie.genre_ids,
      }));

      if (fetchedMovies.length === 0) {
        toast({
          title: "No movies found",
          description: "Try different preferences",
        });
        setLoadingMovies(false);
        return;
      }

      // Create session for swiping
      let newSessionId = "session-1"; // fallback
      if (token) {
        try {
          const sessionResponse = await swipeApi.createSession(token);
          newSessionId = sessionResponse.sessionId;
        } catch (error) {
          console.error("Failed to create session:", error);
        }
      }

      setSessionId(newSessionId);
      setMovies(fetchedMovies);
      setCurrentMovieIndex(0);
      setSwipes([]);
      setAppState("swiping");
    } catch (error) {
      console.error("Failed to load movies:", error);
      toast({
        title: "Failed to load movies",
        description: "Please check your connection and try again",
        variant: "destructive",
      });
    } finally {
      setLoadingMovies(false);
    }
  };

  const handleSwipe = async (isLiked: boolean) => {
    const currentMovie = movies[currentMovieIndex];
    const swipeData = {
      userId: userId!,
      movieId: currentMovie.id,
      isLiked,
      sessionId: sessionId || "session-1",
    };

    const newSwipes = [...swipes, swipeData];
    setSwipes(newSwipes);

    // Save swipe to backend and check for match
    if (token) {
      try {
        const response = await swipeApi.saveSwipe(swipeData, token);
        if (response.isMatch && response.matchedMovie) {
          const matched = movies.find((m) => m.id === response.matchedMovie.id);
          if (matched) {
            setMatchedMovie(matched);
            setAppState("match");
            return;
          }
        }
      } catch (error) {
        console.error("Failed to save swipe:", error);
      }
    }

    // Move to next movie
    if (currentMovieIndex < movies.length - 1) {
      setCurrentMovieIndex(currentMovieIndex + 1);
    } else {
      toast({
        title: "No more movies",
        description: "Try different preferences",
      });
      setAppState("preferences");
    }
  };

  const checkForMatch = async () => {
    // In mock mode, guarantee a match for testing
    const likedMovies = swipes.filter((s) => s.isLiked);

    if (likedMovies.length > 0) {
      // Always create a match after 5 swipes with at least one like
      const matchedSwipe = likedMovies[0]; // Take first liked movie
      const matched = movies.find((m) => m.id === matchedSwipe.movieId);

      if (matched) {
        setMatchedMovie(matched);
        setAppState("match");
        return;
      }
    }

    // No match - continue swiping
    setSwipes([]);
    if (currentMovieIndex < movies.length - 1) {
      setCurrentMovieIndex(currentMovieIndex + 1);
    } else {
      toast({
        title: "No matches found",
        description: "Keep swiping to find your match!",
      });
      setAppState("preferences");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userEmail");
    setToken(null);
    setUserId(null);
    setAppState("auth");
  };

  const handleBackToPreferences = () => {
    setAppState("preferences");
  };

  if (appState === "auth") {
    return <AuthForm onSuccess={handleAuthSuccess} />;
  }

  if (appState === "preferences") {
    return (
      <div className="relative">
        <div className="absolute top-4 left-4 z-10">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="w-4 h-4" />
            <span>
              Logged in as: {localStorage.getItem("userEmail") || "Unknown"}
            </span>
          </div>
        </div>
        <div className="absolute top-4 right-4 z-10 flex gap-2">
          <Button
            onClick={() => navigate("/friends")}
            variant="outline"
            size="sm"
            className="relative"
          >
            <Users className="w-4 h-4 mr-2" />
            Friends
            {pendingRequestsCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-2 -right-2 min-w-5 h-5 text-xs p-0 flex items-center justify-center"
              >
                {pendingRequestsCount}
              </Badge>
            )}
          </Button>
          <Button onClick={handleLogout} variant="outline" size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
        {loadingMovies ? (
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center space-y-4">
              <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
              <p className="text-muted-foreground">
                Loading movies from TMDB...
              </p>
            </div>
          </div>
        ) : (
          <PreferencesForm onSubmit={handlePreferencesSubmit} />
        )}
      </div>
    );
  }

  if (appState === "match" && matchedMovie) {
    return (
      <MatchScreen
        movie={matchedMovie}
        onContinue={() => {
          setSwipes([]);
          if (currentMovieIndex < movies.length - 1) {
            setCurrentMovieIndex(currentMovieIndex + 1);
            setAppState("swiping");
          } else {
            setAppState("preferences");
          }
        }}
      />
    );
  }

  if (
    appState === "swiping" &&
    movies.length > 0 &&
    currentMovieIndex < movies.length
  ) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
        <div className="w-full max-w-4xl mb-6 flex justify-between items-center">
          <div className="flex gap-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mr-4">
              <User className="w-4 h-4" />
              <span>{localStorage.getItem("userEmail") || "Unknown"}</span>
            </div>
            <Button
              onClick={handleBackToPreferences}
              variant="outline"
              size="sm"
            >
              <Settings className="w-4 h-4 mr-2" />
              Change Preferences
            </Button>
            <Button
              onClick={() => navigate("/friends")}
              variant="outline"
              size="sm"
              className="relative"
            >
              <Users className="w-4 h-4 mr-2" />
              Friends
              {pendingRequestsCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-2 -right-2 min-w-5 h-5 text-xs p-0 flex items-center justify-center"
                >
                  {pendingRequestsCount}
                </Badge>
              )}
            </Button>
          </div>
          <div className="text-sm text-muted-foreground">
            {swipes.length} / 5 swipes
          </div>
          <Button onClick={handleLogout} variant="outline" size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        <MovieCard
          movie={movies[currentMovieIndex]}
          onLike={() => handleSwipe(true)}
          onDislike={() => handleSwipe(false)}
        />

        <div className="mt-6 text-center text-sm text-muted-foreground">
          {movies.length - currentMovieIndex - 1} movies remaining
        </div>
      </div>
    );
  }

  return null;
};

export default Index;
