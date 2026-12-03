import { useAuth } from "../../hooks/useAuth.jsx";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";

export default function AdminCollectionPoints({ user, onLogout }) {
  const { logout } = useAuth();

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Collection Points</h1>
        <p className="mt-1 text-sm text-gray-600">
          Manage physical locations where users can collect their recovered
          items.
        </p>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-5">
        <div className="max-w-2xl">
          <h2 className="text-base font-semibold text-gray-900">
            Default Collection Point
          </h2>

          <div className="mt-3 space-y-2 text-sm">
            <div>
              <span className="font-medium text-gray-700">Location:</span>{" "}
              <span className="text-gray-900">
                College Security Office, Main Building
              </span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Counter:</span>{" "}
              <span className="text-gray-900">Reception Desk</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Hours:</span>{" "}
              <span className="text-gray-900">10:00 AM – 5:00 PM</span>
            </div>
          </div>

          <div className="mt-4 rounded-md border border-indigo-200 bg-indigo-50 p-3 text-sm text-indigo-800">
            This is a placeholder page. In a future version, you can add
            multiple collection points, assign items to specific locations, and
            track handover status.
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
