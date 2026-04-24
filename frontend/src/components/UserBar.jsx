import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function UserBar() {
    const navigate = useNavigate();
    const { user, logout } = useContext(AuthContext);

    if (!user) return null;

    function logoutAndLeave() {
        logout();
        navigate("/");
    }

    return (
        <div className="user-bar">
            <span>
                {user.username ? user.username : "User"}
            </span>

            <button onClick={logoutAndLeave}>
                Log out
            </button>

            <button onClick={() => navigate("/account")}>
                Account
            </button>
        </div>
    );
}

export default UserBar;