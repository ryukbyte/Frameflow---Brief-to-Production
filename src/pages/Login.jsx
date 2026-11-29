
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { requestAdminPasswordReset } from "../services/authService";

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [resetMode, setResetMode] = useState(false);
    const [resetMessage, setResetMessage] = useState("");
    const [resetLoading, setResetLoading] = useState(false);

    const handleForgotSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setResetMessage("");
        setResetLoading(true);

        try {
            const data = await requestAdminPasswordReset(email);
            setResetMessage(data.message || "If this is the registered Admin email, reset instructions will be sent.");
        } catch (err) {
            setResetMessage("If this is the registered Admin email, reset instructions will be sent.");
        } finally {
            setResetLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const data = await login(email, password);

            if (data.user.role === "Admin") {
                navigate("/admin");
            } else if (data.user.role === "Team") {
                navigate("/team");
            } else {
                navigate("/client");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="login-page">

            <section className="login-panel">

                <div className="login-heading">
                    <p className="login-eyebrow">
                        CREATIVE WORKFLOW PLATFORM
                    </p>

                    <h1 className="login-title">
                        FRAMEFLOW
                    </h1>

                    <p className="login-subtitle">
                        Welcome back. Let's get things moving.
                    </p>
                </div>

                {resetMode ? (
                    <form onSubmit={handleForgotSubmit} className="login-form">
                        <p className="login-subtitle">
                            Admin accounts only. Team and Client users must contact their Admin.
                        </p>

                        <div className="login-field">
                            <label className="login-label">Admin email address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your registered Admin email"
                                required
                                className="login-input"
                            />
                        </div>

                        {resetMessage && <p className="login-success">{resetMessage}</p>}

                        <button type="submit" disabled={resetLoading} className="login-button">
                            {resetLoading ? "Sending..." : "SEND RESET LINK"}
                        </button>

                        <button
                            type="button"
                            className="login-forgot-link"
                            onClick={() => {
                                setResetMode(false);
                                setResetMessage("");
                                setError("");
                            }}
                        >
                            Back to sign in
                        </button>
                    </form>
                ) : (
                <form onSubmit={handleSubmit} className="login-form">

                    <div className="login-field">
                        <label className="login-label">
                            Email address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            required
                            className="login-input"
                        />
                    </div>

                    <div className="login-field">
                        <label className="login-label">
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                            className="login-input"
                        />
                    </div>

                    <button
                        type="button"
                        className="login-forgot-link"
                        onClick={() => {
                            setResetMode(true);
                            setResetMessage("");
                            setError("");
                        }}
                    >
                        Admin? Forgot Password?
                    </button>

                    <p className="login-reset-hint">
                        Team and Client users: please contact your Admin to reset your password.
                    </p>

                    {error && (
                        <p className="login-error">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="login-button"
                    >
                        {loading ? "Signing in..." : "SIGN IN"}
                    </button>

                </form>
                )}

                <p className="login-footer">
                    FRAMEFLOW · BRIEF TO PRODUCTION
                </p>

            </section>
        </main>
    );
};

export default Login;
