import { Suspense } from "react";
import { Navbar } from "@/components/landing/navbar";
import { VenuesPageClient } from "@/components/venues/venues-page-client";

export const metadata = {
    title: "Browse Venues — SpaceBook",
    description: "Find and book the perfect venue for your next event.",
};

export default function VenuesPage() {
    return (
        <>
            {/* <Navbar forceSolid /> */}
            <Suspense>
                <VenuesPageClient />
            </Suspense>
        </>
    );
}
