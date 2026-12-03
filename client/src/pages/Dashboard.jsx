import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";
import { itemService } from "../services/itemService.js";

function StatCard({ label, value, color, to, description }) {
  const colorStyles = {
    red: "border-red-100 bg-red-50 text-red-700",
    green: "border-green-100 bg-green-50 text-green-700",
    indigo: "border-indigo-100 bg-indigo-50 text-indigo-700",
    amber: "border-amber-100 bg-amber-50 text-amber-700",
  };

  return (
    <Link
      to={to}
      className={`block rounded-xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        colorStyles[color] || colorStyles.indigo
      }`}
    >
      <p className="text-sm font-semibold">{label}</p>

      <p className="mt-3 text-3xl font-bold">{value}</p>

      <p className="mt-2 text-xs opacity-80">{description}</p>

      <p className="mt-4 text-xs font-bold">View details →</p>
    </Link>
  );
}

export default function Dashboard({ user, onLogout }) {
  const { logout } = useAuth();

  const [stats, setStats] = useState({
    lostItems: 0,
    foundItems: 0,
    matches: 0,
    claims: 0,
    approvedClaims: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }

    logout();
  };

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const dashboardStats = await itemService.getDashboardStats();

        setStats({
          lostItems: dashboardStats.lostItems || 0,
          foundItems: dashboardStats.foundItems || 0,
          matches: dashboardStats.matches || 0,
          claims: dashboardStats.claims || 0,
          approvedClaims: dashboardStats.approvedClaims || 0,
        });
      } catch (err) {
        setError(
          err.response?.data?.error ||
            "Unable to load dashboard data. Please refresh the page.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
            Student Dashboard
          </p>

          <h1 className="mt-2 text-2xl font-bold text-gray-900">
            Welcome back, {user?.name || "Student"}!
          </h1>

          <p className="mt-1 text-sm text-gray-600">
            Track your lost reports, found reports, matches, and claims in one
            place.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/report-lost"
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Report Lost Item
          </Link>

          <Link
            to="/report-found"
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            Report Found Item
          </Link>
        </div>
      </div>

      {loading && (
        <div className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-600">
          Loading your dashboard...
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Lost Items"
              value={stats.lostItems}
              color="red"
              to="/lost-items"
              description="Items you reported as lost"
            />

            <StatCard
              label="Found Items"
              value={stats.foundItems}
              color="green"
              to="/found-items"
              description="Items you reported as found"
            />

            <StatCard
              label="Possible Matches"
              value={stats.matches}
              color="indigo"
              to="/matches"
              description="Matches involving your reports"
            />

            <StatCard
              label="My Claims"
              value={stats.claims}
              color="amber"
              to="/claims"
              description={`${stats.approvedClaims} approved for collection`}
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-gray-900">
                What to do next
              </h2>

              <div className="mt-4 space-y-3">
                <DashboardAction
                  title="Lost an item?"
                  text="Create a lost-item report with accurate location, date, and description."
                  buttonText="Report Lost Item"
                  to="/report-lost"
                  buttonClass="bg-red-600 hover:bg-red-700"
                />

                <DashboardAction
                  title="Found an item?"
                  text="Submit a found-item report to help the owner recover it."
                  buttonText="Report Found Item"
                  to="/report-found"
                  buttonClass="bg-green-600 hover:bg-green-700"
                />

                <DashboardAction
                  title="Possible match available?"
                  text="Open your matches and create a claim only for an item that belongs to you."
                  buttonText="View Matches"
                  to="/matches"
                  buttonClass="bg-indigo-600 hover:bg-indigo-700"
                />
              </div>
            </section>

            <section className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">
              <h2 className="text-base font-bold text-indigo-900">
                Recovery process
              </h2>

              <div className="mt-4 space-y-3">
                <RecoveryStep
                  number="1"
                  text="Report a lost or found item with correct details."
                />
                <RecoveryStep
                  number="2"
                  text="The matching engine suggests possible lost-found pairs."
                />
                <RecoveryStep
                  number="3"
                  text="The lost-item owner submits private verification details."
                />
                <RecoveryStep
                  number="4"
                  text="Admin approves the claim and shares collection instructions."
                />
              </div>

              {stats.approvedClaims > 0 && (
                <Link
                  to="/claims"
                  className="mt-5 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  View Approved Claims
                </Link>
              )}
            </section>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

function DashboardAction({ title, text, buttonText, to, buttonClass }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
      <h3 className="text-sm font-bold text-gray-900">{title}</h3>

      <p className="mt-1 text-xs leading-5 text-gray-600">{text}</p>

      <Link
        to={to}
        className={`mt-3 inline-flex rounded-lg px-3 py-2 text-xs font-semibold text-white transition ${buttonClass}`}
      >
        {buttonText}
      </Link>
    </div>
  );
}

function RecoveryStep({ number, text }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
        {number}
      </span>

      <p className="pt-0.5 text-sm leading-5 text-indigo-900">{text}</p>
    </div>
  );
}
