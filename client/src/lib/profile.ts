import { AuthUser } from "shared/schema";

export interface ResetPasswordPayload {
  currentPassword: string;
  newPassword: string;
}
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;

export const fetchMyProfile = async (token: string): Promise<AuthUser> => {
  const response = await fetch(`${API_BASE_URL}/profiles/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) throw new Error("Failed to fetch profile");
  const json = await response.json();
  const u = json.data;
  const mapped: AuthUser = {
    id: u.id,
    username: u.username,
    fullName: u.full_name,
    email: u.email,
    role: u.role,
    studentId: u.student_id,
    program: u.program,
    profileImage: u.image ?? null,
    isActive: u.is_active,
    createdAt: u.created_at,
  };
  return mapped;
};

export const resetPassword = async (
  token: string,
  payload: ResetPasswordPayload
): Promise<void> => {
  const response = await fetch(
    `${API_BASE_URL}/users/reset-password`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        current_password: payload.currentPassword,
        new_password: payload.newPassword,
      }),
    }
  );
  if (!response.ok) {
    const err = await response.text();
    throw new Error(err || "Failed to reset password");
  }
};

export const uploadProfileImage = async (token: string, file: File): Promise<string> => {
  const form = new FormData();
  form.append('file', file);
  const response = await fetch(`${API_BASE_URL}/uploads`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Failed to upload image');
  }
  const json = await response.json();
  // Backend returns { error: 0, message: "", data: { url: "uploads/..." } }
  return json?.data?.url;
};

export interface UpdateProfilePayload {
  full_name?: string;
  email?: string;
  profile_image?: string | null;
}

export const updateMyProfile = async (token: string, payload: UpdateProfilePayload): Promise<AuthUser> => {
  const response = await fetch(`${API_BASE_URL}/profiles/me`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Failed to update profile");
  }
  const json = await response.json();
  const u = json.data;
  return {
    id: u.id,
    username: u.username,
    fullName: u.full_name,
    email: u.email,
    role: u.role,
    studentId: u.student_id,
    program: u.program,
    profileImage: u.profile_image ?? null,
    isActive: u.is_active,
    createdAt: u.created_at,
  };
};

export const updateUserImage = async (
  token: string,
  userId: string,
  imageUrl: string
): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ image: imageUrl }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Failed to update user image");
  }
};