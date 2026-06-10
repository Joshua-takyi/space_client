"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getVenueBySlug, getVenues, getMyVenues, createVenue, updateVenue, deleteVenue, adminListVenues, adminUpdateVenueStatus } from "@/lib/services/venues";
import type { UpdateVenueRequest, VenueFilterQuery, VenueStatus } from "@/types";

export function useVenueBySlug(slug: string) {
    return useQuery({
        queryKey: ["venues", "slug", slug],
        queryFn: () => getVenueBySlug(slug),
        enabled: !!slug,
    });
}

export function useListVenues(params?: VenueFilterQuery) {
    return useQuery({
        queryKey: ["venues", "list", params],
        queryFn: () => getVenues(params),
    });
}

export function useMyVenues(page = 1, pageSize = 20) {
    return useQuery({
        queryKey: ["venues", "my", page, pageSize],
        queryFn: () => getMyVenues(page, pageSize),
    });
}

export function useMyVenueByID(id: string) {
    return useQuery({
        queryKey: ["venues", "my", "detail", id],
        queryFn: async () => {
            const result = await getMyVenues(1, 100);
            const venue = result.data.find((v) => v.id === id);
            if (!venue) throw new Error("Venue not found");
            return venue;
        },
        enabled: !!id,
    });
}

export function useCreateVenue() {
    return useMutation({
        mutationKey: ["venues", "create"],
        mutationFn: (formData: FormData) => createVenue(formData),
    });
}

export function useUpdateVenue() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["venues", "update"],
        mutationFn: ({ id, data }: { id: string; data: UpdateVenueRequest }) => updateVenue(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["venues", "my"] });
        },
    });
}

export function useDeleteVenue() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => deleteVenue(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["venues", "my"] });
        },
    });
}

export function useAdminVenues(status = "", page = 1, pageSize = 20) {
    return useQuery({
        queryKey: ["admin", "venues", status, page, pageSize],
        queryFn: () => adminListVenues(status, page, pageSize),
    });
}

export function useAdminUpdateVenueStatus() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: VenueStatus }) =>
            adminUpdateVenueStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin", "venues"] });
        },
    });
}
