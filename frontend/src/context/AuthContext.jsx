import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

// Restore saved authentication synchronously when the app starts.
const getInitialAuth = () => {
  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");

  if (!token || !storedUser) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return { user: null, token: null };
  }

  try {
    const user = JSON.parse(storedUser);

    if (!user || typeof user !== "object") {
      throw new Error("Saved user data is invalid");
    }

    return { user, token };
  } catch (error) {
    console.error("Could not restore saved user:", error.message);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return { user: null, token: null };
  }
};

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getInitialAuth);
  const loading = false;

  // Save the token and public user details returned by the API.
  const login = (data) => {
    if (!data || !data.token || !data.user) {
      throw new Error("A token and user are required to log in");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setAuth({ user: data.user, token: data.token });
  };

  // Clear saved authentication details.
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAuth({ user: null, token: null });
  };

  return (
    <AuthContext.Provider
      value={{ user: auth.user, token: auth.token, login, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
