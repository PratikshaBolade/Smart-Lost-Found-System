import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";
import { matchService } from "../services/matchService.js";
import { claimService } from "../services/claimService.js";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";

export default function CreateClaim({ user, onLogout }) {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [match, setMatch] = useState(null);
  const [verification_details, setVerificationDetails] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadMatch = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await matchService.getMatchById(matchId);
        setMatch(data);
      } catch (err) {
        setError("Failed to load match details.");
      } finally {
        setLoading(false);
      }
    };
    loadMatch();
  }, [matchId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitLoading(true);

    try {
      await claimService.createClaim(matchId, verification_details);
      setSuccess("Claim submitted successfully.");
      setTimeout(() => {
        navigate("/claims");
      }, 1000);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Failed to create claim. Please try again.",
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout user={user} onLogout={logout}>
        <div className="text-sm text-gray-600">Loading match details...</div>
      </DashboardLayout>
    );
  }

  if (error && !match) {
    return (
      <DashboardLayout user={user} onLogout={logout}>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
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
        <h1 className="text-2xl font-bold text-gray-900">Create Claim</h1>
        <p className="mt-1 text-sm text-gray-600">
          Provide details to prove that this item belongs to you.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Match summary */}
      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <div className="text-xs font-medium text-gray-500">Lost Item</div>
            <div className="text-sm font-semibold text-gray-900">
              {match.lost_item_name}
            </div>
            <div className="text-xs text-gray-500">
              ID: #{match.lost_item_id}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-gray-500">Found Item</div>
            <div className="text-sm font-semibold text-gray-900">
              {match.found_item_name}
            </div>
            <div className="text-xs text-gray-500">
              ID: #{match.found_item_id}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-gray-500">Match Score</div>
            <div className="text-base font-bold text-indigo-700">
              {match.match_score}%
            </div>
            <div className="text-xs text-gray-500">{match.match_reason}</div>
          </div>
        </div>
      </div>

      {/* Claim form */}
      <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Verification Details
          </label>
          <textarea
            value={verification_details}
            onChange={(e) => setVerificationDetails(e.target.value)}
            rows={6}
            required
            placeholder="Describe unique details about the item that only the owner would know (e.g., contents, marks, color pattern, stickers, etc.)"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <div className="mt-1 text-xs text-gray-500">
            This information will be reviewed by the finder/admin before
            approving your claim.
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitLoading || !verification_details.trim()}
            className="rounded-md bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitLoading ? "Submitting Claim..." : "Submit Claim"}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
