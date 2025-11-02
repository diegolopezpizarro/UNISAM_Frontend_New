import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function CTASticky() {
  const { user } = useAuth();
  const isStudent = !user?.role || (user.role !== "admin" && user.role !== "university_admin" && user.role !== "university_agent");
  
  if (!isStudent) {
    return null;
  }
  
  return (
    <>
      {/* Desktop: Top right sticky */}
      <div className="hidden md:block fixed top-20 right-4 lg:right-8 z-40">
        <Link href="/test">
          <Button 
            size="lg" 
            className="shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] hover:ring-2 hover:ring-primary/50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            data-testid="button-cta-sticky-desktop"
          >
            Descubre tu universidad
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
      
      {/* Mobile: Bottom sticky bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/90 p-4 shadow-lg">
        <Link href="/test">
          <Button className="w-full" size="lg" data-testid="button-cta-sticky-mobile">
            Descubre tu universidad
          </Button>
        </Link>
      </div>
    </>
  );
}
