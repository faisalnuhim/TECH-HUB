import { useState, type FC, type PropsWithChildren } from "react";
import { AuthContext } from "./AutchContext";
import { BASE_URL } from "../../constants/baseUrl";

const USERNAME_KEY = "username";
const TOKEN_KEY = "token";
const ADMIN_KEY = "isAdmin";

const AuthProvider: FC<PropsWithChildren> = ({ children }) => {
  const [username, setUsername] = useState<string | null>(
    localStorage.getItem(USERNAME_KEY),
  );
  const [token, setToken] = useState<string | null>(
    localStorage.getItem(TOKEN_KEY),
  );
  const [isAdmin, setIsAdmin] = useState(
    localStorage.getItem(ADMIN_KEY) === "true",
  );
  const [myOrders, setMyOrders] = useState([]);

  const isAuthenticated = !!token;

  // إذا ما وصلت isAdmin نعتبره زبون عادي
  const login = (username: string, token: string, isAdmin = false) => {
    setUsername(username);
    setToken(token);
    localStorage.setItem(USERNAME_KEY, username);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(ADMIN_KEY, String(isAdmin));
    setIsAdmin(isAdmin);
  };

  const logout = () => {
    localStorage.removeItem(USERNAME_KEY);
    localStorage.removeItem(TOKEN_KEY);
    setUsername(null);
    setToken(null);
    localStorage.removeItem(ADMIN_KEY);
    setIsAdmin(false);
  };

  const getMyOrders = async () => {
    const response = await fetch(`${BASE_URL}/user/my-orders`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) return;

    const data = await response.json();

    setMyOrders(data);
  };

  return (
    <AuthContext.Provider
      value={{
        username,
        token,
        isAuthenticated,
        isAdmin,
        myOrders,
        login,
        logout,
        getMyOrders,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
