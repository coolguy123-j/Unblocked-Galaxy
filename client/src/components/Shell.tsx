import { PropsWithChildren } from "react";
import { Link, useLocation } from "wouter";
import {
  Gamepad2,
  Sparkles,
  Shield,
  ExternalLink,
  Telescope,
} from "lucide-react";
import { cn } from "@/lib/utils";

function NavLink({
  href,
  children,
  icon,
  testId,
}: PropsWithChildren<{
  href: string;
  icon: React.ReactNode;
  testId: string;
}>) {
  const [loc] = useLocation();
  const active = loc === href;

  return (
    <Link
      href={href}
      data-testid={testId}
      className={cn(
        "group relative flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-300",
        "focus-ring outline-none",
        active
          ? "text-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      <span
        className={cn(
          "grid h-9 w-9 place-items-center rounded-xl border transition-all duration-300",
          active
            ? "border-primary/35 bg-primary/10 shadow-[0_0_0_4px_rgba(0,0,0,0),0_0_40px_hsl(var(--primary)/0.18)]"
            : "border-border/70 bg-muted/20 group-hover:border-primary/25 group-hover:bg-primary/8",
        )}
      >
        {icon}
      </span>
      <span className="relative">
        {children}
        <span
          className={cn(
            "pointer-events-none absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-primary/0 via-primary/70 to-secondary/0 transition-transform duration-300",
            active ? "scale-x-100" : "group-hover:scale-x-100",
          )}
        />
      </span>

      {active && (
        <span className="pointer-events-none absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-primary/10 via-secondary/8 to-accent/8" />
      )}
    </Link>
  );
}

export default function Shell({ children }: PropsWithChildren) {
  return (
    <div className="galaxy-bg noise-overlay min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="sticky top-0 z-40 pt-4">
          <div className="glass-card neon-outline rounded-2xl px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/"
                data-testid="nav-home-logo"
                className="group flex items-center gap-3 rounded-xl px-2 py-2 focus-ring"
              >
                <div className="relative grid h-10 w-10 place-items-center rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 via-secondary/10 to-accent/10 shadow-[0_0_40px_hsl(var(--primary)/0.16)] transition-all duration-300 group-hover:border-primary/45 group-hover:shadow-[0_0_60px_hsl(var(--primary)/0.22)]">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <span className="pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 blur-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>
                <div className="leading-tight">
                  <div className="font-display text-lg font-extrabold tracking-tight text-neon">
                    Unblockedtopia
                  </div>
                  <div className="text-xs font-semibold text-muted-foreground">
                    Neon galaxy game hub
                  </div>
                </div>
              </Link>

              <nav className="hidden items-center gap-1 md:flex">
                <NavLink
                  href="/games"
                  icon={<Gamepad2 className="h-4 w-4" />}
                  testId="nav-games"
                >
                  Games
                </NavLink>
                <NavLink
                  href="/discover"
                  icon={<Telescope className="h-4 w-4" />}
                  testId="nav-discover"
                >
                  Discover
                </NavLink>
                <NavLink
                  href="/admin"
                  icon={<Shield className="h-4 w-4" />}
                  testId="nav-admin"
                >
                  Admin
                </NavLink>
              </nav>

              <div className="flex items-center gap-2">
                <a
                  href="https://vercel.com/"
                  target="_blank"
                  rel="noreferrer"
                  data-testid="nav-deploy"
                  className={cn(
                    "hidden items-center gap-2 rounded-xl border border-border/70 bg-muted/20 px-3 py-2 text-xs font-semibold text-muted-foreground transition-all duration-300",
                    "hover:border-primary/25 hover:bg-primary/10 hover:text-foreground",
                    "focus-ring md:flex",
                  )}
                >
                  Deploy
                  <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                </a>

                <div className="md:hidden">
                  <Link
                    href="/games"
                    data-testid="nav-games-mobile"
                    className="btn-neon focus-ring rounded-xl px-3 py-2 text-sm font-bold text-foreground"
                  >
                    Browse
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 md:hidden">
              <div className="flex gap-1">
                <NavLink
                  href="/games"
                  icon={<Gamepad2 className="h-4 w-4" />}
                  testId="nav-games-mobile-tab"
                >
                  Games
                </NavLink>
                <NavLink
                  href="/discover"
                  icon={<Telescope className="h-4 w-4" />}
                  testId="nav-discover-mobile-tab"
                >
                  Discover
                </NavLink>
              </div>
              <NavLink
                href="/admin"
                icon={<Shield className="h-4 w-4" />}
                testId="nav-admin-mobile-tab"
              >
                Admin
              </NavLink>
            </div>
          </div>
        </header>

        <main className="pb-16 pt-6">{children}</main>

        <footer className="pb-10">
          <div className="glass-card rounded-2xl px-5 py-5">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">
                  Unblockedtopia
                </span>{" "}
                — built for speed, glow, and good vibes.
              </div>
              <div className="text-xs text-muted-foreground">
                Tip: Put your game HTML at{" "}
                <span className="font-mono text-foreground/90">
                  client/public/games/&lt;slug&gt;/index.html
                </span>
                .
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
