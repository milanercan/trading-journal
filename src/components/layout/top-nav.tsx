"use client";

import { Plus, Search } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function TopNav() {
  return (
    <header className="bg-background/80 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b px-4 backdrop-blur">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mx-1 h-5" />

      <div className="text-muted-foreground hidden h-9 max-w-md flex-1 items-center gap-2 rounded-md border px-3 text-sm sm:flex">
        <Search className="size-4" />
        <span className="flex-1">Search trades, strategies, mistakes...</span>
        <kbd className="bg-muted text-muted-foreground inline-flex h-5 items-center gap-1 rounded border px-1.5 font-mono text-[10px]">
          ⌘K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <Link href="/trades/new" className={buttonVariants({ size: "sm" })}>
          <Plus />
          <span className="hidden sm:inline">New trade</span>
        </Link>
      </div>
    </header>
  );
}
