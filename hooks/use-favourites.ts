"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addFavourite, removeFavourite, checkFavourite, listFavourites } from "@/lib/services/favourites";
import { useAuthStore } from "@/store/auth-store";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function useIsFavourited(venueId: string) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["favourites", "check", venueId],
        queryFn: () => checkFavourite(venueId),
        enabled: !!user && UUID_REGEX.test(venueId),
        staleTime: 1000 * 60 * 5,
        retry: false,
    });
}

export function useAddFavourite() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (venueId: string) => addFavourite(venueId),
        onSuccess: (_, venueId) => {
            queryClient.setQueryData(["favourites", "check", venueId], {
                is_favourited: true,
            });
            queryClient.invalidateQueries({ queryKey: ["favourites", "list"] });
        },
    });
}

export function useRemoveFavourite() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (venueId: string) => removeFavourite(venueId),
        onSuccess: (_, venueId) => {
            queryClient.setQueryData(["favourites", "check", venueId], {
                is_favourited: false,
            });
            queryClient.invalidateQueries({ queryKey: ["favourites", "list"] });
        },
    });
}

export function useListFavourites(page = 1, pageSize = 20) {
    const user = useAuthStore((s) => s.user);
    return useQuery({
        queryKey: ["favourites", "list", page, pageSize],
        queryFn: () => listFavourites(page, pageSize),
        enabled: !!user,
    });
}
