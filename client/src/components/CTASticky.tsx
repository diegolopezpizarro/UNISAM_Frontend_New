import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export function CTASticky() {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/90 p-4 shadow-lg">
      <Link href="/test">
        <Button className="w-full" size="lg" data-testid="button-cta-sticky">
          Descubre tu Universidad
        </Button>
      </Link>
    </div>
  );
}
