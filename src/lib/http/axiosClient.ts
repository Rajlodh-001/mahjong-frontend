import axios, { type AxiosError } from 'axios';

export interface ApiError {
  statusCode: number;
  message: string;
  requestId?: string;
}

export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1',
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{
      message?: string | string[];
      requestId?: string;
      statusCode?: number;
    }>;
    const statusCode = axiosErr.response?.status ?? 0;
    const rawMessage = axiosErr.response?.data?.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : rawMessage || axiosErr.message || 'An unexpected error occurred';

    return {
      statusCode,
      message,
      requestId: axiosErr.response?.data?.requestId,
    };
  }

  return {
    statusCode: 0,
    message: error instanceof Error ? error.message : 'Unexpected error',
  };
}
