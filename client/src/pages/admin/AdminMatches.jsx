import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/layout/AdminLayout.jsx";
import api from "../../services/api.js";

function MatchStatusBadge({ status }) {
  const styles = {
    PENDING: "bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30",
    ACCEPTED: "bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/30",
    REJECTED: "bg-red-400/15 text-red-300 ring-1 ring-red-400/30",
    CLAIMED: "bg-blue-400/15 text-blue-300 ring-1 ring-blue-400/30",
    CLOSED: "bg-slate-700 text-slate-300 ring-1 ring-slate-600",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
        styles[status] || styles.PENDING
      }`}
    >
      {status}
    </span>
  );
}

function ScoreBadge({ score }) {
  let colorClass = "text-red-300 bg-red-400/10 ring-red-400/30";

  if (Number(score) >= 80) {
    colorClass = "text-emerald-300 bg-emerald-400/10 ring-emerald-400/30";
  } else if (Number(score) >= 60) {
    colorClass = "text-amber-300 bg-amber-400/10 ring-amber-400/30";
  }

  return (
    <span
      className={`inline-flex rounded-lg px-2.5 py-1 text-sm font-bold ring-1 ${colorClass}`}
    >
      {score}%
    </span>
  );
}

export default function AdminMatches({ user, onLogout }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadMatches = async () => {
      try {
        const response = await api.get("/admin/matches");
        setMatches(response.data.matches || []);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load matches.");
      } finally {
        setLoading(false);
      }
    };

    loadMatches();
  }, []);

  return (
    <AdminLayout user={user} onLogout={onLogout}>
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
          Matching engine
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white">Review Matches</h1>
        <p className="mt-2 text-sm text-slate-400">
          Review automated lost-and-found matches before verifying ownership
          claims.
        </p>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
          Loading matches...
        </div>
      ) : matches.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <p className="text-lg font-semibold text-white">
            No matches available
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Matches will appear here when the system identifies possible lost
            and found item pairs.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {matches.map((match) => (
            <div
              key={match.id}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700"
            >
              <div className="grid gap-5 lg:grid-cols-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-red-300">
                    Lost report
                  </p>
                  <p className="mt-2 text-base font-semibold text-white">
                    {match.lost_item_name || `Lost Item #${match.lost_item_id}`}
                  </p>
                  <Link
                    to={`/items/${match.lost_item_id}`}
                    className="mt-2 inline-block text-xs font-semibold text-slate-400 hover:text-emerald-300"
                  >
                    View lost report →
                  </Link>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    Found report
                  </p>
                  <p className="mt-2 text-base font-semibold text-white">
                    {match.found_item_name ||
                      `Found Item #${match.found_item_id}`}
                  </p>
                  <Link
                    to={`/items/${match.found_item_id}`}
                    className="mt-2 inline-block text-xs font-semibold text-slate-400 hover:text-emerald-300"
                  >
                    View found report →
                  </Link>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Confidence score
                  </p>
                  <div className="mt-2">
                    <ScoreBadge score={match.match_score} />
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-400"
                      style={{ width: `${Math.min(match.match_score, 100)}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-col items-start lg:items-end">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Current state
                  </p>
                  <div className="mt-2">
                    <MatchStatusBadge status={match.status} />
                  </div>

                  <Link
                    to={`/admin/matches/${match.id}`}
                    className="rounded-lg border border-indigo-300 bg-white px-3 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
                  >
                    Review Evidence
                  </Link>
                </div>
              </div>

              {match.match_reason && (
                <div className="mt-5 border-t border-slate-800 pt-4">
                  <p className="text-xs font-bold text-slate-500">
                    MATCHING EXPLANATION
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    {match.match_reason}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
