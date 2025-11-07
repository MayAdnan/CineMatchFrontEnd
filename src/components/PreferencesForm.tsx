import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { tmdbService } from "@/services/tmdb";
import { UserPreferences } from "@/types/movie";
import { Clock, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

interface PreferencesFormProps {
  onSubmit: (preferences: UserPreferences) => void;
}

const runtimeFilters = [
  { label: "Short (< 90 min)", value: "short", maxMinutes: 90 },
  {
    label: "Medium (90-120 min)",
    value: "medium",
    minMinutes: 90,
    maxMinutes: 120,
  },
  { label: "Long (> 120 min)", value: "long", minMinutes: 120 },
  { label: "Any Length", value: "any" },
];

export const PreferencesForm = ({ onSubmit }: PreferencesFormProps) => {
  const navigate = useNavigate();
  const [genreId, setGenreId] = useState<string>("");
  const [runtimeFilter, setRuntimeFilter] = useState<string>("any");
  const [genres, setGenres] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const loadGenres = async () => {
      try {
        const tmdbGenres = await tmdbService.getGenres();
        setGenres(tmdbGenres);
      } catch (error) {
        console.error("Failed to load genres from TMDB:", error);
        // Fallback to empty array if TMDB fails
        setGenres([]);
      }
    };
    loadGenres();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (genreId) {
      setLoading(true);
      try {
        onSubmit({
          genreId: parseInt(genreId),
          runtimeFilter,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load preferences",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md animate-scale-in">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">Set Your Preferences</CardTitle>
          <CardDescription>
            Choose your favorite genre and preferred movie length
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="genre">Movie Genre</Label>
              <Select value={genreId} onValueChange={setGenreId} required>
                <SelectTrigger id="genre">
                  <SelectValue placeholder="Select a genre" />
                </SelectTrigger>
                <SelectContent>
                  {genres.map((genre) => (
                    <SelectItem key={genre.id} value={genre.id.toString()}>
                      {genre.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="runtime">
                <Clock className="inline w-4 h-4 mr-2" />
                Movie Length
              </Label>
              <Select value={runtimeFilter} onValueChange={setRuntimeFilter}>
                <SelectTrigger id="runtime">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {runtimeFilters.map((filter) => (
                    <SelectItem key={filter.value} value={filter.value}>
                      {filter.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button
                type="submit"
                className="flex-1"
                disabled={!genreId || loading}
              >
                {loading ? "Loading..." : "Start Swiping"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/friends")}
                className="flex-1"
              >
                <Users className="w-4 h-4 mr-2" />
                Friends
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
