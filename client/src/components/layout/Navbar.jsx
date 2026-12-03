import { Link, useNavigate } from "react-router-dom";

export default function Navbar({ user, onLogout, unreadCount = 0 }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white">
      <div className="flex h-16 items-center justify-between px-4">
        {/* Left: Logo / Brand */}
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="text-xl font-bold text-indigo-600">SmartFind</span>
        </Link>

        {/* Right: User actions */}
        <div className="flex items-center gap-4">
          {/* Notifications (placeholder) */}
          <Link
            to="/notifications"
            className="relative rounded-full p-2 text-gray-600 hover:bg-gray-100"
            title="Notifications"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </Link>

          {/* User menu */}
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-semibold text-gray-900">
                {user?.name || "User"}
              </div>
              <div className="text-xs text-gray-500">
                {user?.role === "admin" ? "Admin" : "Student"}
              </div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <button
              onClick={handleLogout}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
