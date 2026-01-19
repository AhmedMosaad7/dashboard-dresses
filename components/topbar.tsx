"use client";

import { useSession, signOut } from "@/lib/hooks/useSession";
import { Button } from "@/components/ui/button";
import { LogOut, Menu, User } from "lucide-react";
import { useState, useEffect } from "react";
import { MobileNav } from "@/components/mobile-nav";

export function Topbar() {
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  // Prevent hydration mismatch - only show user info after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b bg-card/80 backdrop-blur-sm">
        <div className="flex h-16 items-center gap-4 px-4 md:px-6">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-2 hover:bg-secondary rounded-lg"
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              {mounted && session?.user ? (
                <>
                  <span className="text-sm font-medium">{session.user.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {session.user.role?.replace("_", " ")}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-sm font-medium">&nbsp;</span>
                  <span className="text-xs text-muted-foreground">&nbsp;</span>
                </>
              )}
            </div>
            <div className="flex items-center justify-center h-10 w-10 rounded-full bg-gradient-to-br from-brand-pink to-brand-lavender">
              <User className="h-5 w-5 text-brand-ink" />
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => signOut()}
              className="text-muted-foreground hover:text-destructive"
              aria-label="Sign out"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <MobileNav open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
}













