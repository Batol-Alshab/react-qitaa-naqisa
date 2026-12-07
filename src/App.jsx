import { useLocation } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";

function App() {
  const { pathname } = useLocation();
  const isAdminPreview =
    import.meta.env.DEV &&
    (pathname === "/admin-preview" || pathname.startsWith("/admin-preview/"));

  if (isAdminPreview) {
    return <AppRoutes />;
  }

  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;