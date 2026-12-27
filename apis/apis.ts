import { API_BASE_URL, ENDPOINT } from "@/lib";
import { storage } from "@/lib/storage/storage";
import { useAuthStore } from "@/src/store/useAuthStore";
import { ApiResponse } from "@/src/types";
import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

interface RefreshResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
}

interface QueueItem {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

const DEFAULT_TIMEOUT = 15000;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: DEFAULT_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

console.info("[api] baseURL", API_BASE_URL ?? "(vacío: revisa EXPO_PUBLIC_PRODUCTION_API_URL)");

api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await storage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  console.debug("[api] ->", config.method?.toUpperCase(), `${config.baseURL ?? ""}${config.url ?? ""}`, token ? "(con token)" : "(sin token)");
  return config;
});

let isRefreshing = false;
let failedQueue: QueueItem[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((item) => {
    if (token) {
      item.resolve(token);
    } else {
      item.reject(error);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response: AxiosResponse) => {
    console.debug("[api] <-", response.status, response.config.url, "code:", response.data?.code, "message:", response.data?.message);
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };
    const body = error.response?.data as { code?: string; message?: string } | undefined;
    console.error("[api] x", originalRequest?.method?.toUpperCase(), originalRequest?.url, {
      status: error.response?.status ?? "sin respuesta",
      axiosCode: error.code,
      code: body?.code,
      message: body?.message ?? error.message,
      hint: error.response
        ? undefined
        : "No hubo respuesta: red caída, URL base incorrecta, CORS (web) o servidor apagado",
    });

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await storage.getItem("refresh_token");
        const claims = useAuthStore.getState().claims;

        const { data } = await axios.post<ApiResponse<RefreshResponse>>(
          `${API_BASE_URL}${ENDPOINT.auth.refreshToken}`,
          {
            user_id: claims?.sub,
            refresh_token: refreshToken,
          },
        );

        const newToken = data?.data?.access_token;
        if (!newToken) return;
        await storage.setItem("access_token", newToken);

        if (data?.data?.refresh_token) {
          await storage.setItem("refresh_token", data.data.refresh_token);
        }

        if (data?.data?.expires_in) {
          await storage.setItem("expires_in", String(data.data.expires_in));
        }

        useAuthStore.getState().setClaims(newToken);

        processQueue(null, newToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError: unknown) {
        processQueue(refreshError, null);

        await storage.removeItem("access_token");
        await storage.removeItem("refresh_token");
        await storage.removeItem("expires_in");
        useAuthStore.getState().clearClaims();

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);


const handleRequest = async <T>(
  request: Promise<AxiosResponse<ApiResponse<T>>>,
): Promise<ApiResponse<T>> => {
  try {
    const response = await request;
    return {
      code: response.data.code,
      message: response.data.message || "Success",
      data: response.data.data,
    };
  } catch (error: any) {
    return {
      code: error.response?.status || 500,
      message:
        error.response?.data?.message || error.message || "An error occurred",
      data: null as T,
    };
  }
};

export const get = async <T>(url: string): Promise<ApiResponse<T>> =>
  handleRequest<T>(api.get<ApiResponse<T>>(url));

export const post = async <TResponse, TBody = unknown>(
  url: string,
  data: TBody,
): Promise<ApiResponse<TResponse>> =>
  handleRequest<TResponse>(api.post<ApiResponse<TResponse>>(url, data));

export const put = async <TResponse, TBody = unknown>(
  url: string,
  data: TBody,
): Promise<ApiResponse<TResponse>> =>
  handleRequest<TResponse>(api.put<ApiResponse<TResponse>>(url, data));

export const patch = async <TResponse, TBody = unknown>(
  url: string,
  data: TBody,
): Promise<ApiResponse<TResponse>> =>
  handleRequest<TResponse>(api.patch<ApiResponse<TResponse>>(url, data));

export const remove = async <T>(url: string): Promise<ApiResponse<T>> =>
  handleRequest<T>(api.delete<ApiResponse<T>>(url));
