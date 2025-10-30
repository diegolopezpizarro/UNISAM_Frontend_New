import { Link } from "wouter";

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
                  <a className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-test">
                    Hacer Test
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/universidades">
                  <a className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-universities">
                    Universidades
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/grados">
                  <a className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-degrees">
                    Grados
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/metodologia">
                  <a className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-methodology">
                    Metodología
                  </a>
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-sm">Empresa</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/sobre-unisam">
                  <a className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-about">
                    Sobre UNISAM
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/blog">
                  <a className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-blog">
                    Blog
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/soporte">
                  <a className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-support">
                    Soporte
                  </a>
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4 text-sm">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/legal/privacidad">
                  <a className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-privacy">
                    Privacidad
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/legal/terminos">
                  <a className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-terms">
                    Términos
                  </a>
                </Link>
              </li>
              <li>
                <Link href="/legal/cookies">
                  <a className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-cookies">
                    Cookies
                  </a>
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} UNISAM. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
