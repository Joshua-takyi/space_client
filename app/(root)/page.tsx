import { Suspense } from "react";
import { Hero } from "@/components/landing/hero";
import { Categories } from "@/components/landing/categories";
import { FeaturedVenues, FeaturedVenuesSkeleton } from "@/components/landing/featured-venues";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Testimonials } from "@/components/landing/testimonials";
import { PopularCities } from "@/components/landing/popular-cities";
import { HostCTA } from "@/components/landing/host-cta";

export default function HomePage() {
    return (
        <>
            <main>
                <Hero />
                <Categories />
                <Suspense fallback={<FeaturedVenuesSkeleton />}>
                    <FeaturedVenues />
                </Suspense>
                <HowItWorks />
                <Testimonials />
                <PopularCities />
                <HostCTA />
            </main>
        </>
    );
}
