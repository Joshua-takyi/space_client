import serverApi from "@/lib/api/server";
import type { AmenityResponse, PaginatedResponse } from "@/types";

export async function getAmenities(): Promise<AmenityResponse[]> {
    const res = await serverApi.get<PaginatedResponse<AmenityResponse>>("/api/v1/amenities");
    return res.data;
}
