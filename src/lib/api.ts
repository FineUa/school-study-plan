import axios, { AxiosError } from "axios";
import {
  Merchant,
  MerchantCreate,
  MerchantUpdate,
  Scan,
  ScanCreate,
  Report,
  TokenResponse,
  Decision,
  DecisionCreate,
} from "./types";
import { getAccessToken, setTokens, clearTokens } from "./auth";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const apiClient = axios.create({
  baseURL: `${BASE_URL}/api/v1`,
  headers: { "Content-Type": "application/json" },
});

// ── Request interceptor: attach Bearer token ──────────────────────────────────
apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Response interceptor: 401 → clear tokens + redirect ──────────────────────
apiClient.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      clearTokens();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function login(email: string, password: string): Promise<void> {
  const { data } = await apiClient.post<TokenResponse>("/auth/login", {
    email,
    password,
  });
  setTokens(data.access_token, data.refresh_token);
}

export function logout(): void {
  clearTokens();
  window.location.href = "/login";
}

// ── Merchants ─────────────────────────────────────────────────────────────────

export async function listMerchants(): Promise<Merchant[]> {
  const { data } = await apiClient.get<Merchant[]>("/merchants/");
  return data;
}

export async function getMerchant(id: string): Promise<Merchant> {
  const { data } = await apiClient.get<Merchant>(`/merchants/${id}`);
  return data;
}

export async function createMerchant(body: MerchantCreate): Promise<Merchant> {
  const { data } = await apiClient.post<Merchant>("/merchants/", body);
  return data;
}

export async function updateMerchant(
  id: string,
  body: MerchantUpdate
): Promise<Merchant> {
  const { data } = await apiClient.patch<Merchant>(`/merchants/${id}`, body);
  return data;
}

export async function deleteMerchant(id: string): Promise<void> {
  await apiClient.delete(`/merchants/${id}`);
}

export async function listMerchantScans(merchantId: string): Promise<Scan[]> {
  const { data } = await apiClient.get<Scan[]>(`/merchants/${merchantId}/scans`);
  return data;
}

export async function createDecision(merchantId: string, body: DecisionCreate): Promise<Decision> {
  const { data } = await apiClient.post<Decision>(`/merchants/${merchantId}/decisions`, body);
  return data;
}

export async function listDecisions(merchantId: string): Promise<Decision[]> {
  const { data } = await apiClient.get<Decision[]>(`/merchants/${merchantId}/decisions`);
  return data;
}

// ── Scans ─────────────────────────────────────────────────────────────────────

export async function createScan(body: ScanCreate): Promise<Scan> {
  const { data } = await apiClient.post<Scan>("/scans/", body);
  return data;
}

export async function getScan(id: string): Promise<Scan> {
  const { data } = await apiClient.get<Scan>(`/scans/${id}`);
  return data;
}

// ── Reports ───────────────────────────────────────────────────────────────────

export async function getReport(id: string): Promise<Report> {
  const { data } = await apiClient.get<Report>(`/reports/${id}`);
  return data;
}
