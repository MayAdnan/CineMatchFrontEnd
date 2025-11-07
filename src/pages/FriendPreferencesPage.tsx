import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { swipeApi } from "@/services/api";
import { Users, ArrowLeft, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Genre {
  id: number;
  name: string;
}

const FriendPreferencesPage = () => {
  const [selectedGenre, setSelectedGenre] = useState<string>("");
  const [selectedDuration, setSelectedDuration] = useState<string>("");
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Get pending friend session info
  const pendingSession = JSON.parse(
    localStorage.getItem("pendingFriendSession") || "{}"
  );
  const friendId = pendingSession.friendId;
  const friendEmail = pendingSession.friendEmail;

  useEffect(() => {
    console.log("FriendPreferencesPage - pendingSession:", pendingSession);
    console.log(
      "FriendPreferencesPage - friendId:",
      friendId,
      "friendEmail:",
      friendEmail
    );

    const savedToken = localStorage.getItem("token");
    if (!savedToken) {
      console.log("No token found, redirecting to login");
      navigate("/");
      return;
    }
    setToken(savedToken);

    // Load genres
    loadGenres();
  }, [navigate, friendId, friendEmail]);

  const loadGenres = async () => {
    try {
      console.log("Loading genres from TMDB...");
      const response = await fetch(
        "https://api.themoviedb.org/3/genre/movie/list?api_key=8b1bb525f738a87fc0a52f706522ab2c"
      );
      const data = await response.json();
      console.log("Genres loaded:", data.genres?.length || 0, "genres");
      setGenres(data.genres || []);
    } catch (error) {
      console.error("Failed to load genres:", error);
      // Set some default genres if TMDB fails
      setGenres([
        { id: 28, name: "Action" },
        { id: 35, name: "Comedy" },
        { id: 18, name: "Drama" },
        { id: 27, name: "Horror" },
      ]);
    }
  };

  const handleStartSession = async () => {
    if (!token || !friendId) {
      toast({
        title: "Error",
        description: "Session information missing",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      console.log("Creating friend session with preferences:", {
        friendId,
        genreId:
          selectedGenre && selectedGenre !== "any"
            ? parseInt(selectedGenre)
            : undefined,
        maxRuntime:
          selectedDuration && selectedDuration !== "any"
            ? parseInt(selectedDuration)
            : undefined,
      });

      const sessionResponse = await swipeApi.createSession(token, friendId);

      console.log("Session created:", sessionResponse);

      // Store session info with preferences
      localStorage.setItem("friendEmail", friendEmail);
      localStorage.setItem(
        "friendSession",
        JSON.stringify({
          sessionId: sessionResponse.sessionId,
          friendId: friendId,
          isFriendSession: true,
          genreId:
            selectedGenre && selectedGenre !== "any"
              ? parseInt(selectedGenre)
              : 28, // Default to Action
          maxRuntime:
            selectedDuration && selectedDuration !== "any"
              ? parseInt(selectedDuration)
              : undefined,
        })
      );

      // Clear pending session
      localStorage.removeItem("pendingFriendSession");

      navigate("/swipe");
    } catch (error) {
      console.error("Failed to create friend session:", error);
      toast({
        title: "Error",
        description:
          "Failed to start friend session. Check console for details.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return null; // Will redirect to login
  }

  if (!friendId) {
    return (
      <div className="min-h-screen bg-background p-4 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              No friend selected. Please go back to the friends page and start a
              session with a friend.
            </p>
            <Button
              onClick={() => navigate("/friends")}
              className="w-full mt-4"
            >
              Back to Friends
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  console.log("About to render FriendPreferencesPage UI");

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Button
            onClick={() => navigate("/friends")}
            variant="outline"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Friends
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-6 h-6" />
              Start Friend Session
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <p className="text-lg font-medium">Swiping with</p>
              <Badge variant="secondary" className="text-lg px-4 py-2 mt-2">
                {friendEmail}
              </Badge>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="genre-select" className="text-base font-medium">
                  Choose Genre (Optional)
                </Label>
                <Select value={selectedGenre} onValueChange={setSelectedGenre}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select a genre (default: Action)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Genre (Random)</SelectItem>
                    {genres.map((genre) => (
                      <SelectItem key={genre.id} value={genre.id.toString()}>
                        {genre.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label
                  htmlFor="duration-select"
                  className="text-base font-medium"
                >
                  Maximum Movie Length (Optional)
                </Label>
                <Select
                  value={selectedDuration}
                  onValueChange={setSelectedDuration}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select max duration (default: Any)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Length</SelectItem>
                    <SelectItem value="90">Under 1.5 hours</SelectItem>
                    <SelectItem value="120">Under 2 hours</SelectItem>
                    <SelectItem value="150">Under 2.5 hours</SelectItem>
                    <SelectItem value="180">Under 3 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="pt-4">
              <Button
                onClick={handleStartSession}
                disabled={loading}
                className="w-full"
                size="lg"
              >
                {loading ? (
                  "Starting Session..."
                ) : (
                  <>
                    <Play className="w-5 h-5 mr-2" />
                    Start Swiping with {friendEmail.split("@")[0]}!
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FriendPreferencesPage;
