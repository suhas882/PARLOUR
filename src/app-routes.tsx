import NotFound from "@/components/NotFound";
import Index from "@/routes/index";
import ServicePage from "@/routes/services.$slug";

export const serviceRoutePath = "/services/:slug";
export const appRoutes = [
  { path: "/", element: <Index /> },
  { path: serviceRoutePath, element: <ServicePage /> },
  { path: "*", element: <NotFound /> },
];
