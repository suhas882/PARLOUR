import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, useRoutes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { appRoutes } from "./app-routes";

const queryClient = new QueryClient();

function AppRoutes() {
  return useRoutes(appRoutes);
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppRoutes />
        <Toaster position="top-center" />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
