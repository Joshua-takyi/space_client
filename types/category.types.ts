import type { DateTimeString } from "./shared.types";

export interface CategoryResponse {
  id: string;
  name: string;
  label: string;
  is_active: boolean;
  created_at: DateTimeString;
  updated_at: DateTimeString;
}

export interface CreateCategoryRequest {
  name: string;
  label: string;
}

export interface UpdateCategoryRequest {
  name?: string;
  label?: string;
  is_active?: boolean;
}
