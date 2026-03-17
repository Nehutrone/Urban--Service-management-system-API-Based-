import React, { createContext, useContext, useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      setToken(savedToken);
      // Backend ka /me endpoint se current user fetch karo
      axiosClient
        .get("/me", {
          headers: { Authorization: `Bearer ${savedToken}` },
        })
        .then((res) => {
          setUser(res.data);
          localStorage.setItem("user", JSON.stringify(res.data));
        })
        .catch(() => {
          setUser(null);
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        });
    }
  }, []);

  const login = async (userData, jwtToken) => {
    setToken(jwtToken);
    if (jwtToken) {
      localStorage.setItem("token", jwtToken);
    }

    // Login ke turant baad backend se /me se fresh user fetch karo
    try {
      const res = await axiosClient.get("/me", {
        headers: { Authorization: `Bearer ${jwtToken}` },
      });
      setUser(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
    } catch {
      // fallback: kam se kam email/role jo mila tha use set kar do
      setUser(userData || null);
      if (userData) {
        localStorage.setItem("user", JSON.stringify(userData));
      }
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
