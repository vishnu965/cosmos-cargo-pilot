
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CargoProvider } from "./context/CargoContext";
import Index from "./pages/Index";
import InventoryPage from "./pages/InventoryPage";
import SearchPage from "./pages/SearchPage";
import WastePage from "./pages/WastePage";
import LogsPage from "./pages/LogsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CargoProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/waste" element={<WastePage />} />
            <Route path="/logs" element={<LogsPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </CargoProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
