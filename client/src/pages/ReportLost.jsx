import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";
import { itemService } from "../services/itemService.js";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";

const categories = [
  "Electronics",
  "Documents",
  "Accessories",
  "Books",
  "Personal Item",
  "Others",
];

export default function ReportLost({ user, onLogout }) {
  const [item_name, setItemName] = useState("");
  const [category, setCategory] = useState("Personal Item");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    setImageFile(file);
    setError("");

    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await itemService.reportLost({
        item_name,
        category,
        description,
        location,
        date,
        time,
        imageFile,
      });

      setSuccess(
        `Lost item reported successfully.${
          res.matchesGenerated
            ? ` ${res.matchesGenerated} possible match(es) found.`
            : ""
        }`,
      );

      // Reset form
      setItemName("");
      setCategory("Personal Item");
      setDescription("");
      setLocation("");
      setDate("");
      setTime("");
      setImageFile(null);
      setImagePreview(null);

      // Optionally redirect after short delay
      setTimeout(() => {
        navigate("/lost-items");
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Failed to report lost item. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Report Lost Item</h1>
        <p className="mt-1 text-sm text-gray-600">
          Fill in the details about the item you lost.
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

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
        {/* Item Name */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Item Name
          </label>
          <input
            type="text"
            value={item_name}
            onChange={(e) => setItemName(e.target.value)}
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            placeholder="e.g. Black Wallet"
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
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            placeholder="Describe color, brand, contents, distinguishing marks, etc."
          />
        </div>

        {/* Location */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Where did you lose it?
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            placeholder="e.g. College Library, Canteen, Block A"
          />
        </div>

        {/* Date */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Date Lost
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        {/* Time */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Time (optional)
          </label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        {/* Image */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Upload Image (optional)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full text-sm"
          />
          {imagePreview && (
            <div className="mt-3">
              <img
                src={imagePreview}
                alt="Preview"
                className="h-40 w-auto rounded-md border border-gray-200 object-cover"
              />
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Submit Lost Report"}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
