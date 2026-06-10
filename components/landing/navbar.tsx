"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Menu01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AuthDialog } from "@/components/auth/auth-dialog";
import { BecomeHostDialog } from "@/components/host/become-host-dialog";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { useAuthStore } from "@/store/auth-store";

const NAV_LINKS = [
    { label: "Venues", href: "/venues" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "List your space", href: "/#host" },
];

interface NavbarProps {
    forceSolid?: boolean;
}

export function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [authOpen, setAuthOpen] = useState(false);
    const [authTab, setAuthTab] = useState<"login" | "register">("login");
    const [hostOpen, setHostOpen] = useState(false);

    const { user, clearAuth } = useAuthStore();
    const isLoggedIn = !!user;
    const isHost = user?.role === "host";

    function openAuth(tab: "login" | "register") {
        setAuthTab(tab);
        setAuthOpen(true);
        setMenuOpen(false);
    }

    function handleLogout() {
        clearAuth();
        document.cookie = "auth_token=; path=/; max-age=0";
        setMenuOpen(false);
    }

    return (
        <>
            <header className={cn("fixed inset-x-0 top-0 z-50 bg-white shadow-sm")}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2.5 shrink-0">
                            <div
                                className={cn("size-8 rounded-xl flex items-center justify-center font-bold text-sm transition-colors duration-300")}
                            >
                                S
                            </div>
                            <span className={cn("text-base font-bold tracking-tight transition-colors duration-300")}>SpaceBook</span>
                        </Link>

                        {/* Desktop nav links */}
                        <nav className="hidden md:flex items-center gap-7">
                            {NAV_LINKS.map((item) => (
                                <Link key={item.href} href={item.href} className={cn("text-sm font-medium transition-colors duration-300")}>
                                    {item.label}
                                </Link>
                            ))}
                        </nav>

                        {/* Desktop auth */}
                        <div className="hidden md:flex items-center gap-1.5">
                            {!isHost && (
                                <button
                                    onClick={() => setHostOpen(true)}
                                    className={cn("text-sm font-medium px-3 py-1.5 rounded-lg transition-colors duration-300")}
                                >
                                    Become a host
                                </button>
                            )}

                            {isLoggedIn ? (
                                <div className="flex items-center gap-2">
                                    <NotificationBell />
                                    {/* User pill */}
                                    <div
                                        className={cn(
                                            "flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors duration-300",
                                        )}
                                    >
                                        <div className="size-5 rounded-full bg-[#31D843] flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                                            {user.full_name?.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="max-w-[90px] truncate">{user.full_name?.split(" ")[0]}</span>
                                    </div>
                                    <button
                                        onClick={handleLogout}
                                        className={cn("text-sm font-medium px-3 py-1.5 rounded-lg transition-colors duration-300")}
                                    >
                                        Log out
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-1.5">
                                    <button
                                        onClick={() => openAuth("login")}
                                        className={cn("text-sm font-medium px-3 py-1.5 rounded-lg transition-colors duration-300")}
                                    >
                                        Log in
                                    </button>
                                    <button
                                        onClick={() => openAuth("register")}
                                        className="text-sm font-semibold px-4 py-1.5 rounded-lg bg-[#31D843] hover:bg-[#26c038] active:scale-95 text-white transition-all"
                                    >
                                        Sign up
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Mobile hamburger */}
                        <button
                            className={cn("md:hidden p-2 rounded-lg transition-colors duration-300")}
                            onClick={() => setMenuOpen((v) => !v)}
                            aria-label="Toggle menu"
                        >
                            <HugeiconsIcon icon={menuOpen ? Cancel01Icon : Menu01Icon} size={22} />
                        </button>
                    </div>
                </div>

                {/* Mobile drawer — slides down */}
                <div
                    className={cn(
                        "md:hidden overflow-hidden transition-all duration-300 ease-in-out",
                        menuOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0",
                    )}
                >
                    <div className="bg-background border-t border-border px-4 pb-5 pt-3 flex flex-col gap-1">
                        {/* Nav links */}
                        {NAV_LINKS.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="text-sm font-medium px-3 py-3 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                                onClick={() => setMenuOpen(false)}
                            >
                                {item.label}
                            </Link>
                        ))}

                        {!isHost && (
                            <button
                                className="text-left text-sm font-medium px-3 py-3 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                                onClick={() => {
                                    setHostOpen(true);
                                    setMenuOpen(false);
                                }}
                            >
                                Become a host
                            </button>
                        )}

                        {/* Auth row */}
                        <div className="border-t border-border mt-2 pt-4">
                            {isLoggedIn ? (
                                <div className="flex items-center justify-between px-1">
                                    <div className="flex items-center gap-3">
                                        <div className="size-9 rounded-full bg-[#31D843] flex items-center justify-center text-sm font-bold text-white shrink-0">
                                            {user.full_name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold leading-none">{user.full_name}</p>
                                            <p className="text-xs text-muted-foreground mt-0.5 capitalize">{user.role}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <NotificationBell />
                                        <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground text-sm">
                                            Log out
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm" className="flex-1" onClick={() => openAuth("login")}>
                                        Log in
                                    </Button>
                                    <button
                                        onClick={() => openAuth("register")}
                                        className="flex-1 text-sm font-semibold py-2 rounded-lg bg-[#31D843] hover:bg-[#26c038] text-white transition-colors"
                                    >
                                        Sign up
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <AuthDialog isOpen={authOpen} onOpenChange={setAuthOpen} defaultTab={authTab} />
            <BecomeHostDialog isOpen={hostOpen} onOpenChange={setHostOpen} />
        </>
    );
}
