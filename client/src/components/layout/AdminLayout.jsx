import { Link, useLocation, useNavigate } from "react-router-dom";

const adminLinks = [
  {
    to: "/admin/matches",
    label: "Matches",
    icon: "⇄",
    description: "Review item matches",
  },
  {
    to: "/admin/claims",
    label: "Claims",
    icon: "✓",
    description: "Verify ownership claims",
  },
];

export default function AdminLayout({ user, onLogout, children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Top navbar */}
      <header className="border-b border-gray-200 bg-white">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <Link to="/admin/matches" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-black text-white">
              S
            </div>

            <div>
              <p className="text-lg font-bold tracking-tight text-indigo-600">
                SmartFind
              </p>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
                Admin Control Panel
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-gray-900">
                {user?.name || "Administrator"}
              </p>
              <p className="text-xs text-gray-500">
                Claim verification officer
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)]">
        {/* Admin-only sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white lg:flex lg:flex-col">
          <div className="p-4">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
              Review Queue
            </p>

            <nav className="space-y-2">
              {adminLinks.map((link) => {
                const isActive =
                  location.pathname === link.to ||
                  location.pathname.startsWith(`${link.to}/`);

                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`block rounded-xl p-3 transition ${
                      isActive
                        ? "bg-indigo-50 text-indigo-700"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-lg text-lg ${
                          isActive
                            ? "bg-indigo-100 text-indigo-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {link.icon}
                      </span>
                      <span className="text-sm font-bold">{link.label}</span>
                    </div>

                    <p
                      className={`mt-1 pl-11 text-[11px] ${
                        isActive ? "text-indigo-500" : "text-gray-400"
                      }`}
                    >
                      {link.description}
                    </p>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto border-t border-gray-200 p-5">
            <p className="text-xs font-semibold text-gray-700">
              Safe recovery process
            </p>
            <p className="mt-2 text-xs leading-5 text-gray-500">
              Review match evidence and ownership details before approving an
              item handover.
            </p>
          </div>
        </aside>

        {/* Main section */}
        <main className="min-w-0 flex-1 bg-gray-50">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
