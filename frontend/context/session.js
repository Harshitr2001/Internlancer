import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { request } from "@/lib/client";

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const session = await request("GET", "/session").catch(() => ({ user: null }));
    setUser(session.user);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state changes only after the request
    refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await request("POST", "/logout");
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, refresh, logout }), [user, loading, refresh, logout]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  return useContext(SessionContext);
}
