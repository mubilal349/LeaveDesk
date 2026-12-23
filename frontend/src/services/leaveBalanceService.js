export const leaveBalanceService = {
  // Get the currently signed-in employee's balances.
  getMyBalances: async (api, year) => {
    return api.get(`/leave-balances/me?year=${year}`);
  },

  // Get balances for all employees accessible to Admin or Manager.
  getAll: async (api, year) => {
    return api.get(`/leave-balances?year=${year}`);
  },

  // Get a specific employee's balances.
  getEmployeeBalances: async (api, userId, year) => {
    return api.get(`/leave-balances/employee/${userId}?year=${year}`);
  },

  // Allocate or update an employee's leave balance.
  allocate: async (api, payload) => {
    return api.post("/leave-balances", payload);
  },
};
