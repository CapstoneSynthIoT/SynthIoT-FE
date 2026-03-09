import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import ChangePassword from "./pages/ChangePassword";
import NotFound from "./pages/NotFound";
import HomePage from "./pages/HomePage";
import ProjectsPage from "./pages/ProjectsPage";
import ProfilePage from "./pages/ProfilePage";
import FeaturesPage from "./pages/FeaturesPage";
import EditProjectPage from "./pages/EditProjectPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import UnderConstruction from "./pages/UnderConstruction";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem("token");
  if (!token) {
    return <Navigate to="/signin" replace />;
  }
  return <>{children}</>;
};

const router = createBrowserRouter([
  { path: "/", element: <Index /> },
  { path: "/signin", element: <SignIn /> },
  { path: "/signup", element: <SignUp /> },
  { path: "/change-password", element: <ProtectedRoute><ChangePassword /></ProtectedRoute> },
  { path: "/home", element: <ProtectedRoute><HomePage /></ProtectedRoute> },
  { path: "/projects", element: <ProtectedRoute><ProjectsPage /></ProtectedRoute> },
  { path: "/profile", element: <ProtectedRoute><ProfilePage /></ProtectedRoute> },
  { path: "/features", element: <FeaturesPage /> },
  { path: "/projects/:id/edit", element: <ProtectedRoute><EditProjectPage /></ProtectedRoute> },
  { path: "/projects/:id/analytics", element: <ProtectedRoute><AnalyticsPage /></ProtectedRoute> },
  { path: "/under-construction", element: <UnderConstruction /> },
  { path: "*", element: <NotFound /> },
]);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <RouterProvider router={router} />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
