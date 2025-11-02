import { Link } from "wouter";
import { AdminLoginButton } from "@/components/AdminLoginButton";

export function Footer() {
  return (
    <footer className="border-t bg-card mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-semibold mb-4">UNISAM</h3>
            <p className="text-sm text-muted-foreground">
              Tu camino claro hacia la universidad ideal
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-sm">Producto</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/test">
                  <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-test">
                    Hacer Test
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/universidades">
                  <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-universities">
                    Universidades
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/grados">
                  <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-degrees">
                    Grados
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/metodologia">
                  <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-methodology">
                    Metodología
                  </span>
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-sm">Empresa</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/sobre-unisam">
                  <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-about">
                    Sobre UNISAM
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/blog">
                  <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-blog">
                    Blog
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/soporte">
                  <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-support">
                    Soporte
                  </span>
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-sm">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/legal/privacidad">
                  <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-privacy">
                    Privacidad
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/legal/terminos">
                  <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-terms">
                    Términos
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/legal/cookies">
                  <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer" data-testid="link-footer-cookies">
                    Cookies
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t flex justify-between items-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} UNISAM. Todos los derechos reservados.</p>
          <AdminLoginButton />
        </div>
      </div>
    </footer>
  );
}
