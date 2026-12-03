import api from "./api.js";

export const authService = {
  async register({ name, email, password }) {
    const res = await api.post("/auth/register", { name, email, password });
    const { user, token } = res.data;
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    return { user, token };
  },

  async login({ email, password }) {
    const res = await api.post("/auth/login", { email, password });
    const { user, token } = res.data;
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    return { user, token };
  },

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },

  async getProfile() {
    const res = await api.get("/auth/me");
    const { user } = res.data;
    localStorage.setItem("user", JSON.stringify(user));
    return user;
  },

  getCurrentUserFromStorage() {
    const userStr = localStorage.getItem("user");
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  getToken() {
    return localStorage.getItem("token");
  },
};
