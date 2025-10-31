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
                  <span className="text-primary relative inline-block">
                    U
                    <svg
                      className="logo-birrete absolute"
                      style={{
                        left: '0.5px',
                        top: '-3px',
                        width: '14px',
                        height: '14px',
                        transform: 'rotate(-16deg)',
                        transformOrigin: 'bottom right'
                      }}
                      viewBox="0 0 40 40"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <defs>
                        <filter id="birreteShadow" x="-50%" y="-50%" width="200%" height="200%">
                          <feDropShadow dx="-1" dy="2" stdDeviation="2.6" floodOpacity="0.20" />
                        </filter>
                      </defs>
                      
                      {/* Ala superior del birrete (perspectiva trapezoidal) */}
                      <path
                        d="M 8 15 L 32 13 L 30 18 L 10 20 Z"
                        fill="#243A73"
                        filter="url(#birreteShadow)"
                      />
                      
                      {/* Gorro (parte superior) - color más oscuro para volumen */}
                      <rect
                        x="13"
                        y="20"
                        width="14"
                        height="6"
                        rx="0.5"
                        fill="#243A73"
                      />
                      
                      {/* Banda (base) - ligeramente curva, color más claro */}
                      <path
                        d="M 12 26 Q 20 26.5 28 26 L 28 28 Q 20 28.5 12 28 Z"
                        fill="#1B2A52"
                      />
                      
                      {/* Cuerda de la borla - arco leve */}
                      <path
                        d="M 10 18 Q 6 22 5 28"
                        stroke="#1B2A52"
                        strokeWidth="1.2"
                        fill="none"
                      />
                      
                      {/* Borla - hilos simplificados */}
                      <g>
                        <line x1="5" y1="28" x2="4" y2="33" stroke="#1B2A52" strokeWidth="1" />
                        <line x1="5" y1="28" x2="5" y2="34" stroke="#1B2A52" strokeWidth="1" />
                        <line x1="5" y1="28" x2="6" y2="33" stroke="#1B2A52" strokeWidth="1" />
                        <line x1="5" y1="28" x2="3" y2="32" stroke="#1B2A52" strokeWidth="0.8" />
                        <line x1="5" y1="28" x2="7" y2="32" stroke="#1B2A52" strokeWidth="0.8" />
                      </g>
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
