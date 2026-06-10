import { getCategories } from "@/lib/services/categories.server";
import { SearchBar } from "./search-bar";
import type { CategoryResponse } from "@/types";

const STATS = [
    { value: "800+", label: "Verified Venues" },
    { value: "12", label: "Countries" },
    { value: "50k+", label: "Events Hosted" },
];

const CATEGORY_CARDS = [
    {
        label: "Ballrooms & Halls",
        venues: "120+ venues",
        cities: "Lagos · Nairobi · Accra",
        gradient: "from-amber-100 to-orange-50",
        dot: "bg-amber-400",
    },
    {
        label: "Rooftop Venues",
        venues: "85+ venues",
        cities: "Abuja · Johannesburg",
        gradient: "from-sky-100 to-blue-50",
        dot: "bg-sky-400",
    },
    {
        label: "Conference Rooms",
        venues: "200+ venues",
        cities: "Nairobi · Cairo · Lagos",
        gradient: "from-violet-100 to-purple-50",
        dot: "bg-violet-400",
    },
    {
        label: "Garden Spaces",
        venues: "64+ venues",
        cities: "Cape Town · Kampala",
        gradient: "from-emerald-100 to-green-50",
        dot: "bg-emerald-400",
    },
];

export async function Hero() {
    let categories: CategoryResponse[] = [];
    try {
        categories = await getCategories();
    } catch {
        // Non-fatal — search works without space type options
    }

    return (
        <section className="bg-white pt-16 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">

                {/* Split layout */}
                <div className="grid lg:grid-cols-[1fr_460px] gap-10 lg:gap-16 items-center">

                    {/* Left: Text content */}
                    <div className="space-y-8">
                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 bg-[#31D843]/10 border border-[#31D843]/25 text-[#31D843] text-xs font-semibold px-4 py-1.5 rounded-full tracking-wide">
                            <span className="size-1.5 rounded-full bg-[#31D843] animate-pulse" />
                            Africa&apos;s #1 Venue Booking Platform
                        </div>

                        {/* Heading */}
                        <div className="space-y-5">
                            <h1 className="text-5xl sm:text-6xl lg:text-[3.5rem] xl:text-[4rem] font-bold text-zinc-900 leading-[1.06] tracking-tight">
                                Find the perfect{" "}
                                <span className="text-[#31D843]">space</span>
                                {" "}for<br />
                                your next event.
                            </h1>
                            <p className="text-zinc-500 text-lg leading-relaxed max-w-[480px]">
                                Book premium venues for weddings, conferences,
                                celebrations &amp; more — across Africa.
                            </p>
                        </div>

                        {/* Stats */}
                        <div className="flex items-stretch w-fit divide-x divide-zinc-200 border border-zinc-200 rounded-2xl overflow-hidden">
                            {STATS.map((s) => (
                                <div key={s.label} className="px-6 py-4">
                                    <p className="text-2xl font-bold text-zinc-900">{s.value}</p>
                                    <p className="text-sm text-zinc-400 mt-0.5 whitespace-nowrap">{s.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right: Category cards */}
                    <div className="hidden lg:grid grid-cols-2 gap-3">
                        {CATEGORY_CARDS.map((card) => (
                            <div
                                key={card.label}
                                className={`bg-gradient-to-br ${card.gradient} rounded-2xl p-5 flex flex-col gap-3 border border-white/60`}
                            >
                                <span className={`size-2.5 rounded-full ${card.dot} mt-0.5`} />
                                <div>
                                    <p className="font-semibold text-zinc-800 text-sm leading-snug">{card.label}</p>
                                    <p className="text-xs text-zinc-500 mt-1">{card.venues}</p>
                                </div>
                                <p className="text-[10px] text-zinc-400 leading-relaxed mt-auto">{card.cities}</p>
                            </div>
                        ))}

                        {/* Floating "just booked" card */}
                        <div className="col-span-2 bg-white border border-zinc-100 rounded-2xl px-5 py-4 flex items-center gap-4 shadow-sm">
                            <div className="size-9 rounded-xl bg-[#31D843]/10 flex items-center justify-center shrink-0">
                                <span className="size-2.5 rounded-full bg-[#31D843]" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-zinc-800 truncate">The Grand Pavilion · Accra</p>
                                <p className="text-xs text-zinc-400 mt-0.5">Just booked for a corporate event · 4 min ago</p>
                            </div>
                            <div className="text-xs font-semibold text-[#31D843] shrink-0 bg-[#31D843]/10 px-3 py-1.5 rounded-full">
                                Live
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search bar — full width below the split */}
                <div className="mt-10 lg:mt-12">
                    <SearchBar categories={categories} />
                </div>
            </div>

            <div className="h-px bg-zinc-100" />
        </section>
    );
}
