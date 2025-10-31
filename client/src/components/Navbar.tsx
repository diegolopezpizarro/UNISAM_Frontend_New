import { Link } from "wouter";
import { Menu, X, ChevronDown, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useTheme } from "./ThemeProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/">
              <span
                className="logo-container text-2xl font-extrabold text-foreground hover-elevate px-2 py-1 rounded-md transition-all cursor-pointer inline-flex items-center tracking-tight gap-1"
                data-testid="link-home"
              >
                <span className="relative inline-flex items-center">
                  <span className="text-primary relative">
                    U
                    <svg
                      className="logo-birrete absolute -top-1 -right-1 w-4 h-4 text-primary"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"></path>
                      <path d="M22 10v6"></path>
                      <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"></path>
                    </svg>
                  </span>
                  <span>NISAM</span>
                </span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <Link href="/">
                <span
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  data-testid="link-nav-home"
                >
                  Inicio
                </span>
              </Link>
              <Link href="/test">
                <span
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  data-testid="link-nav-test"
                >
                  Test
                </span>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="button-nav-explore">
                  Explora <ChevronDown className="h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem asChild>
                    <Link href="/universidades">
                      <span className="cursor-pointer" data-testid="link-nav-universities">Universidades</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/grados">
                      <span className="cursor-pointer" data-testid="link-nav-degrees">Grados</span>
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Link href="/blog">
                <span
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  data-testid="link-nav-blog"
                >
                  Blog
                </span>
              </Link>
              <Link href="/metodologia">
                <span
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  data-testid="link-nav-methodology"
                >
                  Metodología
                </span>
              </Link>
              <Link href="/sobre-unisam">
                <span
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  data-testid="link-nav-about"
                >
                  Sobre
                </span>
              </Link>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              data-testid="button-theme-toggle"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>
            <Link href="/cuenta">
              <Button variant="ghost" data-testid="button-nav-account">
                Cuenta
              </Button>
            </Link>
            <Link href="/test">
              <span
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                data-testid="link-nav-test-cta"
              >
                Hacer test
              </span>
            </Link>
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-background">
          <div className="px-4 py-4 space-y-3">
            <Link href="/">
              <span
                className="block py-2 text-sm font-medium cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-home"
              >
                Inicio
              </span>
            </Link>
            <Link href="/test">
              <span
                className="block py-2 text-sm font-medium cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-test"
              >
                Test
              </span>
            </Link>
            <Link href="/universidades">
              <span
                className="block py-2 text-sm font-medium cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-universities"
              >
                Universidades
              </span>
            </Link>
            <Link href="/grados">
              <span
                className="block py-2 text-sm font-medium cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-degrees"
              >
                Grados
              </span>
            </Link>
            <Link href="/blog">
              <span
                className="block py-2 text-sm font-medium cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-blog"
              >
                Blog
              </span>
            </Link>
            <Link href="/metodologia">
              <span
                className="block py-2 text-sm font-medium cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-methodology"
              >
                Metodología
              </span>
            </Link>
            <Link href="/sobre-unisam">
              <span
                className="block py-2 text-sm font-medium cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-about"
              >
                Sobre
              </span>
            </Link>
            <Link href="/cuenta">
              <span
                className="block py-2 text-sm font-medium cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-account"
              >
                Cuenta
              </span>
            </Link>
            <div className="pt-2">
              <Link href="/test">
                <Button className="w-full" data-testid="button-mobile-cta">
                  Hacer Test
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
