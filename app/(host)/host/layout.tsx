import Link from "next/link";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Home01Icon, Building01Icon, Add01Icon, UserIcon, Calendar03Icon } from "@hugeicons/core-free-icons";
import { AuthGuard } from "@/components/host/auth-guard";

export default function HostLayout({ children }: { children: React.ReactNode }) {
    return (
        <AuthGuard requiredRole="host">
            <div className="flex min-h-screen bg-background">
                <Sidebar />
                <main className="flex-1 min-w-0">{children}</main>
            </div>
        </AuthGuard>
    );
}

const navItems = [
    { href: "/host", label: "Dashboard", icon: Home01Icon, exact: true },
    { href: "/host/venues", label: "My Venues", icon: Building01Icon, exact: false },
    { href: "/host/venues/new", label: "List a Venue", icon: Add01Icon, exact: true },
    { href: "/host/bookings", label: "Bookings", icon: Calendar03Icon, exact: false },
    { href: "/host/settings", label: "Account", icon: UserIcon, exact: true },
];

function Sidebar() {
    return (
        <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-border h-screen sticky top-0 overflow-y-auto">
            <div className="px-5 py-5 border-b border-border">
                <Link href="/" className="flex items-center gap-2.5 group">
                    <div className="size-7 rounded-lg bg-primary flex items-center justify-center">
                        <span className="text-primary-foreground font-bold text-xs">S</span>
                    </div>
                    <span className="font-semibold text-sm">SpaceBook</span>
                </Link>
                <p className="text-[11px] text-muted-foreground mt-1 ml-9.5">Host Dashboard</p>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-0.5">
                {navItems.map((item) => (
                    <SidebarLink key={item.href} {...item} />
                ))}
            </nav>
        </aside>
    );
}

function SidebarLink({ href, label, icon }: { href: string; label: string; icon: IconSvgElement; exact: boolean }) {
    return (
        <Link
            href={href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors group"
        >
            <HugeiconsIcon icon={icon} size={16} strokeWidth={1.75} className="shrink-0 group-hover:text-foreground" />
            {label}
        </Link>
    );
}
