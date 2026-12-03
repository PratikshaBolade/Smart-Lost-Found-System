import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.jsx";
import AdminLayout from "../../components/layout/AdminLayout.jsx";
import api from "../../services/api.js";

export default function AdminDashboard({ user, onLogout }) {
  const { logout } = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/admin/stats");
        setStats(res.data.stats);
      } catch (err) {
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <AdminLayout user={user} onLogout={logout}>
        <div className="text-sm text-gray-600">Loading dashboard...</div>
      </AdminLayout>
    );
  }

  if (error || !stats) {
    return (
      <AdminLayout user={user} onLogout={logout}>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error || "Failed to load dashboard."}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout user={user} onLogout={logout}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Monitor matches and claims for item recovery.
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Matches" value={stats.totalMatches} />
        <StatCard label="Total Claims" value={stats.totalClaims} />
        <StatCard label="Recovered Items" value={stats.totalRecovered} />
      </div>

      {/* Quick actions */}
      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold text-gray-900">
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/matches"
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            View All Matches
          </Link>
          <Link
            to="/admin/claims"
            className="rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            Review Claims
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="text-xs font-medium text-gray-500">{label}</div>
      <div className="mt-1 text-2xl font-bold text-gray-900">{value}</div>
    </div>
  );
}
