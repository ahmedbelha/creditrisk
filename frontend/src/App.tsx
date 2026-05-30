import { NavLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ToastProvider } from "./components/Toast";

// Import all page components
import AccountsPage from "./pages/AccountsPage";
import DashboardPage from "./pages/DashboardPage";
import LoansPage from "./pages/LoansPage";
import LeasingPage from "./pages/LeasingPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import TransactionsPage from "./pages/TransactionsPage";
import ClientPortalPage from "./pages/ClientPortalPage";
import AuthPage from "./pages/AuthPage";
import WorkspacePage from "./pages/WorkspacePage";
import ProfilePage from "./pages/ProfilePage";
import DocumentsPage from "./pages/DocumentsPage";
import NotificationsPage from "./pages/NotificationsPage";
import SettingsPage from "./pages/SettingsPage";
import HomePage from "./pages/HomePage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import SupportPage from "./pages/SupportPage";
import AdminSupportPage from "./pages/AdminSupportPage";

// Import services
import authService from "./services/authService";

// Auth Context
interface User {
  id?: number;
  name?: string;
  email?: string;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  session: any;
  loading: boolean;
  login: (credentials: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("compass_auth_user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
    }
    setLoading(false);
  }, []);

  const login = async (credentials: { email: string; password: string }) => {
    try {
      const data = await authService.login(credentials);
      
      const newUser = { 
        id: data.id, 
        name: data.name,
        email: data.email,
        role: data.role
      };
      const newSession = { token: data.token };
      
      setUser(newUser);
      setSession(newSession);
      localStorage.setItem("compass_auth_user", JSON.stringify(newUser));
      localStorage.setItem("compass_auth_token", newSession.token);
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const register = async (data: any) => {
    try {
      await authService.register(data);
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setSession(null);
    localStorage.removeItem("compass_auth_user");
    localStorage.removeItem("compass_auth_token");
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

// Protected Route Component
function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: string }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;

  return <>{children}</>;
}

const clientNavigation = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/accounts", label: "Accounts" },
  { to: "/loans", label: "Loans" },
  { to: "/leasing", label: "Leasing" },
  { to: "/transactions", label: "Transactions" },
  { to: "/support", label: "Support" },
  { to: "/documents", label: "Documents" },
  { to: "/notifications", label: "Notifications" }
];

const adminNavigation = [
  { to: "/admin", label: "Control Room" },
  { to: "/admin/support", label: "Support Desk" },
  { to: "/workspace", label: "Workspace" },
  { to: "/notifications", label: "Notifications" }
];

function formatUserLabel(user: User | null) {
  if (!user) return "Guest";
  return user.name?.trim() || user.email?.split("@")[0] || "Client";
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "CB";
}

// AppFrame Component
function AppFrame({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = useMemo(() => (user?.role === "ADMIN" ? adminNavigation : clientNavigation), [user?.role]);
  const userLabel = formatUserLabel(user);
  const userInitials = getInitials(userLabel);

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to={user?.role === "ADMIN" ? "/admin" : "/dashboard"} className="brand" aria-label="Compass Bank">
          <span className="brand-icon" aria-hidden="true">
            <img src="/compass-logo.svg" alt="" className="compass-logo-svg" />
          </span>
          <span>
            <strong>Compass Bank</strong>
            <small>Demo banking platform</small>
          </span>
        </NavLink>

        <nav className="topnav-links" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="topbar-actions">
          <div className="topbar-status">
            <span className="status-dot" />
            <span>{user?.role === "ADMIN" ? "Operations live" : "Portfolio synced"}</span>
          </div>

          <button type="button" className="topbar-profile" onClick={() => navigate("/profile")}>
            <span className="topbar-avatar">{userInitials}</span>
            <span className="topbar-usercopy">
              <strong>{userLabel}</strong>
              <small>{user?.role === "ADMIN" ? "Executive access" : "Premium client"}</small>
            </span>
          </button>

          <button
            type="button"
            className="topbar-logout"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="app-content">{children}</main>
    </div>
  );
}

// Routes Component
function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0f172a" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
          <div style={{ width: "48px", height: "48px", border: "4px solid rgba(14, 165, 233, 0.2)", borderTop: "4px solid #0ea5e9", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
          <p style={{ color: "rgba(255, 255, 255, 0.6)" }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/home" element={<Navigate to="/" replace />} />

      {/* Protected Client Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppFrame>
              <DashboardPage />
            </AppFrame>
          </ProtectedRoute>
        }
      />
      <Route
        path="/accounts"
        element={
          <ProtectedRoute>
            <AppFrame>
              <AccountsPage />
            </AppFrame>
          </ProtectedRoute>
        }
      />
      <Route
        path="/leasing"
        element={
          <ProtectedRoute>
            <AppFrame>
              <LeasingPage />
            </AppFrame>
          </ProtectedRoute>
        }
      />
      <Route
        path="/loans"
        element={
          <ProtectedRoute>
            <AppFrame>
              <LoansPage />
            </AppFrame>
          </ProtectedRoute>
        }
      />
      <Route
        path="/transactions"
        element={
          <ProtectedRoute>
            <AppFrame>
              <TransactionsPage />
            </AppFrame>
          </ProtectedRoute>
        }
      />
      <Route
        path="/documents"
        element={
          <ProtectedRoute>
            <AppFrame>
              <DocumentsPage />
            </AppFrame>
          </ProtectedRoute>
        }
      />
      <Route
        path="/support"
        element={
          <ProtectedRoute>
            <AppFrame>
              <SupportPage />
            </AppFrame>
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <AppFrame>
              <NotificationsPage />
            </AppFrame>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <AppFrame>
              <ProfilePage />
            </AppFrame>
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <AppFrame>
              <SettingsPage />
            </AppFrame>
          </ProtectedRoute>
        }
      />
      <Route
        path="/workspace"
        element={
          <ProtectedRoute>
            <AppFrame>
              <WorkspacePage />
            </AppFrame>
          </ProtectedRoute>
        }
      />
      <Route path="/clients/:id" element={<ClientPortalPage />} />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="ADMIN">
            <AppFrame>
              <AdminDashboardPage />
            </AppFrame>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/support"
        element={
          <ProtectedRoute role="ADMIN">
            <AppFrame>
              <AdminSupportPage />
            </AppFrame>
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

// Main App Component
export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ToastProvider>
  );
}
