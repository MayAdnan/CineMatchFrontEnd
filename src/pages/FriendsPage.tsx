import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "../components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { friendsApi, swipeApi } from "@/services/api";
import { Users, UserPlus, Check, X, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Friend {
  friendId: string;
  friendEmail: string;
  friendshipId: string;
  since: string;
}

interface PendingRequest {
  friendshipId: string;
  requesterEmail: string;
  requestedAt: string;
}

const FriendsPage = () => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [friendEmail, setFriendEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const loadFriends = useCallback(
    async (authToken: string) => {
      try {
        const friendsData = await friendsApi.getFriends(authToken);
        setFriends(friendsData);
      } catch (error) {
        console.error("Failed to load friends:", error);
        toast({
          title: "Error",
          description: "Failed to load friends list",
          variant: "destructive",
        });
      }
    },
    [toast]
  );

  const loadPendingRequests = useCallback(
    async (authToken: string) => {
      try {
        const requests = await friendsApi.getPendingRequests(authToken);
        console.log("Loaded pending requests:", requests);
        setPendingRequests(requests);
      } catch (error) {
        console.error("Failed to load pending requests:", error);
        toast({
          title: "Error",
          description: "Failed to load pending friend requests",
          variant: "destructive",
        });
      }
    },
    [toast]
  );

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    console.log(
      "FriendsPage useEffect - savedToken:",
      savedToken ? "present" : "missing"
    );
    if (!savedToken) {
      console.log("No token found, redirecting to login");
      navigate("/");
      return;
    }
    setToken(savedToken);
    console.log("Loading friends and pending requests with token");
    loadFriends(savedToken);
    loadPendingRequests(savedToken);
  }, [navigate, loadFriends, loadPendingRequests]);

  const handleSendFriendRequest = async () => {
    if (!friendEmail.trim() || !token) return;

    setLoading(true);
    try {
      const response = await friendsApi.sendFriendRequest(
        friendEmail.trim(),
        token
      );
      toast({
        title: "Success",
        description: "Friend request sent successfully!",
      });
      setFriendEmail("");
      // Refresh pending requests to show the new request if sent to current user
      loadPendingRequests(token);
    } catch (error) {
      console.error("Failed to send friend request:", error);

      // Try to get more specific error message from response
      let errorMessage =
        "Failed to send friend request. Make sure the email is correct.";
      if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as {
          response?: { data?: { message?: string } };
        };
        if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message;
        }
      } else if (error instanceof Error && error.message) {
        errorMessage = error.message;
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRequest = async (friendshipId: string) => {
    if (!token) return;

    try {
      await friendsApi.acceptFriendRequest(friendshipId, token);
      toast({
        title: "Success",
        description: "Friend request accepted!",
      });
      loadFriends(token);
      loadPendingRequests(token);
    } catch (error) {
      console.error("Failed to accept friend request:", error);
      toast({
        title: "Error",
        description: "Failed to accept friend request",
        variant: "destructive",
      });
    }
  };

  const handleDeclineRequest = async (friendshipId: string) => {
    if (!token) return;

    try {
      await friendsApi.declineFriendRequest(friendshipId, token);
      toast({
        title: "Request declined",
        description: "Friend request declined",
      });
      loadPendingRequests(token);
    } catch (error) {
      console.error("Failed to decline friend request:", error);
      toast({
        title: "Error",
        description: "Failed to decline friend request",
        variant: "destructive",
      });
    }
  };

  const handleRemoveFriend = async (friendshipId: string) => {
    if (!token) return;

    try {
      await friendsApi.removeFriend(friendshipId, token);
      toast({
        title: "Friend removed",
        description: "Friend removed successfully",
      });
      loadFriends(token);
    } catch (error) {
      console.error("Failed to remove friend:", error);
      toast({
        title: "Error",
        description: "Failed to remove friend",
        variant: "destructive",
      });
    }
  };

  const handleStartFriendSession = async (friend: Friend) => {
    if (!token) {
      console.error("No token, cannot start friend session");
      toast({
        title: "Error",
        description: "You are not logged in",
        variant: "destructive",
      });
      return;
    }

    console.log(
      "Starting friend session with:",
      friend.friendId,
      friend.friendEmail
    );

    // Store friend info in localStorage for the preferences page
    localStorage.setItem(
      "pendingFriendSession",
      JSON.stringify({
        friendId: friend.friendId,
        friendEmail: friend.friendEmail,
      })
    );

    console.log(
      "Stored pendingFriendSession:",
      localStorage.getItem("pendingFriendSession")
    );

    // Navigate to preferences page for friend session setup
    navigate("/friend-preferences");
  };

  if (!token) {
    return null; // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Users className="w-8 h-8" />
            Friends
          </h1>
          <Button onClick={() => navigate("/preferences")} variant="outline">
            Back to Preferences
          </Button>
        </div>

        {/* Add Friend Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              Add Friend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="Enter friend's email address"
                value={friendEmail}
                onChange={(e) => setFriendEmail(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && handleSendFriendRequest()
                }
              />
              <Button
                onClick={handleSendFriendRequest}
                disabled={loading || !friendEmail.trim()}
              >
                {loading ? "Sending..." : "Send Request"}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Send a friend request by entering their email address
            </p>
          </CardContent>
        </Card>

        {/* Pending Requests Section */}
        {pendingRequests.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Pending Friend Requests
                <Badge variant="secondary">{pendingRequests.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingRequests.map((request, index) => (
                  <div
                    key={request.friendshipId || index}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{request.requesterEmail}</p>
                      <p className="text-sm text-muted-foreground">
                        Requested{" "}
                        {new Date(request.requestedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          console.log("Full request object:", request);
                          console.log("friendshipId:", request.friendshipId);
                          handleAcceptRequest(request.friendshipId);
                        }}
                      >
                        <Check className="w-4 h-4 mr-1" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleDeclineRequest(request.friendshipId)
                        }
                      >
                        <X className="w-4 h-4 mr-1" />
                        Decline
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Friends List Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Your Friends
              <Badge variant="secondary">{friends.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {friends.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No friends yet. Send some friend requests to get started!
              </p>
            ) : (
              <div className="space-y-3">
                {friends.map((friend) => (
                  <div
                    key={friend.friendshipId}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{friend.friendEmail}</p>
                      <p className="text-sm text-muted-foreground">
                        Friends since{" "}
                        {new Date(friend.since).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleStartFriendSession(friend)}
                      >
                        Start Session
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRemoveFriend(friend.friendshipId)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FriendsPage;
