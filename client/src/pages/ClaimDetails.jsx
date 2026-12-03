import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";
import { claimService } from "../services/claimService.js";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";

function ClaimStatusBadge({ status }) {
  const styles = {
    PENDING: "bg-amber-100 text-amber-800",
    APPROVED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
    COMPLETED: "bg-blue-100 text-blue-800",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
        styles[status] || "bg-gray-100 text-gray-800"
      }`}
    >
      {status}
    </span>
  );
}

function formatDate(dateValue) {
  if (!dateValue) return "Not available";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return String(dateValue);
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function ClaimDetails({ user, onLogout }) {
  const { id } = useParams();
  const { logout } = useAuth();

  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadClaim = async () => {
      try {
        setLoading(true);
        setError("");

        const claimData = await claimService.getClaimById(id);
        setClaim(claimData);
      } catch (err) {
        setError(
          err.response?.data?.error ||
            "Unable to load claim details. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadClaim();
  }, [id]);

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }

    logout();
  };

  if (loading) {
    return (
      <DashboardLayout user={user} onLogout={handleLogout}>
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-600">
          Loading claim details...
        </div>
      </DashboardLayout>
    );
  }

  if (error || !claim) {
    return (
      <DashboardLayout user={user} onLogout={handleLogout}>
        <div className="mb-4">
          <Link
            to="/claims"
            className="text-sm font-semibold text-indigo-600 hover:underline"
          >
            ← Back to My Claims
          </Link>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error || "Claim not found."}
        </div>
      </DashboardLayout>
    );
  }

  const isClaimant = Number(claim.claimant_id) === Number(user?.id);

  const canShowCollectionInfo =
    claim.status === "APPROVED" || claim.status === "COMPLETED";

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="mb-5">
        <Link
          to="/claims"
          className="text-sm font-semibold text-indigo-600 hover:underline"
        >
          ← Back to My Claims
        </Link>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
            Item recovery request
          </p>

          <h1 className="mt-2 text-2xl font-bold text-gray-900">
            Claim #{claim.id}
          </h1>

          <p className="mt-1 text-sm text-gray-600">
            Track your ownership request and collection instructions.
          </p>
        </div>

        <ClaimStatusBadge status={claim.status} />
      </div>

      {!isClaimant && user?.role !== "admin" && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          You are not the claimant for this request. Some information may be
          restricted.
        </div>
      )}

      {/* Main claim information */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">Claim Summary</h2>
            <p className="mt-1 text-sm text-gray-500">
              Submitted on {formatDate(claim.created_at)}
            </p>
          </div>

          {claim.match_score !== undefined && claim.match_score !== null && (
            <div className="rounded-lg bg-indigo-50 px-3 py-2 text-right">
              <p className="text-[11px] font-bold uppercase tracking-wide text-indigo-500">
                Match confidence
              </p>
              <p className="mt-1 text-lg font-bold text-indigo-700">
                {claim.match_score}%
              </p>
            </div>
          )}
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="rounded-lg border border-red-100 bg-red-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-red-600">
              Lost Item Report
            </p>

            <p className="mt-2 text-base font-semibold text-gray-900">
              {claim.lost_item_name || `Lost Item #${claim.lost_item_id}`}
            </p>

            {claim.lost_item_id && (
              <Link
                to={`/items/${claim.lost_item_id}`}
                className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:underline"
              >
                View lost item details →
              </Link>
            )}
          </div>

          <div className="rounded-lg border border-green-100 bg-green-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-green-700">
              Found Item Report
            </p>

            <p className="mt-2 text-base font-semibold text-gray-900">
              {claim.found_item_name || `Found Item #${claim.found_item_id}`}
            </p>

            {claim.found_item_id && (
              <Link
                to={`/items/${claim.found_item_id}`}
                className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:underline"
              >
                View found item details →
              </Link>
            )}
          </div>
        </div>

        {claim.match_reason && (
          <div className="mt-5 rounded-lg border border-indigo-100 bg-indigo-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">
              Why this was matched
            </p>
            <p className="mt-2 text-sm leading-6 text-indigo-900">
              {claim.match_reason}
            </p>
          </div>
        )}
      </section>

      {/* Student verification details */}
      <section className="mt-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-gray-900">
          Your Verification Details
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          These private details were submitted for ownership verification.
        </p>

        <div className="mt-4 rounded-lg border border-amber-100 bg-amber-50 p-4">
          <p className="whitespace-pre-wrap text-sm leading-6 text-gray-800">
            {claim.verification_details ||
              "No verification details were submitted."}
          </p>
        </div>
      </section>

      {/* Pending claim message */}
      {claim.status === "PENDING" && (
        <section className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="text-base font-bold text-amber-900">
            Your claim is under review
          </h2>

          <p className="mt-2 text-sm leading-6 text-amber-800">
            The admin is reviewing the system match evidence and your private
            ownership details. You will receive collection information after the
            claim is approved.
          </p>
        </section>
      )}

      {/* Approved / completed: collection details */}
      {canShowCollectionInfo && (
        <section className="mt-6 overflow-hidden rounded-xl border border-green-200 bg-white shadow-sm">
          <div className="border-b border-green-200 bg-green-50 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-600 text-lg font-bold text-white">
                ✓
              </div>

              <div>
                <h2 className="text-lg font-bold text-green-900">
                  Claim Approved — Item Ready for Collection
                </h2>

                <p className="mt-1 text-sm text-green-800">
                  Your ownership claim has been verified. Visit the collection
                  point below to receive your item.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                Collection Point
              </p>

              <p className="mt-2 text-base font-bold text-gray-900">
                College Security Office
              </p>

              <p className="mt-1 text-sm text-gray-700">
                Main Building, Reception Desk
              </p>
            </div>

            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                Collection Hours
              </p>

              <p className="mt-2 text-base font-bold text-gray-900">
                10:00 AM – 5:00 PM
              </p>

              <p className="mt-1 text-sm text-gray-700">
                Monday to Saturday, excluding holidays
              </p>
            </div>

            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                Claim Reference
              </p>

              <p className="mt-2 text-base font-bold text-gray-900">
                Claim #{claim.id}
              </p>

              <p className="mt-1 text-sm text-gray-700">
                Give this reference number to the Security Office.
              </p>
            </div>

            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                What You Must Carry
              </p>

              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-gray-700">
                <li>Your college identity card</li>
                <li>Your claim reference number</li>
                <li>Any additional proof requested by security staff</li>
              </ul>
            </div>
          </div>

          {claim.status === "COMPLETED" && (
            <div className="border-t border-blue-100 bg-blue-50 px-5 py-4">
              <p className="text-sm font-semibold text-blue-900">
                Item handover completed
              </p>
              <p className="mt-1 text-sm text-blue-800">
                The admin has marked this claim as completed. If you have not
                received the item, contact the College Security Office.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Rejected claim */}
      {claim.status === "REJECTED" && (
        <section className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5">
          <h2 className="text-base font-bold text-red-900">Claim Rejected</h2>

          <p className="mt-2 text-sm leading-6 text-red-800">
            Your claim was not approved because the provided ownership details
            could not be sufficiently verified against the matched item. If you
            believe this is incorrect, contact the College Security Office.
          </p>
        </section>
      )}

      {/* Page actions */}
      <div className="mt-6 flex flex-wrap gap-3">
        {claim.match_id && (
          <Link
            to={`/matches/${claim.match_id}`}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            View Match Details
          </Link>
        )}

        <Link
          to="/claims"
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          Back to My Claims
        </Link>
      </div>
    </DashboardLayout>
  );
}
