import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "@clerk/react";
import { createApiClient } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const api = useMemo(() => createApiClient(getToken), [getToken]);

  const refreshEmployee = useCallback(async () => {
    const response = await api.get("/employees/me");
    setEmployee(response.data.employee);
    return response.data.employee;
  }, [api]);

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      setEmployee(null);
      setError("");
      setLoading(false);
      return;
    }

    let cancelled = false;

    const initializeEmployee = async () => {
      setLoading(true);
      setError("");

      try {
        await api.post("/employees/sync", {});
        const response = await api.get("/employees/me");

        if (!cancelled) {
          setEmployee(response.data.employee);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load your employee profile.");
          setEmployee(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    initializeEmployee();

    return () => {
      cancelled = true;
    };
  }, [api, isLoaded, isSignedIn]);

  const value = useMemo(
    () => ({
      employee,
      loading,
      error,
      api,
      refreshEmployee,
    }),
    [employee, loading, error, api, refreshEmployee],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useEmployee() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useEmployee must be used inside AuthProvider.");
  }

  return context;
}
