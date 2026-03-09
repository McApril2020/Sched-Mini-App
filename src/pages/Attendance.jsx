import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import axios from "axios";

const API_URL = "http://192.168.1.55:5000"; // change to your LAN IP

function Attendance() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [sessionInfo, setSessionInfo] = useState(null);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    localStorage.setItem("attendanceSession", sessionId);

    // ✅ Stop effect immediately if no token
    if (!token || !user) {
      navigate("/login"); // redirect once
      return; // <--- crucial
    }

    // fetch session info
    const fetchSession = async () => {
      try {
        const res = await axios.get(`${API_URL}/session/${sessionId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSessionInfo(res.data);
        console.log(res.data);
      } catch (err) {
        console.error(err);
        Swal.fire("Error", err.response?.data?.message || err.message, "error");
      }
    };

    fetchSession();
  }, [sessionId]);

  const handleMarkAttendance = async () => {
    if (!token || !user) {
      Swal.fire("Error", "You need to login first!", "error");
      return;
    }

    try {
      await axios.post(
        `${API_URL}/attendance/${sessionId}`,
        { studentUsername: user.username },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Swal.fire("Success", "Attendance marked!", "success");
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || err.message, "error");
    }
  };

  return (
    <div className="attendance-page">
      <h2>Attendance Pagesss</h2>
      {sessionInfo ? <p>Class: {sessionInfo.subject}</p> : <p>Loading session details...</p>}
      <button onClick={handleMarkAttendance}>Mark Attendance</button>
      <button onClick={() => navigate("/login")}>Go to Login</button>
    </div>
  );
}

export default Attendance;