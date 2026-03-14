
import '../styles/Login.css';
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const res = await axios.post("https://attendance-api-bmkw.onrender.com/login", {
                username,
                password,
            });

            const user = res.data.user;
            const token = res.data.token;

            localStorage.setItem("user", JSON.stringify(user));
            localStorage.setItem("token", token);

            const sessionId = localStorage.getItem("attendanceSession");

            if (user.isFaculty === 1) {
                Swal.fire({
                    title: res.data.message,
                    icon: "success",
                    timer: 1500,
                    showConfirmButton: false
                }).then(() => {
                    navigate("/faculty", { state: { user } });
                });
            } else {
                if(sessionId) {
                    Swal.fire({
                        title: res.data.message,
                        icon: "info",
                        timer: 1500,
                        showConfirmButton: false
                    }).then(() => {
                        navigate(`/attendance/${sessionId}`, { state: { user } });
                        localStorage.removeItem("attendanceSession");
                    });
                } else {
                    Swal.fire({
                        title: res.data.message,
                        icon: "success",
                        timer: 1500,
                        showConfirmButton: false
                    }).then(() => {
                        navigate(`/student/${user.username}`, { state: { user } });
                    });
                }
            }

        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: err.response?.data?.message || "Login failed!",
            });
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <h2>Login</h2>

                <form onSubmit={handleLogin}>
                    <div className="input-group">
                        <label>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="login-btn">
                        Login
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Login;