const API_BASE_URL = "http://localhost:5008/api";

interface LoginCredentials {
  email: string;
  password: string;
}

interface AuthResponse {
  token: string;
  userId: string;
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    if (!response.ok) throw new Error("Login failed");
    return response.json();
  },

  register: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    if (!response.ok) throw new Error("Registration failed");
    return response.json();
  },
};

export const movieApi = {
  discover: async (genreId: number, maxRuntime?: number, token?: string) => {
    const params = new URLSearchParams({
      genre: genreId.toString(),
      ...(maxRuntime && { maxRuntime: maxRuntime.toString() }),
    });

    const response = await fetch(`${API_BASE_URL}/movies/discover?${params}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) throw new Error("Failed to fetch movies");
    return response.json();
  },
};

export const friendsApi = {
  getFriends: async (token: string) => {
    const response = await fetch(`${API_BASE_URL}/friends`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Failed to get friends");
    return response.json();
  },

  sendFriendRequest: async (friendEmail: string, token: string) => {
    const response = await fetch(
      `${API_BASE_URL}/friends/request/${friendEmail}`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!response.ok) {
      throw new Error("Failed to send friend request");
    }
    return response.json();
  },

  getPendingRequests: async (token: string) => {
    const response = await fetch(`${API_BASE_URL}/friends/requests`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Failed to get pending requests");
    return response.json();
  },

  acceptFriendRequest: async (friendshipId: string, token: string) => {
    const response = await fetch(
      `${API_BASE_URL}/friends/accept/${friendshipId}`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!response.ok) throw new Error("Failed to accept friend request");
    return response.json();
  },

  declineFriendRequest: async (friendshipId: string, token: string) => {
    const response = await fetch(
      `${API_BASE_URL}/friends/decline/${friendshipId}`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!response.ok) throw new Error("Failed to decline friend request");
    return response.json();
  },

  removeFriend: async (friendshipId: string, token: string) => {
    const response = await fetch(`${API_BASE_URL}/friends/${friendshipId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Failed to remove friend");
    return response.json();
  },
};

export const swipeApi = {
  createSession: async (token: string, friendId?: string) => {
    const body = friendId
      ? { isFriendSession: true, FriendId: friendId }
      : { isFriendSession: false };

    const response = await fetch(`${API_BASE_URL}/swipe/session`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error("Create session failed:", response.status, text); // 👈 log backend response
      throw new Error("Failed to create session");
    }
    return response.json();
  },

  saveSwipe: async (
    swipeData: {
      userId: string;
      movieId: number;
      isLiked: boolean;
      sessionId: string;
    },
    token: string
  ) => {
    const response = await fetch(`${API_BASE_URL}/swipe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(swipeData),
    });
    if (!response.ok) throw new Error("Failed to save swipe");
    return response.json();
  },
};
