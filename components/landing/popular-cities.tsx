import Image from "next/image";
import Link from "next/link";
import { mockCities } from "@/lib/mockup/data";

export function PopularCities() {
  const [featured, ...rest] = mockCities;

  return (
    <section className="py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-2">
            Explore by city
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Popular Destinations
          </h2>
        </div>

        {/* Grid: 1 large + 4 small */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
          {/* Featured city — spans 2 rows on desktop */}
          <Link
            href={`/venues?city=${featured.name}`}
            className="col-span-2 lg:col-span-1 lg:row-span-2 relative group overflow-hidden rounded-2xl"
          >
            <div className="relative h-52 lg:h-full min-h-52 lg:min-h-[480px]">
              <Image
                src={featured.image_url}
                alt={featured.name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4">
                <p className="text-white font-bold text-xl">{featured.name}</p>
                <p className="text-white/75 text-sm">
                  {featured.venue_count} venues · {featured.country}
                </p>
              </div>
            </div>
          </Link>

          {/* Remaining cities */}
          {rest.map((city) => (
            <Link
              key={city.name}
              href={`/venues?city=${city.name}`}
              className="relative group overflow-hidden rounded-2xl"
            >
              <div className="relative h-[140px] sm:h-[155px]">
                <Image
                  src={city.image_url}
                  alt={city.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 22vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <p className="text-white font-semibold text-sm">{city.name}</p>
                  <p className="text-white/70 text-xs">{city.venue_count} venues</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
