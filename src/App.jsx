
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import Unauthorized from "./pages/unauthorized";

import ProtectedRoute from "./components/ProtectedRoute";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ProjectDetails from "./pages/admin/ProjectDetails";

import TeamDashboard from "./pages/team/TeamDashboard";
import ClientDashboard from "./pages/client/ClientDashboard";

function App() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route path="/login" element={<Login />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route
                    path="/admin/projects/:projectId"
                    element={<ProjectDetails />}
                />
            </Route>

            {/* Team Routes */}
            <Route element={<ProtectedRoute allowedRoles={["Team"]} />}>
                <Route path="/team" element={<TeamDashboard />} />
            </Route>

            {/* Client Routes */}
            <Route element={<ProtectedRoute allowedRoles={["Client"]} />}>
                <Route path="/client" element={<ClientDashboard />} />
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default App;
