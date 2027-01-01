import { useUser } from "../../shared/UserContext.jsx";

export default function UserSwitcher() {
  const { users, user, selectUser } = useUser();

  return (
    <div className="switcher">
      <label htmlFor="user-select">Account</label>
      <select id="user-select" value={user?.id ?? ""} onChange={(e) => selectUser(e.target.value)}>
        <option value="" disabled>
          Choose a user
        </option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name} ({u.id})
          </option>
        ))}
      </select>
      {user && <span className="roles">{user.roles.join(", ")}</span>}
    </div>
  );
}