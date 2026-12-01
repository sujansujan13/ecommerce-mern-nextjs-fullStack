// api/authApi.ts
import axios, { AxiosError } from "axios";

// ==================== Types ====================

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  role?: string;
}

export interface AuthResponse {
  success: boolean;
  accessToken: string;
  user: User;
  message?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
}

// ==================== Axios Instance ====================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  withCredentials: true, // ✅ Global setting for cookies
  headers: {
    "Content-Type": "application/json",
  },
});

// ==================== Request Interceptor ====================
// Adds token to every request

api.interceptors.request.use(
  (config) => {
    // Only run on client side
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("accessToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// ==================== Response Interceptor ====================
// Handles token refresh automatically

api.interceptors.response.use(
  (response) => response, // Success: just return
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    // If it's not a 401 or already retried, reject
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    // Mark as retried to prevent infinite loops
    originalRequest._retry = true;

    try {
      // Try to refresh the token
      const response = await axios.post(
        `${API_BASE_URL}/api/auth/refreshToken`,
        {},
        { withCredentials: true },
      );

      const data = response.data as AuthResponse;

      if (data.success && data.accessToken) {
        // Save new token
        localStorage.setItem("accessToken", data.accessToken);

        // Update the failed request's Authorization header
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;

        // Retry the original request
        return api(originalRequest);
      } else {
        throw new Error("Refresh failed");
      }
    } catch (refreshError) {
      // Refresh failed - logout user
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");

      // Redirect to login page
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }

      return Promise.reject(refreshError);
    }
  },
);

// ==================== API Functions ====================

/**
 * Register a new user
 */
export const registerUser = (data: RegisterData) => {
  return api.post<AuthResponse>("auth/register", data);
};

/**
 * Login user
 */
export const loginUser = (credentials: LoginCredentials) => {
  return api.post<AuthResponse>("auth/login", credentials);
};

/**
 * Logout user
 */
export const logoutUser = () => {
  return api.post<{ success: boolean }>("auth/logout", {});
};

/**
 * Get current user
 */
export const getMe = () => {
  return api.get<{ user: User }>("auth/me");
};

// Export the api instance for other uses
export default api;
