import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";
import { matchService } from "../services/matchService.js";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";

function StatusBadge({ status }) {
  const styles = {
    PENDING: "bg-yellow-100 text-yellow-800",
    ACCEPTED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
    CLAIMED: "bg-indigo-100 text-indigo-800",
    CLOSED: "bg-gray-100 text-gray-800",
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

function ClaimStatusBadge({ status }) {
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

export default function MatchDetails({ user, onLogout }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [match, setMatch] = useState(null);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadMatch = async () => {
      setLoading(true);
      setError("");
      try {
        const [matchData, claimsData] = await Promise.all([
          matchService.getMatchById(id),
          matchService.getClaimsByMatch(id),
        ]);
        setMatch(matchData);
        setClaims(claimsData);
      } catch (err) {
        setError("Failed to load match details.");
      } finally {
        setLoading(false);
      }
    };
    loadMatch();
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout user={user} onLogout={logout}>
        <div className="text-sm text-gray-600">Loading match details...</div>
      </DashboardLayout>
    );
  }

  if (error || !match) {
    return (
      <DashboardLayout user={user} onLogout={logout}>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error || "Match not found."}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="mb-4">
        <Link
          to="/matches"
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          ← Back to Matches
        </Link>
      </div>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Match Details</h1>
        <p className="mt-1 text-sm text-gray-600">
          Review the matched items and related claims.
        </p>
      </div>

      {/* Match summary */}
      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <div className="text-xs font-medium text-gray-500">Lost Item</div>
            <Link
              to={`/items/${match.lost_item_id}`}
              className="text-sm font-semibold text-indigo-600 hover:underline"
            >
              {match.lost_item_name}
            </Link>
            <div className="mt-1 text-xs text-gray-500">
              ID: #{match.lost_item_id}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-gray-500">Found Item</div>
            <Link
              to={`/items/${match.found_item_id}`}
              className="text-sm font-semibold text-indigo-600 hover:underline"
            >
              {match.found_item_name}
            </Link>
            <div className="mt-1 text-xs text-gray-500">
              ID: #{match.found_item_id}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-gray-500">Match Score</div>
            <div className="text-base font-bold text-indigo-700">
              {match.match_score}%
            </div>
            <div className="mt-1 text-xs text-gray-500">
              {match.match_reason}
            </div>
            <div className="mt-2">
              <StatusBadge status={match.status} />
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          to={`/create-claim/${match.id}`}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Create Claim
        </Link>
      </div>

      {/* Claims list */}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-gray-900">Claims</h2>

        {claims.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-600">
            No claims have been created for this match yet.
          </div>
        ) : (
          <div className="space-y-4">
            {claims.map((c) => (
              <div
                key={c.id}
                className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm"
              >
                <div className="grid gap-4 p-4 sm:grid-cols-3">
                  <div>
                    <div className="text-xs font-medium text-gray-500">
                      Claimant
                    </div>
                    <div className="text-sm font-semibold text-gray-900">
                      User #{c.claimant_id}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-gray-500">
                      Status
                    </div>
                    <div className="mt-1">
                      <ClaimStatusBadge status={c.status} />
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-gray-500">
                      Created
                    </div>
                    <div className="text-sm text-gray-900">
                      {new Date(c.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 bg-gray-50 px-4 py-3">
                  <div className="text-xs font-medium text-gray-500">
                    Verification Details
                  </div>
                  <p className="mt-1 text-sm text-gray-800">
                    {c.verification_details}
                  </p>
                </div>

                <div className="border-t border-gray-200 bg-gray-50 px-4 py-2">
                  <Link
                    to={`/claims/${c.id}`}
                    className="text-xs font-medium text-indigo-600 hover:underline"
                  >
                    View full claim details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
