import Link from "next/link";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
    Home01Icon,
    Tag01Icon,
    CheckmarkSquare01Icon,
    Building01Icon,
    UserGroupIcon,
    Calendar03Icon,
} from "@hugeicons/core-free-icons";
import { AuthGuard } from "@/components/host/auth-guard";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <AuthGuard requiredRole="admin">
            <div className="flex min-h-screen bg-background">
                <Sidebar />
                <main className="flex-1 min-w-0">{children}</main>
            </div>
        </AuthGuard>
    );
}

const navItems = [
    { href: "/admin", label: "Overview", icon: Home01Icon, exact: true },
    { href: "/admin/venues", label: "Venues", icon: Building01Icon, exact: false },
    { href: "/admin/users", label: "Users", icon: UserGroupIcon, exact: false },
    { href: "/admin/bookings", label: "Bookings", icon: Calendar03Icon, exact: false },
    { href: "/admin/categories", label: "Categories", icon: Tag01Icon, exact: false },
    { href: "/admin/amenities", label: "Amenities", icon: CheckmarkSquare01Icon, exact: false },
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
                <p className="text-[11px] text-muted-foreground mt-1 ml-9.5">Admin Panel</p>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-0.5">
                {navItems.map((item) => (
                    <SidebarLink key={item.href} {...item} />
                ))}
            </nav>
        </aside>
    );
}

function SidebarLink({
    href,
    label,
    icon,
}: {
    href: string;
    label: string;
    icon: IconSvgElement;
    exact: boolean;
}) {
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
