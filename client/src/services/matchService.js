// src/services/matchService.js
import api from "./api.js";

export const matchService = {
  async getMyMatches() {
    const res = await api.get("/matches/my");
    return res.data.matches || [];
  },

  async getMatchById(id) {
    const res = await api.get(`/matches/${id}`);
    return res.data.match;
  },

  async getClaimsByMatch(match_id) {
    const res = await api.get(`/claims/match/${match_id}`);
    return res.data.claims || [];
  },
};
