import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { AppLayout } from "./components/AppLayout";
import { MyRequestsPage } from "./pages/MyRequestsPage";
import { TeamRequestsPage } from "./pages/TeamRequestsPage";
import { UpcomingLeavePage } from "./pages/UpcomingLeavePage";

function Protected({ children }: { children: ReactNode }) {
  const { state } = useAuth();
  if (state.status === "loading") {
    return (
      <div className="page-center">
        <p className="muted">Loading…</p>
      </div>
    );
  }
  if (state.status === "signed_out") {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function ManagerOnly({ children }: { children: ReactNode }) {
  const { state } = useAuth();
  if (state.status !== "signed_in" || state.user.role !== "manager") {
    return <Navigate to="/app" replace />;
  }
  return <>{children}</>;
}

function EmployeeDefault() {
  const { state } = useAuth();
  if (state.status !== "signed_in") return <Navigate to="/login" replace />;
  if (state.user.role === "manager") {
    return <Navigate to="/app/team" replace />;
  }
  return <Navigate to="/app/requests" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/app"
        element={
          <Protected>
            <AppLayout />
          </Protected>
        }
      >
        <Route index element={<EmployeeDefault />} />
        <Route path="requests" element={<MyRequestsPage />} />
        <Route
          path="team"
          element={
            <ManagerOnly>
              <TeamRequestsPage />
            </ManagerOnly>
          }
        />
        <Route path="upcoming" element={<UpcomingLeavePage />} />
      </Route>
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route path="*" element={<Navigate to="/app" replace />} />
    </Routes>
  );
}
