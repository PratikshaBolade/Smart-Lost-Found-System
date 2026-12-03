import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/layout/AdminLayout.jsx";
import api from "../../services/api.js";

function ClaimStatusBadge({ status }) {
  const styles = {
    PENDING: "bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30",
    APPROVED: "bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-400/30",
    REJECTED: "bg-red-400/15 text-red-300 ring-1 ring-red-400/30",
    COMPLETED: "bg-blue-400/15 text-blue-300 ring-1 ring-blue-400/30",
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

export default function AdminClaims({ user, onLogout }) {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadClaims = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/claims");
      setClaims(response.data.claims || []);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load claims.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClaims();
  }, []);

  const updateClaimStatus = async (claimId, status) => {
    const isApprove = status === "APPROVED";

    const confirmed = window.confirm(
      isApprove
        ? "Approve this ownership claim? The claimant will receive the collection-point details."
        : "Reject this ownership claim?",
    );

    if (!confirmed) return;

    try {
      setUpdatingId(claimId);
      setError("");
      setMessage("");

      const response = await api.put(`/claims/${claimId}`, { status });

      setClaims((currentClaims) =>
        currentClaims.map((claim) =>
          claim.id === claimId
            ? { ...claim, status: response.data.claim.status }
            : claim,
        ),
      );

      if (status === "APPROVED") {
        setMessage(
          `Claim #${claimId} approved. The claimant can now see collection-point details in My Claims.`,
        );
      } else {
        setMessage(`Claim #${claimId} rejected.`);
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Could not update the claim. Please try again.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AdminLayout user={user} onLogout={onLogout}>
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
          Ownership verification
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white">Review Claims</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
          Compare the matching evidence with the claimant’s private verification
          details. Approve only when ownership is reasonably confirmed.
        </p>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {message && (
        <div className="mb-5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
          {message}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
          Loading claims...
        </div>
      ) : claims.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <p className="text-lg font-semibold text-white">
            No claims submitted
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Ownership claims will appear here after a user selects a possible
            match and submits verification details.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {claims.map((claim) => (
            <article
              key={claim.id}
              className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900"
            >
              <div className="flex flex-col gap-4 border-b border-slate-800 p-5 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-lg font-semibold text-white">
                      Claim #{claim.id}
                    </h2>
                    <ClaimStatusBadge status={claim.status} />
                  </div>

                  <p className="mt-2 text-sm text-slate-400">
                    Submitted by User #{claim.claimant_id} on{" "}
                    {new Date(claim.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Match confidence
                  </p>
                  <p className="mt-1 text-2xl font-bold text-emerald-300">
                    {claim.match_score ?? 0}%
                  </p>
                </div>
              </div>

              <div className="grid gap-5 p-5 lg:grid-cols-2">
                <section className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Related match evidence
                  </p>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-red-300">
                        Lost item
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {claim.lost_item_name ||
                          `Lost Item #${claim.lost_item_id}`}
                      </p>
                      <Link
                        to={`/items/${claim.lost_item_id}`}
                        className="mt-2 inline-block text-xs text-slate-400 hover:text-emerald-300"
                      >
                        View report →
                      </Link>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-emerald-300">
                        Found item
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {claim.found_item_name ||
                          `Found Item #${claim.found_item_id}`}
                      </p>
                      <Link
                        to={`/items/${claim.found_item_id}`}
                        className="mt-2 inline-block text-xs text-slate-400 hover:text-emerald-300"
                      >
                        View report →
                      </Link>
                    </div>
                  </div>

                  <Link
                    to={`/admin/matches/${claim.match_id}`}
                    className="mt-5 inline-flex rounded-lg border border-slate-700 px-3 py-2 text-sm font-semibold text-slate-300 transition hover:border-emerald-400/60 hover:text-emerald-300"
                  >
                    Open full match evidence →
                  </Link>
                </section>

                <section className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Private ownership verification
                  </p>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-200">
                    {claim.verification_details ||
                      "No verification details were provided."}
                  </p>

                  <p className="mt-4 border-t border-amber-400/15 pt-3 text-xs leading-5 text-slate-500">
                    Approve only if these private details reasonably prove that
                    the claimant owns the item.
                  </p>
                </section>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-slate-800 bg-slate-950/50 px-5 py-4">
                {claim.status === "PENDING" && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateClaimStatus(claim.id, "APPROVED")}
                      disabled={updatingId === claim.id}
                      className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingId === claim.id
                        ? "Updating..."
                        : "Approve Claim"}
                    </button>

                    <button
                      type="button"
                      onClick={() => updateClaimStatus(claim.id, "REJECTED")}
                      disabled={updatingId === claim.id}
                      className="rounded-lg border border-red-400/50 px-4 py-2 text-sm font-bold text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Reject Claim
                    </button>
                  </>
                )}

                {claim.status === "APPROVED" && (
                  <span className="text-sm font-medium text-emerald-300">
                    Approved — collection details are now available to the
                    claimant.
                  </span>
                )}

                {claim.status === "REJECTED" && (
                  <span className="text-sm font-medium text-red-300">
                    This claim has been rejected.
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
