"use client";

import { useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDebounce } from "use-debounce";
import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon, Cancel01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { mockCategories, mockCities } from "@/lib/mockup/data";
import Wrapper from "../wrapper";

interface VenueFilterBarProps {
  resultCount: number;
}

export function VenueFilterBar({ resultCount }: VenueFilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentQ = searchParams.get("q") ?? "";
  const currentCity = searchParams.get("city") ?? "";
  const currentCategory = searchParams.get("category") ?? "";
  const currentCapacity = searchParams.get("capacity") ?? "";

  const [searchInput, setSearchInput] = useState(currentQ);
  const [debouncedSearch] = useDebounce(searchInput, 300);

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`/venues?${params.toString()}`);
    },
    [router, searchParams]
  );

  useEffect(() => {
    updateParam("q", debouncedSearch);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const hasFilters = currentQ || currentCity || currentCategory || currentCapacity;

  return (
    <div className="shrink-0 border-b border-border bg-background">
      <Wrapper>
      {/* Top row: search + city + capacity + count */}
      <div className="flex items-center gap-2 py-3">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <HugeiconsIcon
            icon={Search01Icon}
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search venues…"
            className="pl-8 h-9 text-sm"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => { setSearchInput(""); updateParam("q", ""); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={13} />
            </button>
          )}
        </div>

        {/* City */}
        <select
          value={currentCity}
          onChange={(e) => updateParam("city", e.target.value)}
          className="h-9 px-3 rounded-md border border-input bg-background text-sm text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="">All cities</option>
          {mockCities.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Min capacity */}
        <div className="relative hidden sm:flex items-center">
          <HugeiconsIcon
            icon={UserGroupIcon}
            size={14}
            className="absolute left-3 text-muted-foreground pointer-events-none"
          />
          <Input
            type="number"
            min={1}
            placeholder="Min guests"
            value={currentCapacity}
            onChange={(e) => updateParam("capacity", e.target.value)}
            className="pl-8 h-9 text-sm w-32"
          />
        </div>

        {/* Result count + clear */}
        <div className="ml-auto flex items-center gap-2 shrink-0">
          <span className="text-sm text-muted-foreground">
            {resultCount} {resultCount === 1 ? "venue" : "venues"}
          </span>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-xs px-2"
              onClick={() => {
                setSearchInput("");
                router.push("/venues");
              }}
            >
              Clear all
            </Button>
          )}
        </div>
      </div>

      {/* Category pills row */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3">
        <button
          onClick={() => updateParam("category", "")}
          className={cn(
            "px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border shrink-0",
            !currentCategory
              ? "bg-foreground text-background border-foreground"
              : "bg-transparent text-muted-foreground border-border hover:border-foreground/40 hover:text-foreground"
          )}
        >
          All
        </button>
        {mockCategories.map((cat) => {
          const active = currentCategory === cat.slug;
          return (
            <button
              key={cat.id}
              onClick={() => updateParam("category", active ? "" : cat.slug)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border shrink-0",
                active
                  ? "bg-foreground text-background border-foreground"
                  : "bg-transparent text-muted-foreground border-border hover:border-foreground/40 hover:text-foreground"
              )}
            >
              <span>{cat.emoji}</span>
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
      </Wrapper>
    </div>
  );
}
