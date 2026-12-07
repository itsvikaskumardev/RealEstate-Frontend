import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import API_URL from "../config";
import {
  getApiErrorMessage,
  isApiSuccess,
  unwrapApiData,
} from "../utils/apiResponse";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    localStorage.getItem("token") || sessionStorage.getItem("token") || null,
  );

  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      const storedUser =
        localStorage.getItem("user") || sessionStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    }
    setLoading(false);

    const interceptor = axios.interceptors.response.use(
      (response) => response,

      (error) => {
        if (error.response && error.response.status === 403) {
          const errorMessage = getApiErrorMessage(error, "").toLowerCase();
          if (errorMessage.includes("blocked")) {
            logout();
          }
        }

        return Promise.reject(error);
      },
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, {
        email,
        password,
      });
      const payload = unwrapApiData(res, {});
      const { token, user } = payload;

      setToken(token);
      setUser(user);

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: getApiErrorMessage(err, "Login failed"),
      };
    }
  };

  const register = async (userData) => {
    try {
      const res = await axios.post(`${API_URL}/api/auth/register`, userData);
      const payload = unwrapApiData(res, {});

      return {
        success: true,

        message: payload.message,
      };
    } catch (err) {
      return {
        success: false,

        message: getApiErrorMessage(err, "Registration failed"),
      };
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${API_URL}/api/auth/logout`);
    } catch (err) {
      console.error("Logout API failed", err);
    } finally {
      setToken(null);
      setUser(null);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      navigate("/login");
    }
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (isApiSuccess(res)) {
        const updatedUser = unwrapApiData(res);
        if (updatedUser) {
          setUser(updatedUser);
          const storage = localStorage.getItem("token")
            ? localStorage
            : sessionStorage;
          storage.setItem("user", JSON.stringify(updatedUser));
        }
      }
    } catch (err) {
      console.error("Failed to refresh user:", err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        loading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
