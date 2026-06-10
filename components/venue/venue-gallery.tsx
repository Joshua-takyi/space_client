"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, Image01Icon, Cancel01Icon, X } from "@hugeicons/core-free-icons";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import Wrapper from "@/components/wrapper";

interface VenueGalleryProps {
    thumbnail_url?: string;
    image_urls: string[];
    name: string;
}

export function VenueGallery({ thumbnail_url, image_urls, name }: VenueGalleryProps) {
    const images = [thumbnail_url, ...image_urls].filter(Boolean) as string[];

    const [galleryOpen, setGalleryOpen] = useState(false);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    const openGallery = () => setGalleryOpen(true);

    const openLightbox = (index: number) => {
        setActiveIndex(index);
        setLightboxOpen(true);
    };

    const prev = useCallback(() => setActiveIndex((i) => (i - 1 + images.length) % images.length), [images.length]);
    const next = useCallback(() => setActiveIndex((i) => (i + 1) % images.length), [images.length]);

    // Keyboard nav in lightbox
    useEffect(() => {
        if (!lightboxOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft") prev();
            if (e.key === "ArrowRight") next();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [lightboxOpen, prev, next]);

    if (images.length === 0) {
        return (
            <div className="w-full h-[460px] rounded-2xl bg-muted flex flex-col items-center justify-center gap-2 text-muted-foreground">
                <HugeiconsIcon icon={Image01Icon} size={32} />
                <span className="text-sm">No images available</span>
            </div>
        );
    }

    const gridImages = images.slice(0, 5);
    const rightCount = gridImages.length - 1;

    return (
        <>
            {/* ── Hero photo grid ─────────────────────────────────── */}
            <div className="relative rounded-2xl overflow-hidden">
                {images.length === 1 ? (
                    <div className="relative h-[460px] w-full cursor-pointer group" onClick={openGallery}>
                        <Image
                            src={images[0]}
                            alt={name}
                            fill
                            className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
                            priority
                            sizes="100vw"
                        />
                    </div>
                ) : (
                    <div className="grid grid-cols-4 grid-rows-2 gap-0.5 h-[460px] bg-background">
                        {/* Main large image */}
                        <div className="col-span-2 row-span-2 relative cursor-pointer group overflow-hidden" onClick={openGallery}>
                            <Image
                                src={gridImages[0]}
                                alt={name}
                                fill
                                className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
                                priority
                                sizes="50vw"
                            />
                        </div>

                        {/* Right 2×2 */}
                        {gridImages.slice(1).map((src, i) => {
                            const isLast = i === rightCount - 1;
                            const hasMore = isLast && images.length > 5;
                            return (
                                <div key={i} className="relative cursor-pointer group overflow-hidden" onClick={openGallery}>
                                    <Image
                                        src={src}
                                        alt={`${name} photo ${i + 2}`}
                                        fill
                                        className={cn(
                                            "object-cover group-hover:scale-[1.02] transition-transform duration-300",
                                            hasMore && "brightness-50",
                                        )}
                                        sizes="25vw"
                                    />
                                    {hasMore && (
                                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                            <span className="text-white font-semibold">+{images.length - 5} more</span>
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        {Array.from({ length: Math.max(0, 4 - rightCount) }).map((_, i) => (
                            <div key={`ph-${i}`} className="bg-muted" />
                        ))}
                    </div>
                )}

                <button
                    onClick={openGallery}
                    className="absolute bottom-4 right-4 flex items-center gap-1.5 bg-white/95 hover:bg-white text-foreground text-xs font-medium px-3 py-2 rounded-lg shadow-md border border-black/10 transition-colors"
                >
                    <HugeiconsIcon icon={Image01Icon} size={13} />
                    See all {images.length} photos
                </button>
            </div>

            {/* ── Bento gallery dialog ─────────────────────────────── */}
            <Dialog open={galleryOpen} onOpenChange={setGalleryOpen}>
                <DialogContent
                    className="top-0 left-0 translate-x-0 translate-y-0 max-w-none sm:max-w-none w-screen h-screen max-h-screen rounded-none p-0 gap-0 bg-zinc-950 border-none ring-0"
                    showCloseButton={false}
                >
                    <DialogTitle className="sr-only">{name} — all photos</DialogTitle>

                    <div className="flex flex-col w-screen h-screen">
                        {/* Header */}
                        <div className="border-b border-white/10 shrink-0">
                            <Wrapper className="flex items-center justify-between py-4">
                                <p className="text-white font-semibold">{name}</p>
                                <span className="text-white/45 text-sm">{images.length} photos</span>
                                <button
                                    onClick={() => setGalleryOpen(false)}
                                    className="text-white/60 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
                                    aria-label="Close"
                                >
                                    <HugeiconsIcon icon={Cancel01Icon} size={18} />
                                </button>
                            </Wrapper>
                        </div>

                        {/* Bento grid — scrollable */}
                        <div className="flex-1 overflow-y-auto py-6">
                            <Wrapper>
                                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 auto-rows-[240px]">
                                    {images.map((src, i) => (
                                        <button
                                            key={i}
                                            onClick={() => openLightbox(i)}
                                            className="relative h-full overflow-hidden rounded-xl group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                                        >
                                            <Image
                                                src={src}
                                                alt={`${name} — photo ${i + 1}`}
                                                fill
                                                className="object-cover transition-all duration-300 group-hover:scale-[1.04] group-hover:brightness-105"
                                                sizes="(max-width: 1024px) 50vw, 33vw"
                                            />
                                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                                            <span className="absolute bottom-2 right-2.5 text-white/80 text-xs tabular-nums opacity-0 group-hover:opacity-100 transition-opacity">
                                                {i + 1}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </Wrapper>
                        </div>
                    </div>
                    {/* end inner flex col */}
                </DialogContent>
            </Dialog>

            {/* ── Full-screen lightbox ─────────────────────────────── */}
            <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
                <DialogContent
                    className="top-0 left-0 translate-x-0 translate-y-0 max-w-none sm:max-w-none w-screen h-screen max-h-screen rounded-none p-0 gap-0 bg-black border-none ring-0"
                    showCloseButton={false}
                >
                    <DialogTitle className="sr-only">
                        {name} — photo {activeIndex + 1}
                    </DialogTitle>

                    <div className="flex flex-col w-screen h-screen">
                        {/* Lightbox header */}
                        <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 shrink-0">
                            <button
                                onClick={() => setLightboxOpen(false)}
                                className="flex items-center gap-2 text-white/70 hover:text-white text-sm font-medium transition-colors"
                            >
                                <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
                                Back to gallery
                            </button>
                            <span className="text-white/45 text-xs tabular-nums">
                                {activeIndex + 1} / {images.length}
                            </span>
                            <button
                                onClick={() => {
                                    setLightboxOpen(false);
                                    setGalleryOpen(false);
                                }}
                                className="text-white/60 hover:text-white text-sm px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors"
                            >
                                <HugeiconsIcon icon={X} size={16} />
                            </button>
                        </div>

                        {/* Image */}
                        <div className="flex-1 relative min-h-0">
                            <Image
                                src={images[activeIndex]}
                                alt={`${name} — photo ${activeIndex + 1}`}
                                fill
                                className="object-contain"
                                sizes="100vw"
                            />

                            {/* Chevron buttons */}
                            {images.length > 1 && (
                                <>
                                    <button
                                        onClick={prev}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 z-10 size-12 rounded-full bg-black/50 hover:bg-black/75 border border-white/15 flex items-center justify-center text-white transition-all hover:scale-105 backdrop-blur-sm"
                                        aria-label="Previous photo"
                                    >
                                        <HugeiconsIcon icon={ArrowLeft01Icon} size={20} />
                                    </button>
                                    <button
                                        onClick={next}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 z-10 size-12 rounded-full bg-black/50 hover:bg-black/75 border border-white/15 flex items-center justify-center text-white transition-all hover:scale-105 backdrop-blur-sm"
                                        aria-label="Next photo"
                                    >
                                        <HugeiconsIcon icon={ArrowRight01Icon} size={20} />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Thumbnail strip */}
                        {images.length > 1 && (
                            <div className="shrink-0 flex gap-2 px-4 py-3 overflow-x-auto no-scrollbar border-t border-white/10 bg-black/80">
                                {images.map((src, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setActiveIndex(i)}
                                        className={cn(
                                            "relative size-14 shrink-0 rounded-lg overflow-hidden border-2 transition-all",
                                            i === activeIndex ? "border-white opacity-100" : "border-transparent opacity-35 hover:opacity-65",
                                        )}
                                    >
                                        <Image src={src} alt="" fill className="object-cover" sizes="56px" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    {/* end lightbox flex col */}
                </DialogContent>
            </Dialog>
        </>
    );
}
