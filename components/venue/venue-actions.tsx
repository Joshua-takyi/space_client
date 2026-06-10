"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
    HeartCheckIcon,
    HeartAddIcon,
    Share01Icon,
    WhatsappIcon,
    FacebookIcon,
    TwitterIcon,
    TelegramIcon,
    InstagramIcon,
    Message01Icon,
    CopyLinkIcon,
    CheckmarkCircle01Icon,
} from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useIsFavourited, useAddFavourite, useRemoveFavourite } from "@/hooks/use-favourites";
import { useAuthStore } from "@/store/auth-store";
import { cn } from "@/lib/utils";

interface VenueActionsProps {
    venueId: string;
    venueName: string;
}

interface ShareChannel {
    label: string;
    icon: React.ComponentType | object;
    bg: string;
    color: string;
    href: (url: string, text: string) => string | null;
}

const SHARE_CHANNELS: ShareChannel[] = [
    {
        label: "WhatsApp",
        icon: WhatsappIcon,
        bg: "bg-[#25D366]/10",
        color: "text-[#25D366]",
        href: (url, text) => `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
    },
    {
        label: "Facebook",
        icon: FacebookIcon,
        bg: "bg-[#1877F2]/10",
        color: "text-[#1877F2]",
        href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
        label: "Twitter / X",
        icon: TwitterIcon,
        bg: "bg-foreground/10",
        color: "text-foreground",
        href: (url, text) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    },
    {
        label: "Telegram",
        icon: TelegramIcon,
        bg: "bg-[#2AABEE]/10",
        color: "text-[#2AABEE]",
        href: (url, text) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    },
    {
        label: "Instagram",
        icon: InstagramIcon,
        bg: "bg-[#E1306C]/10",
        color: "text-[#E1306C]",
        href: () => null, // copy-to-clipboard only
    },
    {
        label: "Messages",
        icon: Message01Icon,
        bg: "bg-green-500/10",
        color: "text-green-600",
        href: (url, text) => `sms:?body=${encodeURIComponent(`${text} ${url}`)}`,
    },
];

export function VenueActions({ venueId, venueName }: VenueActionsProps) {
    const user = useAuthStore((s) => s.user);
    const [copied, setCopied] = useState(false);
    const [open, setOpen] = useState(false);

    const { data: favData } = useIsFavourited(venueId);
    const isSaved = favData?.is_favourited ?? false;

    const addFav = useAddFavourite();
    const removeFav = useRemoveFavourite();
    const isPending = addFav.isPending || removeFav.isPending;

    function handleToggleSave() {
        if (!user) {
            toast.error("Sign in to save venues");
            return;
        }
        if (isSaved) {
            removeFav.mutate(venueId, {
                onSuccess: () => toast.success("Removed from saved"),
                onError: () => toast.error("Failed to unsave venue"),
            });
        } else {
            addFav.mutate(venueId, {
                onSuccess: () => toast.success("Saved to favourites"),
                onError: () => toast.error("Failed to save venue"),
            });
        }
    }

    async function copyLink() {
        const url = window.location.href;
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            toast.success("Link copied to clipboard");
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("Could not copy link");
        }
    }

    function handleChannel(channel: ShareChannel) {
        const url = window.location.href;
        const text = `Check out ${venueName} on SpaceBook`;
        const href = channel.href(url, text);

        if (href === null) {
            // Instagram — no web share URL, copy link instead
            copyLink();
            toast.info("Link copied — paste it in your Instagram story or bio");
            setOpen(false);
            return;
        }

        window.open(href, "_blank", "noopener,noreferrer");
        setOpen(false);
    }

    return (
        <div className="flex items-center gap-1 shrink-0">
            {/* ── Share dialog ───────────────────────────────── */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button variant="ghost" className="gap-1.5 text-sm font-medium">
                        <HugeiconsIcon icon={Share01Icon} size={16} className="shrink-0" />
                        Share
                    </Button>
                </DialogTrigger>

                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Share this venue</DialogTitle>
                    </DialogHeader>

                    {/* Platform grid */}
                    <div className="grid grid-cols-3 gap-3">
                        {SHARE_CHANNELS.map((ch) => (
                            <button
                                key={ch.label}
                                onClick={() => handleChannel(ch)}
                                className="flex flex-col items-center gap-2 rounded-2xl p-3 hover:bg-muted transition-colors"
                            >
                                <div className={cn("size-12 rounded-full flex items-center justify-center", ch.bg)}>
                                    <HugeiconsIcon icon={ch.icon as Parameters<typeof HugeiconsIcon>[0]["icon"]} size={22} className={ch.color} />
                                </div>
                                <span className="text-xs text-muted-foreground leading-tight text-center">{ch.label}</span>
                            </button>
                        ))}
                    </div>

                    {/* Copy link row */}
                    <div className="flex items-center gap-2 rounded-xl border bg-muted/50 px-3 py-2">
                        <span className="flex-1 text-xs text-muted-foreground truncate select-all">
                            {typeof window !== "undefined" ? window.location.href : ""}
                        </span>
                        <Button variant="ghost" size="sm" className="shrink-0 h-7 gap-1.5 text-xs" onClick={copyLink}>
                            <HugeiconsIcon
                                icon={copied ? CheckmarkCircle01Icon : CopyLinkIcon}
                                size={14}
                                className={copied ? "text-green-500" : undefined}
                            />
                            {copied ? "Copied" : "Copy"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ── Save / favourite ───────────────────────────── */}
            <Button
                variant="ghost"
                size="sm"
                className={cn("gap-1.5 text-sm font-medium", isSaved && "text-rose-500 hover:text-rose-600")}
                onClick={handleToggleSave}
                disabled={isPending}
            >
                <HugeiconsIcon icon={isSaved ? HeartCheckIcon : HeartAddIcon} size={16} className="shrink-0" />
                {isSaved ? "Saved" : "Save"}
            </Button>
        </div>
    );
}
