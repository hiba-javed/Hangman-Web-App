import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:8080/api";

function Account() {
    const { user, token, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [message, setMessage] = useState("");


    async function handleChangePassword() {
        try {
            const res = await fetch(`${API}/users/change-password`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ oldPassword, newPassword }),
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed");
            }
            setMessage("Password updated successfully");
            setOldPassword("");
            setNewPassword("");
        } catch (err) {
            setMessage(err.message || "Failed to update password");
        }
    }

    async function handleDeleteAccount() {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete your account? This cannot be undone."
        );
        if (!confirmDelete) return;

        try {
            const res = await fetch(`${API}/users/delete`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.error || "Failed to delete account");
            }
            logout();
            navigate("/");
        } catch {
            alert(err.message || "Failed to delete account");
        }
    }

    if (!user) return <p>Please log in</p>;

    return (
        <div className="container">
            <h1>My Account</h1>

            <p><strong>Username:</strong> {user.username}</p>
            <p><strong>Role:</strong> {user.role}</p>
            <p><strong>Score:</strong> {user.score ?? 0}</p>
            <p><strong>Games Played:</strong> {user.gamesPlayed ?? 0}</p>

            <hr />

            <h3>Change Password</h3>
            <div className="input-row">
                <input
                    type="password"
                    placeholder="Current password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                />
                <input
                    type="password"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                />
                <button onClick={handleChangePassword}>Update Password</button>
                {message && <p>{message}</p>}
            </div>

            <hr />

            <h3>Account Deletion</h3>
            <p>
                <button onClick={handleDeleteAccount} style={{ color: "red" }}>
                    Delete Account
                </button>
            </p>

            <a href="/">← Back to Menu</a>
        </div>
    );
}

export default Account;