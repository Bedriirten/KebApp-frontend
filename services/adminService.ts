import api from "./api";

export type UserRole = "ADMIN" | "RESTAURANT_OWNER" | "CUSTOMER";

export type AdminCreateUserRequest = {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
};

export type UserStatusUpdateRequest = {
  active: boolean;
};

export type UserResponse = {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  active: boolean;
  emailVerified: boolean;
};

// 👤 GET USERS
export async function getAllUsers(): Promise<UserResponse[]> {
  const response = await api.get<UserResponse[]>("/admin/users");
  return response.data;
}

// ➕ CREATE USER
export async function createUser(
  payload: AdminCreateUserRequest
): Promise<UserResponse> {
  const response = await api.post<UserResponse>("/admin/users", payload);
  return response.data;
}

// 🔁 UPDATE STATUS (FIX: isim değişti)
export async function updateUserStatus(
  id: string,
  payload: UserStatusUpdateRequest
): Promise<UserResponse> {
  const response = await api.put<UserResponse>(
    `/admin/users/${id}/status`,
    payload
  );
  return response.data;
}

// 🗑️ DELETE USER
export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/admin/users/${id}`);
}