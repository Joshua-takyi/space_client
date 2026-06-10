import Link from "next/link";
import { mockCategories } from "@/lib/mockup/data";
import Wrapper from "../wrapper";

export function Categories() {
    return (
        <section className="border-b border-border bg-background sticky top-16 z-40">
            <Wrapper className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-1 overflow-x-auto  py-4">
                    {mockCategories.map((cat) => (
                        <Link
                            key={cat.id}
                            href={`/venues?category=${cat.slug}`}
                            className="flex  items-center gap-1.5 px-5 py-1 rounded-full shrink-0 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors group"
                        >
                            <span className="text-xl">{cat.emoji}</span>
                            <span className="text-xs font-medium whitespace-nowrap">{cat.name}</span>
                        </Link>
                    ))}
                </div>
            </Wrapper>
        </section>
    );
}
