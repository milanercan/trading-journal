"use client";

import { Plus, Search } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

import { CommandPalette } from "@/components/layout/command-palette";
import { QuickTradeSheet } from "@/components/trades/quick-trade-sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

const noSubscription = () => () => {};
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

export function TopNav() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const mac = useSyncExternalStore(noSubscription, isMac, () => false);

  // The full form is already on screen there; a second one would only confuse.
  const onTradeForm = pathname === "/trades/new" || /^\/trades\/[^/]+\/edit$/.test(pathname);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      // Don't stack the search on top of a half-filled quick entry.
      if (!quickOpen) setSearchOpen((open) => !open);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quickOpen]);

  return (
    <header className="bg-background/80 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b px-4 backdrop-blur">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mx-1 h-5" />

      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        className="text-muted-foreground hover:bg-muted/50 focus-visible:ring-ring/50 hidden h-9 max-w-md flex-1 items-center gap-2 rounded-md border px-3 text-left text-sm transition-colors outline-none focus-visible:ring-3 sm:flex"
      >
        <Search className="size-4" />
        <span className="flex-1">Search…</span>
        <kbd className="bg-muted text-muted-foreground inline-flex h-5 items-center rounded border px-1.5 font-mono text-[10px]">
          {mac ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon-sm"
          className="sm:hidden"
          aria-label="Search"
          onClick={() => setSearchOpen(true)}
        >
          <Search />
        </Button>
        {!onTradeForm && (
          <Button size="sm" aria-label="New trade" onClick={() => setQuickOpen(true)}>
            <Plus />
            <span className="hidden sm:inline">New trade</span>
          </Button>
        )}
      </div>

      <CommandPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onNewTrade={onTradeForm ? undefined : () => setQuickOpen(true)}
      />
      <QuickTradeSheet open={quickOpen} onOpenChange={setQuickOpen} />
    </header>
  );
}
