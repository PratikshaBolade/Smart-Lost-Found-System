// src/services/claimService.js
import api from "./api.js";

export const claimService = {
  async getMyClaims() {
    const res = await api.get("/claims/my");
    return res.data.claims || [];
  },

  async getClaimsByMatch(match_id) {
    const res = await api.get(`/claims/match/${match_id}`);
    return res.data.claims || [];
  },

  async getClaimById(id) {
    const res = await api.get(`/claims/${id}`);
    return res.data.claim;
  },

  async createClaim(match_id, verification_details) {
    const res = await api.post(`/claims/match/${match_id}`, {
      verification_details,
    });
    return res.data.claim;
  },

  async updateClaim(id, updates) {
    const res = await api.put(`/claims/${id}`, updates);
    return res.data.claim;
  },

  async deleteClaim(id) {
    const res = await api.delete(`/claims/${id}`);
    return res.data;
  },
};
