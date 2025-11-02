import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CTASticky } from "@/components/CTASticky";
import { useSyncTestResults } from "@/hooks/useSyncTestResults";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Test from "@/pages/Test";
import Results from "@/pages/Results";
import Universities from "@/pages/Universities";
import UniversityDetail from "@/pages/UniversityDetail";
import Degrees from "@/pages/Degrees";
import DegreeDetail from "@/pages/DegreeDetail";
import Blog from "@/pages/Blog";
import BlogPost from "@/pages/BlogPost";
import Methodology from "@/pages/Methodology";
import About from "@/pages/About";
import Support from "@/pages/Support";
import Account from "@/pages/Account";
import Messages from "@/pages/Messages";
import UniversityLogin from "@/pages/UniversityLogin";
import UniversityDashboard from "@/pages/UniversityDashboard";
import UniversityConversations from "@/pages/UniversityConversations";
import AdminDashboard from "@/pages/AdminDashboard";
import LegalPrivacy from "@/pages/LegalPrivacy";
import LegalTerms from "@/pages/LegalTerms";
import LegalCookies from "@/pages/LegalCookies";

function Router() {
  // Sync test results automatically when user authenticates
  useSyncTestResults();
  
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/test" component={Test} />
          <Route path="/resultados" component={Results} />
          <Route path="/universidades" component={Universities} />
          <Route path="/grados" component={Degrees} />
          <Route path="/grado/:slug" component={DegreeDetail} />
          <Route path="/blog" component={Blog} />
          <Route path="/blog/:slug" component={BlogPost} />
          <Route path="/metodologia" component={Methodology} />
          <Route path="/sobre-unisam" component={About} />
          <Route path="/soporte" component={Support} />
          <Route path="/cuenta" component={Account} />
          <Route path="/mensajes" component={Messages} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/universidad/login" component={UniversityLogin} />
          <Route path="/universidad/dashboard" component={UniversityDashboard} />
          <Route path="/universidad/conversaciones" component={UniversityConversations} />
          <Route path="/universidad/:slug" component={UniversityDetail} />
          <Route path="/legal/privacidad" component={LegalPrivacy} />
          <Route path="/legal/terminos" component={LegalTerms} />
          <Route path="/legal/cookies" component={LegalCookies} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
      <CTASticky />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
