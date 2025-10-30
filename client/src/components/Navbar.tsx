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
              <a
                className="text-xl font-bold text-foreground hover-elevate px-2 py-1 rounded-md transition-all"
                data-testid="link-home"
              >
                UNISAM
              </a>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <Link href="/">
                <a
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-nav-home"
                >
                  Inicio
                </a>
              </Link>
              <Link href="/test">
                <a
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-nav-test"
                >
                  Test
                </a>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="button-nav-explore">
                  Explora <ChevronDown className="h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem asChild>
                    <Link href="/universidades">
                      <a data-testid="link-nav-universities">Universidades</a>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/grados">
                      <a data-testid="link-nav-degrees">Grados</a>
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Link href="/blog">
                <a
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-nav-blog"
                >
                  Blog
                </a>
              </Link>
              <Link href="/metodologia">
                <a
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-nav-methodology"
                >
                  Metodología
                </a>
              </Link>
              <Link href="/sobre-unisam">
                <a
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="link-nav-about"
                >
                  Sobre
                </a>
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
              <Button data-testid="button-nav-cta">Hacer Test</Button>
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
              <a
                className="block py-2 text-sm font-medium"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-home"
              >
                Inicio
              </a>
            </Link>
            <Link href="/test">
              <a
                className="block py-2 text-sm font-medium"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-test"
              >
                Test
              </a>
            </Link>
            <Link href="/universidades">
              <a
                className="block py-2 text-sm font-medium"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-universities"
              >
                Universidades
              </a>
            </Link>
            <Link href="/grados">
              <a
                className="block py-2 text-sm font-medium"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-degrees"
              >
                Grados
              </a>
            </Link>
            <Link href="/blog">
              <a
                className="block py-2 text-sm font-medium"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-blog"
              >
                Blog
              </a>
            </Link>
            <Link href="/metodologia">
              <a
                className="block py-2 text-sm font-medium"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-methodology"
              >
                Metodología
              </a>
            </Link>
            <Link href="/sobre-unisam">
              <a
                className="block py-2 text-sm font-medium"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-about"
              >
                Sobre
              </a>
            </Link>
            <Link href="/cuenta">
              <a
                className="block py-2 text-sm font-medium"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="link-mobile-account"
              >
                Cuenta
              </a>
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
