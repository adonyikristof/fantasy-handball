import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useI18n, LANGUAGES, type Language } from "@/lib/i18n";
import { LogoFull, Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard,
  Users,
  Zap,
  Trophy,
  Shield,
  LogOut,
  User,
  Menu,
  X,
  Globe,
  ChevronDown,
} from "lucide-react";
import { useState, type ReactNode } from "react";

function LanguageSwitcher() {
  const { lang, setLang } = useI18n();
  const current = LANGUAGES.find(l => l.code === lang)!;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors border border-border/50"
          data-testid="button-language-switcher"
        >
          <Globe className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{current.flag} {current.label}</span>
          <span className="sm:hidden">{current.flag}</span>
          <ChevronDown className="h-3 w-3 opacity-60" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {LANGUAGES.map(l => (
          <DropdownMenuItem
            key={l.code}
            onClick={() => setLang(l.code as Language)}
            className={`flex items-center gap-2 cursor-pointer ${lang === l.code ? "text-primary font-semibold" : ""}`}
            data-testid={`lang-option-${l.code}`}
          >
            <span className="text-base">{l.flag}</span>
            <span>{l.label}</span>
            {lang === l.code && <span className="ml-auto text-primary text-xs">✓</span>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function AppSidebar({ currentPath }: { currentPath: string }) {
  const { isAdmin } = useAuth();
  const { t } = useI18n();

  const navItems = [
    { href: "/dashboard", labelKey: "nav.dashboard" as const, icon: LayoutDashboard },
    { href: "/squad", labelKey: "nav.squad" as const, icon: Users },
    { href: "/live", labelKey: "nav.live" as const, icon: Zap },
    { href: "/leagues", labelKey: "nav.leagues" as const, icon: Trophy },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-56 border-r border-border bg-card min-h-screen pt-4">
      <div className="px-4 mb-6">
        <Link href="/">
          <LogoFull />
        </Link>
      </div>
      <nav className="flex-1 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive = currentPath === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                data-testid={`nav-${item.href.replace("/", "")}`}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {t(item.labelKey)}
              </div>
            </Link>
          );
        })}
        {isAdmin && (
          <Link href="/admin">
            <div
              data-testid="nav-admin"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                currentPath === "/admin"
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              <Shield className="h-4 w-4" />
              {t("nav.admin")}
            </div>
          </Link>
        )}
      </nav>
    </aside>
  );
}

function AppHeader() {
  const { user, logout, isAuthenticated } = useAuth();
  const { t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [location] = useLocation();

  const navItems = [
    { href: "/dashboard", labelKey: "nav.dashboard" as const, icon: LayoutDashboard },
    { href: "/squad", labelKey: "nav.squad" as const, icon: Users },
    { href: "/live", labelKey: "nav.live" as const, icon: Zap },
    { href: "/leagues", labelKey: "nav.leagues" as const, icon: Trophy },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-1"
              onClick={() => setMobileOpen(!mobileOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="lg:hidden">
              <Link href="/">
                <Logo className="h-7 w-7" />
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher — always visible, top-right */}
            <LanguageSwitcher />

            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2" data-testid="button-user-menu">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
                        {user.displayName.split(" ").map(n => n[0]).join("").slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium hidden sm:block">{user.displayName}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem className="text-muted-foreground text-xs">
                    <User className="h-3 w-3 mr-2" />
                    {user.email}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} data-testid="button-logout">
                    <LogOut className="h-4 w-4 mr-2" />
                    {t("nav.logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm" data-testid="link-login">{t("nav.login")}</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" data-testid="link-register">{t("nav.register")}</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-14 z-40 bg-background/95 backdrop-blur-sm">
          <nav className="p-4 space-y-2">
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium ${
                      isActive ? "bg-primary/10 text-primary" : "text-muted-foreground"
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    {t(item.labelKey)}
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar currentPath={location} />
      <div className="flex-1 flex flex-col min-h-screen">
        <AppHeader />
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      {children}
    </div>
  );
}
