import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";
import { itemService } from "../services/itemService.js";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

export default function ItemDetails({ user, onLogout }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    const loadItem = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await itemService.getItemById(id);
        setItem(data);
      } catch (err) {
        setError("Failed to load item details.");
      } finally {
        setLoading(false);
      }
    };
    loadItem();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    setActionLoading(true);
    setActionMessage("");
    try {
      await itemService.deleteItem(id);
      setActionMessage("Item deleted successfully.");
      setTimeout(() => {
        navigate(item.type === "LOST" ? "/lost-items" : "/found-items");
      }, 800);
    } catch (err) {
      setActionMessage("Failed to delete item.");
    } finally {
      setActionLoading(false);
    }
  };

  const isOwner = user && item && item.user_id === user.id;
  const isAdmin = user?.role === "admin";

  if (loading) {
    return (
      <DashboardLayout user={user} onLogout={logout}>
        <div className="text-sm text-gray-600">Loading item details...</div>
      </DashboardLayout>
    );
  }

  if (error || !item) {
    return (
      <DashboardLayout user={user} onLogout={logout}>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error || "Item not found."}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="mb-4">
        <Link
          to={item.type === "LOST" ? "/lost-items" : "/found-items"}
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          ← Back to {item.type === "LOST" ? "Lost" : "Found"} Items
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Image */}
        <div className="lg:col-span-1">
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <div className="aspect-4/3 w-full bg-gray-100">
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
          </div>

          {(isOwner || isAdmin) && (
            <div className="mt-4 flex gap-2">
              <button
                onClick={handleDelete}
                disabled={actionLoading}
                className="rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
              >
                {actionLoading ? "Deleting..." : "Delete Item"}
              </button>
            </div>
          )}

          {actionMessage && (
            <div
              className={`mt-2 rounded-md px-3 py-2 text-sm ${
                actionMessage.includes("deleted")
                  ? "border border-green-200 bg-green-50 text-green-700"
                  : "border border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {actionMessage}
            </div>
          )}
        </div>

        {/* Right: Details */}
        <div className="lg:col-span-2">
          <div className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {item.item_name}
                </h1>
                <div className="mt-1 text-sm text-gray-600">
                  {item.category} • {item.type}
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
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

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <div className="text-xs font-medium text-gray-500">
                  Location
                </div>
                <div className="text-sm text-gray-900">{item.location}</div>
              </div>
              <div>
                <div className="text-xs font-medium text-gray-500">
                  {item.type === "LOST" ? "Date Lost" : "Date Found"}
                </div>
                <div className="text-sm text-gray-900">{item.date}</div>
              </div>
              {item.time && (
                <div>
                  <div className="text-xs font-medium text-gray-500">Time</div>
                  <div className="text-sm text-gray-900">{item.time}</div>
                </div>
              )}
              <div>
                <div className="text-xs font-medium text-gray-500">
                  Reported By
                </div>
                <div className="text-sm text-gray-900">
                  User #{item.user_id}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-xs font-medium text-gray-500">
                Description
              </div>
              <p className="mt-1 text-sm text-gray-800">
                {item.description || "No description provided."}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {item.type === "FOUND" && (
                <Link
                  to="/report-lost"
                  className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  I Lost This Item
                </Link>
              )}
              {item.type === "LOST" && (
                <Link
                  to="/report-found"
                  className="rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                >
                  I Found This Item
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
