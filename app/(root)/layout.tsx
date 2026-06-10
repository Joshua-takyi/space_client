import { Footer } from "@/components/landing/footer";
import { Navbar } from "@/components/landing/navbar";
import React from "react";

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <main>
            <Navbar />
            <div className="min-h-[calc(100dvh-5rem)]">{children}</div>

            <Footer />
        </main>
    );
}
