import axios from "axios";
import { useAuthStore } from "../store/authStore";
import { API_BASE_URL } from "../config/apiConfig";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// 🔵 refresh state control
let isRefreshing = false;

type QueueItem = {
  resolve: (token: string) => void;
  reject: (error: any) => void;
};

let failedQueue: QueueItem[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((item) => {
    if (error) item.reject(error);
    else item.resolve(token!);
  });

  failedQueue = [];
};

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    if (error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    original._retry = true;

    const { refreshToken, logout, login, user } =
      useAuthStore.getState();

    if (!refreshToken) {
      logout();
      return Promise.reject(error);
    }

    // 🔴 queue system
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      });
    }

    isRefreshing = true;

    try {
      const res = await axios.post(`${API_BASE_URL}/auth/refresh`, {
        refreshToken,
      });

      const newToken = res.data.accessToken;

      login(user!, newToken, refreshToken);

      processQueue(null, newToken);

      original.headers.Authorization = `Bearer ${newToken}`;

      return api(original);
    } catch (err) {
      processQueue(err, null);

      // 🔴 güvenli logout
      setTimeout(() => {
        logout();
      }, 0);

      return Promise.reject(err);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;