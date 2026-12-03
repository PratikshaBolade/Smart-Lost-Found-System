import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./hooks/useAuth.jsx";

// Public pages
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

// User pages
import Dashboard from "./pages/Dashboard.jsx";
import LostItems from "./pages/LostItems.jsx";
import FoundItems from "./pages/FoundItems.jsx";
import ReportLost from "./pages/ReportLost.jsx";
import ReportFound from "./pages/ReportFound.jsx";
import ItemDetails from "./pages/ItemDetails.jsx";
import Matches from "./pages/Matches.jsx";
import MatchDetails from "./pages/MatchDetails.jsx";
import Claims from "./pages/Claims.jsx";
import CreateClaim from "./pages/CreateClaim.jsx";
import ClaimDetails from "./pages/ClaimDetails.jsx";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminUsers from "./pages/admin/AdminUsers.jsx";
import AdminItems from "./pages/admin/AdminItems.jsx";
import AdminMatches from "./pages/admin/AdminMatches.jsx";
import AdminClaims from "./pages/admin/AdminClaims.jsx";
import AdminCollectionPoints from "./pages/admin/AdminCollectionPoints.jsx";
import AdminMatchDetails from "./pages/admin/AdminMatchDetails.jsx";

function getDashboardPath(user) {
  return user?.role === "admin" ? "/admin/matches" : "/dashboard";
}

// Loading screen while AuthContext checks localStorage / token
function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        <p className="mt-3 text-sm text-gray-600">Loading SmartFind...</p>
      </div>
    </div>
  );
}

// Protect routes that require a logged-in account
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Prevent logged-in users from opening Home, Login, or Register pages
function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (user) {
    return <Navigate to={getDashboardPath(user)} replace />;
  }

  return children;
}

// Protect admin pages from regular users
function AdminRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default function App() {
  const { user, logout, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <Routes>
      {/* ==================== Public routes ==================== */}

      <Route
        path="/"
        element={
          <PublicOnlyRoute>
            <Home />
          </PublicOnlyRoute>
        }
      />

      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />

      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <Register />
          </PublicOnlyRoute>
        }
      />

      {/* ==================== User routes ==================== */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/lost-items"
        element={
          <ProtectedRoute>
            <LostItems user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/found-items"
        element={
          <ProtectedRoute>
            <FoundItems user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/report-lost"
        element={
          <ProtectedRoute>
            <ReportLost user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/report-found"
        element={
          <ProtectedRoute>
            <ReportFound user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/items/:id"
        element={
          <ProtectedRoute>
            <ItemDetails user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/matches"
        element={
          <ProtectedRoute>
            <Matches user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/matches/:id"
        element={
          <ProtectedRoute>
            <MatchDetails user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/claims"
        element={
          <ProtectedRoute>
            <Claims user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />

      <Route
        path="/create-claim/:matchId"
        element={
          <ProtectedRoute>
            <CreateClaim user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/claims/:id"
        element={
          <ProtectedRoute>
            <ClaimDetails user={user} onLogout={logout} />
          </ProtectedRoute>
        }
      />

      {/* ==================== Admin routes ==================== */}

      <Route
        path="/admin/dashboard"
        element={
          <AdminRoute>
            <AdminDashboard user={user} onLogout={logout} />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <AdminRoute>
            <AdminUsers user={user} onLogout={logout} />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/items"
        element={
          <AdminRoute>
            <AdminItems user={user} onLogout={logout} />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/matches"
        element={
          <AdminRoute>
            <AdminMatches user={user} onLogout={logout} />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/matches/:id"
        element={
          <AdminRoute>
            <AdminMatchDetails user={user} onLogout={logout} />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/claims"
        element={
          <AdminRoute>
            <AdminClaims user={user} onLogout={logout} />
          </AdminRoute>
        }
      />

      <Route
        path="/admin/collection-points"
        element={
          <AdminRoute>
            <AdminCollectionPoints user={user} onLogout={logout} />
          </AdminRoute>
        }
      />

      {/* ==================== Invalid URL fallback ==================== */}

      <Route
        path="*"
        element={<Navigate to={user ? getDashboardPath(user) : "/"} replace />}
      />
    </Routes>
  );
}
