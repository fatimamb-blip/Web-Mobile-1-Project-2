import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "./api.js";

const UserContext = createContext(null);
const STORAGE_KEY = "selectedUserId";

export function UserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [scenario, setScenario] = useState(null);
  const [userId, setUserId] = useState(() => localStorage.getItem(STORAGE_KEY));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([apiRequest("/users?limit=100"), apiRequest("/meta")])
      .then(([usersResult, meta]) => {
        setUsers(usersResult.data);
        setScenario(meta.scenario);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function selectUser(id) {
    localStorage.setItem(STORAGE_KEY, id);
    setUserId(id);
  }

  function updateUser(updated) {
    setUsers((old) => old.map((u) => (u.id === updated.id ? { ...u, ...updated } : u)));
  }

  const user = users.find((u) => u.id === userId) ?? null;

  return (
    <UserContext.Provider value={{ users, user, scenario, selectUser, updateUser, loading, error }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);