import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const PERKS = [
  "Set your own availability and pricing",
  "Get paid securely — no hidden fees",
  "Dashboard with real-time bookings & analytics",
  "Free listing with instant verification",
];

export function HostCTA() {
  return (
    <section id="host" className="py-16 lg:py-24 bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Text side */}
          <div className="flex flex-col gap-6">
            <div>
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-3">
                For venue owners
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                Turn your space into
                <br />
                a revenue stream
              </h2>
            </div>
            <p className="text-muted-foreground text-base leading-relaxed max-w-md">
              Join thousands of hosts across Africa who earn by sharing their
              spaces on SpaceBook. It&apos;s free to list, and you stay in full
              control.
            </p>

            <ul className="space-y-3">
              {PERKS.map((perk) => (
                <li key={perk} className="flex items-center gap-3 text-sm">
                  <span className="size-5 rounded-full bg-primary flex items-center justify-center shrink-0">
                    <svg
                      viewBox="0 0 12 12"
                      className="size-3 text-primary-foreground"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path d="M2 6l3 3 5-5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  {perk}
                </li>
              ))}
            </ul>

            <div className="flex gap-3 pt-2">
              <Button size="lg" asChild>
                <Link href="/host/register">List your space</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="#how-it-works">Learn more</Link>
              </Button>
            </div>
          </div>

          {/* Image side */}
          <div className="relative h-72 sm:h-96 lg:h-[480px] rounded-3xl overflow-hidden shadow-xl">
            <Image
              src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=80"
              alt="Modern venue interior"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            {/* Floating stats card */}
            <div className="absolute bottom-5 left-5 right-5 bg-background/95 backdrop-blur-sm rounded-2xl p-4 shadow-lg flex items-center justify-between">
              <div className="text-center">
                <p className="text-xl font-bold">GHS 8,400</p>
                <p className="text-xs text-muted-foreground">Avg. monthly earnings</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-center">
                <p className="text-xl font-bold">4.8 ⭐</p>
                <p className="text-xs text-muted-foreground">Avg. host rating</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-center">
                <p className="text-xl font-bold">3 days</p>
                <p className="text-xs text-muted-foreground">To first booking</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
