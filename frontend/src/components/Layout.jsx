import { NavLink, Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <>
      <header>
        <h1>FoodRescue</h1>

        <nav>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/favourites">Favourites</NavLink>
          <NavLink to="/manage">Manage</NavLink>
          <NavLink to="/transactions">Transactions</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </>
  );
}