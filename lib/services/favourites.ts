import { apiClient } from "@/lib/api/client";
import type { FavouriteResponse, IsFavouritedResponse, PaginatedResponse } from "@/types";

export async function addFavourite(venueId: string): Promise<FavouriteResponse> {
  const res = await apiClient.post<FavouriteResponse>("/api/v1/favourites", {
    venue_id: venueId,
  });
  return res.data;
}

export async function removeFavourite(venueId: string): Promise<void> {
  await apiClient.delete(`/api/v1/favourites/${venueId}`);
}

export async function checkFavourite(venueId: string): Promise<IsFavouritedResponse> {
  const res = await apiClient.get<IsFavouritedResponse>(
    `/api/v1/favourites/${venueId}/check`
  );
  return res.data;
}

export async function listFavourites(
  page = 1,
  pageSize = 20
): Promise<PaginatedResponse<FavouriteResponse>> {
  const res = await apiClient.get<PaginatedResponse<FavouriteResponse>>(
    "/api/v1/favourites",
    { params: { page, page_size: pageSize } }
  );
  return res.data;
}
