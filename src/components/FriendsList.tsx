import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { useToast } from "@/hooks/use-toast";
import { Search, UserPlus, UserMinus, Users } from "lucide-react";

interface User {
  id: string;
  username: string;
}

interface FriendsListProps {
  token: string;
  userId: string;
  onFriendsUpdate?: (friends: User[]) => void;
}

export const FriendsList = ({
  token,
  userId,
  onFriendsUpdate,
}: FriendsListProps) => {
  const [friends, setFriends] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadFriends();
  }, [token, userId]);

  const loadFriends = async () => {
    try {
      // In mock mode, use localStorage to simulate friends
      const savedFriends = localStorage.getItem(`friends_${userId}`);
      if (savedFriends) {
        const friendsData = JSON.parse(savedFriends);
        setFriends(friendsData);
        onFriendsUpdate?.(friendsData);
      }
    } catch (error) {
      console.error("Failed to load friends:", error);
    }
  };

  const searchUsers = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      // In mock mode, simulate user search
      const mockUsers: User[] = [
        { id: "1", username: "may" },
        { id: "2", username: "tomas" },
        { id: "3", username: "anna" },
        { id: "4", username: "erik" },
        { id: "5", username: "sara" },
      ];

      const filtered = mockUsers.filter(
        (user) =>
          user.username.toLowerCase().includes(query.toLowerCase()) &&
          user.id !== userId &&
          !friends.some((friend) => friend.id === user.id)
      );

      setSearchResults(filtered);
    } catch (error) {
      console.error("Failed to search users:", error);
      toast({
        title: "Search failed",
        description: "Unable to search for users",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const addFriend = async (user: User) => {
    try {
      const updatedFriends = [...friends, user];
      setFriends(updatedFriends);
      localStorage.setItem(`friends_${userId}`, JSON.stringify(updatedFriends));
      setSearchResults((prev) => prev.filter((u) => u.id !== user.id));
      onFriendsUpdate?.(updatedFriends);

      toast({
        title: "Friend added",
        description: `Added ${user.username} to your friends list`,
      });
    } catch (error) {
      console.error("Failed to add friend:", error);
      toast({
        title: "Failed to add friend",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const removeFriend = async (friendId: string) => {
    try {
      const friend = friends.find((f) => f.id === friendId);
      const updatedFriends = friends.filter((f) => f.id !== friendId);
      setFriends(updatedFriends);
      localStorage.setItem(`friends_${userId}`, JSON.stringify(updatedFriends));
      onFriendsUpdate?.(updatedFriends);

      toast({
        title: "Friend removed",
        description: friend
          ? `Removed ${friend.username} from your friends list`
          : "Friend removed",
      });
    } catch (error) {
      console.error("Failed to remove friend:", error);
      toast({
        title: "Failed to remove friend",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    searchUsers(query);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-semibold">Friends ({friends.length})</h2>
        </div>
        <Button
          onClick={() => setShowSearch(!showSearch)}
          variant="outline"
          size="sm"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Add Friend
        </Button>
      </div>

      {showSearch && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="search">Search Users</Label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Enter username..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {isSearching && (
            <p className="text-sm text-muted-foreground">Searching...</p>
          )}

          {searchResults.length > 0 && (
            <div className="space-y-2">
              <Label>Search Results</Label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {searchResults.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 border rounded-lg bg-card"
                  >
                    <span className="font-medium">{user.username}</span>
                    <Button
                      onClick={() => addFriend(user)}
                      size="sm"
                      variant="outline"
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {searchQuery && !isSearching && searchResults.length === 0 && (
            <p className="text-sm text-muted-foreground">No users found</p>
          )}
        </div>
      )}

      {friends.length > 0 ? (
        <div className="space-y-2">
          <Label>Your Friends</Label>
          <div className="space-y-2">
            {friends.map((friend) => (
              <div
                key={friend.id}
                className="flex items-center justify-between p-3 border rounded-lg bg-card"
              >
                <span className="font-medium">{friend.username}</span>
                <Button
                  onClick={() => removeFriend(friend.id)}
                  size="sm"
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                >
                  <UserMinus className="w-4 h-4 mr-2" />
                  Remove
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No friends yet</p>
          <p className="text-sm">Add friends to start matching on movies!</p>
        </div>
      )}
    </div>
  );
};
