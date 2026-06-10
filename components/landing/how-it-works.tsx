const STEPS = [
  {
    step: "01",
    emoji: "🔍",
    title: "Search & Discover",
    description:
      "Browse hundreds of verified venues by location, capacity, and occasion. Use filters to find exactly what you need.",
  },
  {
    step: "02",
    emoji: "📅",
    title: "Book Instantly",
    description:
      "Check real-time availability and secure your space in minutes. No lengthy back-and-forth with venue owners.",
  },
  {
    step: "03",
    emoji: "🎉",
    title: "Host Your Event",
    description:
      "Show up and make unforgettable memories. Our team is on standby to ensure everything runs smoothly.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 lg:py-24 bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-14">
          <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">
            Simple as 1-2-3
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            How SpaceBook Works
          </h2>
          <p className="mt-3 text-muted-foreground text-base leading-relaxed">
            From discovery to event day — we&apos;ve made the entire process
            seamless and stress-free.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="relative bg-background rounded-3xl border border-border p-8 flex flex-col gap-6 shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Step number + divider */}
              <div className="flex items-center gap-4">
                <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold shrink-0">
                  {item.step}
                </span>
                <div className="h-px flex-1 bg-border" />
              </div>

              {/* Emoji */}
              <div className="size-16 rounded-2xl bg-muted flex items-center justify-center text-3xl">
                {item.emoji}
              </div>

              {/* Text */}
              <div>
                <h3 className="font-bold text-lg tracking-tight mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
