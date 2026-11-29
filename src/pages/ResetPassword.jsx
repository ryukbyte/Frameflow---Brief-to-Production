import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resetAdminPassword } from "../services/authService";

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!token) {
            setError("This password reset link is missing its token.");
            return;
        }

        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const data = await resetAdminPassword(token, password);
            setSuccess(data.message || "Password updated successfully. You can now sign in.");
            setPassword("");
            setConfirmPassword("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "This reset link is invalid or has expired. Request a new one."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="login-page">
            <section className="login-panel">
                <div className="login-heading">
                    <p className="login-eyebrow">ACCOUNT SECURITY</p>
                    <h1 className="login-title">FRAMEFLOW</h1>
                    <p className="login-subtitle">Create a new Admin password.</p>
                </div>

                {success ? (
                    <div className="login-form">
                        <p className="login-success">{success}</p>
                        <Link to="/login" className="login-button reset-login-link">
                            BACK TO SIGN IN
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="login-field">
                            <label className="login-label">New password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter new password"
                                minLength={6}
                                required
                                className="login-input"
                            />
                        </div>

                        <div className="login-field">
                            <label className="login-label">Confirm new password</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                minLength={6}
                                required
                                className="login-input"
                            />
                        </div>

                        {error && <p className="login-error">{error}</p>}

                        <button
                            type="submit"
                            disabled={loading}
                            className="login-button"
                        >
                            {loading ? "UPDATING..." : "UPDATE PASSWORD"}
                        </button>

                        <Link to="/login" className="login-forgot-link">
                            Back to sign in
                        </Link>
                    </form>
                )}

                <p className="login-footer">
                    FRAMEFLOW · BRIEF TO PRODUCTION
                </p>
            </section>
        </main>
    );
};

export default ResetPassword;
