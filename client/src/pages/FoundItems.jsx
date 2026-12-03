import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";
import { itemService } from "../services/itemService.js";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default function FoundItems({ user, onLogout }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [search, setSearch] = useState("");
  const [date_from, setDateFrom] = useState("");
  const [date_to, setDateTo] = useState("");
  const [status, setStatus] = useState("");

  const { logout } = useAuth();

  const categories = [
    "Electronics",
    "Documents",
    "Accessories",
    "Books",
    "Personal Item",
    "Others",
  ];

  const statuses = [
    "OPEN",
    "MATCHED",
    "CLAIM_PENDING",
    "CLAIM_APPROVED",
    "READY_FOR_COLLECTION",
    "RETURNED",
    "CLOSED",
  ];

  const fetchItems = async () => {
    setLoading(true);
    setError("");
    try {
      const filters = {
        type: "FOUND",
        category: category || undefined,
        location: location || undefined,
        search: search || undefined,
        date_from: date_from || undefined,
        date_to: date_to || undefined,
        status: status || undefined,
      };

      const result = await itemService.searchItems(filters);
      setItems(result);
    } catch (err) {
      setError("Failed to load found items.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, location, search, date_from, date_to, status]);

  const clearFilters = () => {
    setCategory("");
    setLocation("");
    setSearch("");
    setDateFrom("");
    setDateTo("");
    setStatus("");
  };

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Found Items</h1>
          <p className="mt-1 text-sm text-gray-600">
            Browse and search all reported found items.
          </p>
        </div>
        <Link
          to="/report-found"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Report Found Item
        </Link>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Search */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Search
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Item name or description"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {/* Category */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Library"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {/* Date From */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Date From
            </label>
            <input
              type="date"
              value={date_from}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {/* Date To */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Date To
            </label>
            <input
              type="date"
              value={date_to}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {/* Status */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="">All Statuses</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {loading ? "Loading..." : `${items.length} item(s) found`}
          </div>
          <button
            onClick={clearFilters}
            className="text-sm font-medium text-indigo-600 hover:underline"
          >
            Clear filters
          </button>
        </div>
      </div>

      {/* Items List */}
      {loading ? (
        <div className="text-sm text-gray-600">Loading found items...</div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-600">
          No found items found with the current filters.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.id}
              to={`/items/${item.id}`}
              className="group flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:shadow"
            >
              {/* Image */}
              <div className="h-40 w-full bg-gray-100">
                {item.image ? (
                  <img
                    src={`${API_BASE}${item.image}`}
                    alt={item.item_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400">
                    No Image
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between">
                  <h3 className="text-base font-semibold text-gray-900 group-hover:text-indigo-600">
                    {item.item_name}
                  </h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      item.status === "OPEN"
                        ? "bg-green-100 text-green-700"
                        : item.status === "RETURNED"
                          ? "bg-gray-100 text-gray-700"
                          : "bg-indigo-100 text-indigo-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="mt-1 text-xs text-gray-500">
                  {item.category} • {item.location}
                </div>

                <div className="mt-1 text-xs text-gray-500">
                  Found on: {item.date}
                  {item.time ? ` at ${item.time}` : ""}
                </div>

                <p className="mt-2 line-clamp-2 text-sm text-gray-700">
                  {item.description}
                </p>

                <div className="mt-auto pt-3 text-xs font-medium text-indigo-600">
                  View details →
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
