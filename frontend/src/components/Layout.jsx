import { NavLink, Outlet } from "react-router-dom";
import UserSwitcher from "../features/profiles/UserSwitcher.jsx";
import { ErrorMessage, Loading } from "../shared/Status.jsx";
import { useUser } from "../shared/UserContext.jsx";

export default function Layout() {
  const { user, loading, error } = useUser();

  return (
    <>
      <header className="header">
        <strong className="brand">FoodRescue</strong>

        <nav aria-label="Main">
          <NavLink to="/" end>Discover</NavLink>
          {user && <NavLink to="/favourites">Favourites</NavLink>}
          {user?.roles.includes("provider") && <NavLink to="/manage">Manage</NavLink>}
          {user && <NavLink to="/transactions">Transactions</NavLink>}
          {user?.roles.includes("consumer") && <NavLink to="/pickups">Pickup planner</NavLink>}
          {user && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user && <NavLink to="/profile">Profile</NavLink>}
        </nav>

        <UserSwitcher />
      </header>

      <main>
        {loading && <Loading />}
        {error && <ErrorMessage message={error} />}
        {!loading && !error && <Outlet />}
      </main>
    </>
  );
}