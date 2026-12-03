import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";
import { claimService } from "../services/claimService.js";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";

function StatusBadge({ status }) {
  const styles = {
    PENDING: "bg-yellow-100 text-yellow-800",
    APPROVED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
    COMPLETED: "bg-gray-100 text-gray-800",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        styles[status] || "bg-gray-100 text-gray-800"
      }`}
    >
      {status}
    </span>
  );
}

export default function Claims({ user, onLogout }) {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { logout } = useAuth();

  useEffect(() => {
    const loadClaims = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await claimService.getMyClaims();
        setClaims(data);
      } catch (err) {
        setError("Failed to load claims.");
      } finally {
        setLoading(false);
      }
    };
    loadClaims();
  }, []);

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Claims</h1>
        <p className="mt-1 text-sm text-gray-600">
          Track the status of your claims for matched items.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-gray-600">Loading claims...</div>
      ) : claims.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-600">
          You have not created any claims yet.
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map((c) => (
            <div
              key={c.id}
              className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"
            >
              <div className="grid gap-4 p-4 sm:grid-cols-3">
                {/* Lost item */}
                <div>
                  <div className="text-xs font-medium text-gray-500">
                    Lost Item
                  </div>
                  <Link
                    to={`/items/${c.lost_item_id}`}
                    className="text-sm font-semibold text-indigo-600 hover:underline"
                  >
                    {c.lost_item_name}
                  </Link>
                  <div className="mt-1 text-xs text-gray-500">
                    ID: #{c.lost_item_id}
                  </div>
                </div>

                {/* Found item */}
                <div>
                  <div className="text-xs font-medium text-gray-500">
                    Found Item
                  </div>
                  <Link
                    to={`/items/${c.found_item_id}`}
                    className="text-sm font-semibold text-indigo-600 hover:underline"
                  >
                    {c.found_item_name}
                  </Link>
                  <div className="mt-1 text-xs text-gray-500">
                    ID: #{c.found_item_id}
                  </div>
                </div>

                {/* Claim info */}
                <div>
                  <div className="text-xs font-medium text-gray-500">
                    Claim Status
                  </div>
                  <div className="mt-1">
                    <StatusBadge status={c.status} />
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    Match Score:{" "}
                    <span className="font-medium text-gray-800">
                      {c.match_score}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 bg-gray-50 px-4 py-2">
                <div className="flex items-center justify-between">
                  <div className="text-xs text-gray-600">
                    Created: {new Date(c.created_at).toLocaleDateString()}
                  </div>
                  <Link
                    to={`/claims/${c.id}`}
                    className="text-xs font-medium text-indigo-600 hover:underline"
                  >
                    View claim details →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
