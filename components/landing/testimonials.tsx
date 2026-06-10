const TESTIMONIALS = [
  {
    name: "Abena Mensah",
    role: "Event Planner · Accra",
    initials: "AM",
    rating: 5,
    body: "SpaceBook saved me weeks of venue hunting. Found a stunning rooftop for our product launch in under 10 minutes. The instant booking is a game-changer.",
  },
  {
    name: "Kofi Adjei",
    role: "Groom · Kumasi",
    initials: "KA",
    rating: 5,
    body: "We booked our wedding venue entirely online. The photos were accurate, the host was responsive, and everything was exactly as described. Highly recommend.",
  },
  {
    name: "Fatima Bello",
    role: "HR Manager · Lagos",
    initials: "FB",
    rating: 5,
    body: "Our team offsite needed a large training room with great AV. SpaceBook had options in our budget within minutes. Booking was seamless and completely transparent.",
  },
];

export function Testimonials() {
  return (
    <section className="py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-3">
            Trusted by thousands
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            What our customers say
          </h2>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="bg-muted/50 rounded-3xl border border-border p-7 flex flex-col gap-5"
            >
              {/* Stars */}
              <div className="flex gap-0.5">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <span key={i} className="text-amber-400 text-base leading-none">★</span>
                ))}
              </div>

              {/* Quote */}
              <p className="text-sm leading-relaxed text-foreground/80 flex-1">
                &ldquo;{t.body}&rdquo;
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold shrink-0">
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold leading-tight">{t.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
