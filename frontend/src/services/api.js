const API_BASE_URL = import.meta.env.VITE_API_URL;

if (!API_BASE_URL) {
  throw new Error("Missing VITE_API_URL environment variable.");
}

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export const createApiClient = (getToken) => {
  const request = async (endpoint, options = {}) => {
    const token = await getToken();

    if (!token) {
      throw new ApiError("Authentication required. Please sign in.", 401);
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      ...options.headers,
    };

    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    let response;

    try {
      response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        cache: "no-store",
        headers,
        body:
          options.body !== undefined ? JSON.stringify(options.body) : undefined,
      });
    } catch {
      throw new ApiError(
        "Unable to connect to LeaveDesk. Please check your connection.",
        0,
      );
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new ApiError(
        data?.message || "Something went wrong. Please try again.",
        response.status,
        data,
      );
    }

    return data;
  };

  return {
    get: (endpoint) => request(endpoint),

    post: (endpoint, body) =>
      request(endpoint, {
        method: "POST",
        body,
      }),

    patch: (endpoint, body) =>
      request(endpoint, {
        method: "PATCH",
        body,
      }),
  };
};
