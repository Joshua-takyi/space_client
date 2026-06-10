import type { DateTimeString, UserRole } from "./shared.types";

export interface UserResponse {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  role: UserRole;
  is_verified: boolean;
  is_active: boolean;
  created_at: DateTimeString;
}

export interface UpdateProfileRequest {
  full_name?: string;
  phone?: string;
}

export interface UpdateUserRoleRequest {
  role: UserRole;
}

export interface UpdateUserActiveRequest {
  is_active: boolean;
}
