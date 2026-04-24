import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const API = "http://localhost:8080/api";

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [msg, setMsg] = useState("");
    const { login } = useContext(AuthContext);

    async function handleRegister() {
        try {
            const res = await fetch(`${API}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });

            const data = await res.json();

            if (!res.ok) {
                setMsg(data.error);
                return;
            }

            handleLogin();
        } catch {
            setMsg("Registration failed");
        }
    }

    async function handleLogin() {
        try {
            const res = await fetch(`${API}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });

            const data = await res.json();

            if (!res.ok) {
                setMsg(data.error);
                return;
            }

            login(data.token);
        } catch {
            setMsg("Login failed");
        }
    }

    return (
        <div className="login">
            <h2>Register or Log in</h2>

            <input
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
            />

            <input
                type="password"
                placeholder="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            <p>{msg}</p>

            <div className="input-row">
                <button onClick={handleRegister}>Register</button>
                <button onClick={handleLogin}>Log in</button>
            </div>
        </div>
    );
}

export default Login;