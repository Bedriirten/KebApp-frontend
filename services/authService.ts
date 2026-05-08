import api from "./api";

export type RegisterRequest = {
  fullName: string;
  email: string;
  password: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type RefreshRequest = {
  refreshToken: string;
};

export type CreateRestaurantRequest = {
  name: string;
  description: string;
  address: string;
  minimumOrderAmount: number;
  deliveryAvailable: boolean;
  openingHours: string;
};

export type RegisterOwnerRequest = {
  user: RegisterRequest;
  restaurant: CreateRestaurantRequest;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
};

export async function registerRequest(
  fullName: string,
  email: string,
  password: string,
): Promise<string> {
  return registerCustomer({ fullName, email, password });
}

export async function loginRequest(
  email: string,
  password: string,
): Promise<AuthResponse> {
  return login({ email, password });
}

export async function registerCustomer(
  payload: RegisterRequest,
): Promise<string> {
  const response = await api.post<string>("/auth/register", payload);
  return response.data;
}

export async function login(payload: LoginRequest): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>("/auth/login", payload);
  return response.data;
}

export async function refreshToken(
  payload: RefreshRequest,
): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>("/auth/refresh", payload);
  return response.data;
}

export async function verifyEmail(token: string): Promise<string> {
  const response = await api.get<string>("/auth/verify", {
    params: { token },
  });
  return response.data;
}

export async function logout(payload: RefreshRequest): Promise<void> {
  await api.post("/auth/logout", payload);
}

export async function registerOwner(
  payload: RegisterOwnerRequest,
): Promise<string> {
  const response = await api.post<string>("/auth/register-owner", payload);
  return response.data;
}

export async function registerAdmin(
  payload: RegisterRequest,
): Promise<string> {
  const response = await api.post<string>("/auth/register-admin", payload);
  return response.data;
}
