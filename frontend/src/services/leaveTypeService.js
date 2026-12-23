export const leaveTypeService = {
  getAll: async (api, includeInactive = false) => {
    const query = includeInactive ? "?includeInactive=true" : "";

    return api.get(`/leave-types${query}`);
  },

  getById: async (api, id) => {
    return api.get(`/leave-types/${id}`);
  },

  create: async (api, payload) => {
    return api.post("/leave-types", payload);
  },

  update: async (api, id, payload) => {
    return api.patch(`/leave-types/${id}`, payload);
  },

  toggleStatus: async (api, id, isActive) => {
    return api.patch(`/leave-types/${id}`, { isActive });
  },
};
