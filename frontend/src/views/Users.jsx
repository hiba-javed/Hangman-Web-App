import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const API = "http://localhost:8080/api";

function Users() {
    const [users, setUsers] = useState([]);
    const [message, setMessage] = useState("");
    const { user, token } = useContext(AuthContext);

    useEffect(() => {
        fetchUsers();
    }, []);

    // GET users
    async function fetchUsers() {
        try {
            const res = await fetch(`${API}/users`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await res.json();

            if (!res.ok) {
                setMessage(data.error || "Failed to fetch users");
                return;
            }

            setUsers(data);
        } catch {
            setMessage("Error fetching users");
        }
    }

    // DELETE user
    async function handleDelete(username) {
        const confirmDelete = window.confirm(`Delete user "${username}"?`);
        if (!confirmDelete) return;

        try {
            const res = await fetch(`${API}/users/${username}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await res.json();

            if (!res.ok) {
                setMessage(data.error || "Failed to delete user");
                return;
            }

            setMessage(`User "${username}" deleted`);
            fetchUsers();
        } catch {
            setMessage("Error deleting user");
        }
    }

    if (!user || user.role !== "admin") {
        return (
            <div className="container">
                <h1>Unauthorized: admin required</h1>
            </div>
        );
    }

    return (
        <div className="container">
            <h1>User Management</h1>

            <p className="message">{message}</p>

            <div className="user-grid">
                {users.map((user) => (
                    <div key={user.username} className="user-card">
                        <h3>{user.username}</h3>
                        <span className={`role ${user.role}`}>
                            {user.role}
                        </span>

                        <p>Score: {user.score}</p>
                        <p>Games Played: {user.gamesPlayed}</p>

                        <button
                            className="user-delete"
                            onClick={() => handleDelete(user.username)}
                            disabled={user.role === "admin"}
                        >
                            Delete
                        </button>
                    </div>
                ))}
            </div>

            <a href="/">← Back to Menu</a>
        </div>
    );
}

export default Users;