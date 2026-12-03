import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";
import { matchService } from "../services/matchService.js";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function scoreColor(score) {
  if (score >= 80) return "text-green-700";
  if (score >= 60) return "text-yellow-700";
  return "text-red-700";
}

function scoreBarColor(score) {
  if (score >= 80) return "bg-green-500";
  if (score >= 60) return "bg-yellow-500";
  return "bg-red-500";
}

export default function Matches({ user, onLogout }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { logout } = useAuth();

  useEffect(() => {
    const loadMatches = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await matchService.getMyMatches();
        setMatches(data);
      } catch (err) {
        setError("Failed to load matches.");
      } finally {
        setLoading(false);
      }
    };
    loadMatches();
  }, []);

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Possible Matches</h1>
        <p className="mt-1 text-sm text-gray-600">
          Items that the system thinks may be related based on category,
          location, date, and description.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-gray-600">Loading matches...</div>
      ) : matches.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-600">
          No possible matches found yet.
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map((m) => {
            const lost = {
              id: m.lost_item_id,
              name: m.lost_item_name,
            };
            const found = {
              id: m.found_item_id,
              name: m.found_item_name,
            };

            return (
              <div
                key={m.id}
                className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"
              >
                <div className="grid gap-4 p-4 sm:grid-cols-3">
                  {/* Lost item */}
                  <div>
                    <div className="text-xs font-medium text-gray-500">
                      Lost Item
                    </div>
                    <Link
                      to={`/items/${lost.id}`}
                      className="text-sm font-semibold text-indigo-600 hover:underline"
                    >
                      {lost.name}
                    </Link>
                    <div className="mt-1 text-xs text-gray-500">
                      ID: #{lost.id}
                    </div>
                  </div>

                  {/* Found item */}
                  <div>
                    <div className="text-xs font-medium text-gray-500">
                      Found Item
                    </div>
                    <Link
                      to={`/items/${found.id}`}
                      className="text-sm font-semibold text-indigo-600 hover:underline"
                    >
                      {found.name}
                    </Link>
                    <div className="mt-1 text-xs text-gray-500">
                      ID: #{found.id}
                    </div>
                  </div>

                  {/* Match score */}
                  <div>
                    <div className="text-xs font-medium text-gray-500">
                      Match Score
                    </div>
                    <div
                      className={`text-base font-bold ${scoreColor(m.match_score)}`}
                    >
                      {m.match_score}%
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                      <div
                        className={`h-full ${scoreBarColor(m.match_score)}`}
                        style={{ width: `${m.match_score}%` }}
                      />
                    </div>
                    <div className="mt-1 text-[11px] text-gray-500">
                      {m.match_reason}
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 bg-gray-50 px-4 py-2">
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-gray-600">
                      Status:{" "}
                      <span className="font-medium text-gray-800">
                        {m.status}
                      </span>
                    </div>
                    <Link
                      to={`/matches/${m.id}`}
                      className="text-xs font-medium text-indigo-600 hover:underline"
                    >
                      View match details →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
