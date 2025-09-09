import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet, useLocation, useNavigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { Stethoscope } from "lucide-react";

const queryClient = new QueryClient();

function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const tab = (params.get("tab") || "dashboard") as "dashboard" | "patients" | "vitals" | "settings";
  const go = (t: typeof tab) => navigate({ pathname: "/", search: `?tab=${t}` });
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-sky-50 via-emerald-50 to-rose-50">
      <header className="sticky top-0 z-30 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="container mx-auto flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <Stethoscope aria-hidden className="h-6 w-6 text-primary" />
            <h1 className="text-base sm:text-lg font-semibold tracking-tight">
              AI-Driven Risk Prediction – Chronic Care
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-3 py-1 text-muted-foreground">
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300" aria-hidden />
              Use Live API (FALSE)
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1 text-muted-foreground">
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300" aria-hidden />
              Show Advanced Metrics (FALSE)
            </span>
          </div>
        </div>
      </header>
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="hidden md:flex w-20 flex-col items-center gap-6 border-r bg-white/30 backdrop-blur py-6">
          <div className="h-10 w-10 rounded-xl bg-indigo-500 text-white grid place-content-center font-semibold">＋</div>
          <nav className="flex flex-col items-center gap-4 text-muted-foreground">
            <button onClick={() => go("dashboard")} aria-label="Dashboard" className={`grid h-10 w-10 place-content-center rounded-xl transition-colors ${tab==='dashboard' ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200'}`}>🏥</button>
            <button onClick={() => go("patients")} aria-label="Patients" className={`grid h-10 w-10 place-content-center rounded-xl transition-colors ${tab==='patients' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}>👥</button>
            <button onClick={() => go("vitals")} aria-label="Vitals & Labs" className={`grid h-10 w-10 place-content-center rounded-xl transition-colors ${tab==='vitals' ? 'bg-sky-600 text-white' : 'bg-sky-100 text-sky-700 hover:bg-sky-200'}`}>📈</button>
            <button onClick={() => go("settings")} aria-label="Settings" className={`grid h-10 w-10 place-content-center rounded-xl transition-colors ${tab==='settings' ? 'bg-rose-600 text-white' : 'bg-rose-100 text-rose-700 hover:bg-rose-200'}`}>⚙️</button>
          </nav>
        </aside>
        {/* Main content */}
        <main className="flex-1">
          <div className="container mx-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
          </div>
        </main>
      </div>
      <footer className="border-t bg-white/70">
        <div className="container mx-auto p-4 text-xs text-muted-foreground">
          Synthetic demo • Replace with your API later
        </div>
      </footer>
    </div>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Index />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
