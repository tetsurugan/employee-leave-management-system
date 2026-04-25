import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "./AppLayout.module.css";

export function AppLayout() {
  const { state, logout } = useAuth();
  const navigate = useNavigate();

  if (state.status !== "signed_in") return null;

  const { user } = state;
  const isManager = user.role === "manager";

  async function handleSignOut() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.brandTitle}>Leave Management</span>
          <span className={styles.brandSub}>internal</span>
        </div>
        <nav className={styles.nav} aria-label="Main">
          {!isManager && (
            <NavLink
              to="/app/requests"
              className={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}
            >
              My requests
            </NavLink>
          )}
          {isManager && (
            <NavLink
              to="/app/team"
              className={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}
            >
              Team requests
            </NavLink>
          )}
          <NavLink
            to="/app/upcoming"
            className={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}
          >
            Upcoming leave
          </NavLink>
        </nav>
        <div className={styles.user}>
          <span className={styles.userName} title={user.email}>
            {user.name}
          </span>
          <span className={styles.rolePill}>
            {isManager ? "Manager" : "Team member"}
          </span>
          <button type="button" className={styles.outlineBtn} onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
