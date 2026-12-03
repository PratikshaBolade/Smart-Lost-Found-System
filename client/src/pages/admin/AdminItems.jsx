import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.jsx";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import api from "../../services/api.js";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default function AdminItems({ user, onLogout }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const { logout } = useAuth();

  useEffect(() => {
    const loadItems = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/admin/items");
        let allItems = res.data.items || [];

        if (typeFilter) {
          allItems = allItems.filter((i) => i.type === typeFilter);
        }
        if (statusFilter) {
          allItems = allItems.filter((i) => i.status === statusFilter);
        }

        setItems(allItems);
      } catch (err) {
        setError("Failed to load items.");
      } finally {
        setLoading(false);
      }
    };
    loadItems();
  }, [typeFilter, statusFilter]);

  const statuses = [
    "OPEN",
    "MATCHED",
    "CLAIM_PENDING",
    "CLAIM_APPROVED",
    "READY_FOR_COLLECTION",
    "RETURNED",
    "CLOSED",
  ];

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">All Items</h1>
        <p className="mt-1 text-sm text-gray-600">
          Browse and filter all lost and found items.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div>
          <label className="mr-2 text-xs font-medium text-gray-600">Type</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-md border border-gray-300 px-2 py-1 text-sm outline-none focus:border-indigo-500"
          >
            <option value="">All</option>
            <option value="LOST">Lost</option>
            <option value="FOUND">Found</option>
          </select>
        </div>

        <div>
          <label className="mr-2 text-xs font-medium text-gray-600">
            Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-gray-300 px-2 py-1 text-sm outline-none focus:border-indigo-500"
          >
            <option value="">All</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="ml-auto text-sm text-gray-600">
          {loading ? "Loading..." : `${items.length} item(s)`}
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-gray-600">Loading items...</div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-600">
          No items found with the current filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">
                    ID
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">
                    Item
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">
                    Category
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">
                    Location
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-gray-900">#{item.id}</td>
                    <td className="px-4 py-2">
                      <div className="font-medium text-gray-900">
                        {item.item_name}
                      </div>
                      <div className="text-xs text-gray-500">
                        User #{item.user_id}
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          item.type === "LOST"
                            ? "bg-red-100 text-red-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {item.type}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-gray-700">{item.category}</td>
                    <td className="px-4 py-2 text-gray-700">{item.location}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          item.status === "OPEN"
                            ? "bg-green-100 text-green-800"
                            : item.status === "RETURNED"
                              ? "bg-gray-100 text-gray-800"
                              : "bg-indigo-100 text-indigo-800"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-gray-700">{item.date}</td>
                    <td className="px-4 py-2">
                      <Link
                        to={`/items/${item.id}`}
                        className="text-xs font-medium text-indigo-600 hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
