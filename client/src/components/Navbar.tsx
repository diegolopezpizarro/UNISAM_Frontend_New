import { Link } from "wouter";
import { Menu, X, ChevronDown, Moon, Sun, LogOut, User as UserIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useTheme } from "./ThemeProvider";
import { useAuth } from "@/hooks/useAuth";
import { NotificationBell } from "@/components/NotificationBell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AuthDialog } from "@/components/AuthDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const { user, isAuthenticated, isLoading } = useAuth();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const getUserInitials = () => {
    if (!user) return "U";
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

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
              {/* Hide student navigation for admin/university users */}
              {!user?.role || (user.role !== "admin" && user.role !== "university_admin" && user.role !== "university_agent") ? (
                <>
                  <Link href="/test">
                    <span
                      className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      data-testid="link-nav-test"
                    >
                      Test
                    </span>
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="button-nav-explore">
                        Explora <ChevronDown className="h-4 w-4" />
                      </button>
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
                </>
              ) : null}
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
              {user?.role && (user.role === "admin" || user.role === "university_admin" || user.role === "university_agent") && (
                <Link href={user.role === "admin" ? "/admin" : "/universidad/dashboard"}>
                  <span
                    className="text-sm font-medium text-primary hover:text-primary/80 transition-colors cursor-pointer"
                    data-testid="link-nav-dashboard"
                  >
                    Panel de Control
                  </span>
                </Link>
              )}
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
            
            {isAuthenticated && <NotificationBell />}
            
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-user-menu">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.email || "User"} />
                      <AvatarFallback>{getUserInitials()}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium" data-testid="text-user-name">
                        {user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : "Usuario"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate" data-testid="text-user-email">
                        {user?.email || ""}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/cuenta">
                      <span className="flex items-center gap-2 cursor-pointer w-full" data-testid="link-account">
                        <UserIcon className="h-4 w-4" />
                        Mi Cuenta
                      </span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} data-testid="button-logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                variant="ghost" 
                onClick={() => setAuthDialogOpen(true)}
                disabled={isLoading} 
                data-testid="button-login"
              >
                Iniciar sesión
              </Button>
            )}
            
            {/* Hide "Hacer test" CTA for admin/university users */}
            {(!user?.role || (user.role !== "admin" && user.role !== "university_admin" && user.role !== "university_agent")) && (
              <Link href="/test">
                <span
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  data-testid="link-nav-test-cta"
                >
                  Hacer test
                </span>
              </Link>
            )}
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
            {/* Hide student navigation for admin/university users */}
            {(!user?.role || (user.role !== "admin" && user.role !== "university_admin" && user.role !== "university_agent")) && (
              <>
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
              </>
            )}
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
            {isAuthenticated ? (
              <>
                {user?.role && (user.role === "admin" || user.role === "university_admin" || user.role === "university_agent") && (
                  <Link href={user.role === "admin" ? "/admin" : "/universidad/dashboard"}>
                    <span
                      className="block py-2 text-sm font-medium text-primary cursor-pointer"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="link-mobile-dashboard"
                    >
                      Panel de Control
                    </span>
                  </Link>
                )}
                <Link href="/cuenta">
                  <span
                    className="block py-2 text-sm font-medium cursor-pointer"
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid="link-mobile-account"
                  >
                    Mi Cuenta
                  </span>
                </Link>
                <button
                  className="block py-2 text-sm font-medium text-left w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  data-testid="button-mobile-logout"
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <button
                className="block py-2 text-sm font-medium text-left w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthDialogOpen(true);
                }}
                data-testid="button-mobile-login"
              >
                Iniciar sesión
              </button>
            )}
            {/* Hide "Hacer Test" CTA for admin/university users */}
            {(!user?.role || (user.role !== "admin" && user.role !== "university_admin" && user.role !== "university_agent")) && (
              <div className="pt-2">
                <Link href="/test">
                  <Button className="w-full" data-testid="button-mobile-cta">
                    Hacer Test
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
      
      <AuthDialog open={authDialogOpen} onOpenChange={setAuthDialogOpen} />
    </nav>
  );
}
