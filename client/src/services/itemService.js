import api from "./api.js";

export const itemService = {
  async getDashboardStats() {
    const res = await api.get("/items/dashboard-stats");
    return res.data.stats;
  },
  
  // Report lost item (with optional image)
  async reportLost(data) {
    // data: { item_name, category, description, location, date, time, imageFile? }
    const formData = new FormData();
    formData.append("item_name", data.item_name);
    formData.append("category", data.category);
    formData.append("description", data.description || "");
    formData.append("location", data.location);
    formData.append("date", data.date);
    if (data.time) formData.append("time", data.time);
    if (data.imageFile) {
      formData.append("image", data.imageFile);
    }

    const res = await api.post("/items/lost", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return res.data;
  },

  // Report found item (with optional image)
  async reportFound(data) {
    const formData = new FormData();
    formData.append("item_name", data.item_name);
    formData.append("category", data.category);
    formData.append("description", data.description || "");
    formData.append("location", data.location);
    formData.append("date", data.date);
    if (data.time) formData.append("time", data.time);
    if (data.imageFile) {
      formData.append("image", data.imageFile);
    }

    const res = await api.post("/items/found", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return res.data;
  },

  // Get my items
  async getMyItems() {
    const res = await api.get("/items/my");
    return res.data.items || [];
  },

  // Search items
  async searchItems(filters) {
    const res = await api.get("/items/search", { params: filters });
    return res.data.items || [];
  },

  // Get single item by id
  async getItemById(id) {
    const res = await api.get(`/items/${id}`);
    return res.data.item;
  },

  // Update item
  async updateItem(id, updates) {
    const res = await api.put(`/items/${id}`, updates);
    return res.data.item;
  },

  // Delete item
  async deleteItem(id) {
    const res = await api.delete(`/items/${id}`);
    return res.data;
  },
};
