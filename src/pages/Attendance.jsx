import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import axios from "axios";
import '../styles/Attendance.css';

// const API_URL = "http://192.168.1.56:5000";
const API_URL = "https://attendance-api-bmkw.onrender.com";

function Attendance() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [sessionInfo, setSessionInfo] = useState(null);
  const [student, setStudent] = useState(null);
  const [initial, setInitial] = useState('');
  const [subject, setSubject] = useState(null);
  

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
  if (sessionId) {
    localStorage.setItem("attendanceSession", sessionId);
  }

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));
  // console.log(sessionId)
  // console.log(token)
  // console.log(user)
  if (!token || !user) {
    navigate("/login");
    return;
  }

  const fetchSession = async () => {
    try {
      const res = await axios.get(`${API_URL}/session/${sessionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
   
      const fullName = res.data.student.fullName;
      const ins = fullName
          .split(" ")
          .map(word => word[0])
          .join("");
          
      setInitial(ins);
      setStudent(res.data.student.fullName);
      setSessionInfo(res.data.session);
      setSubject(res.data.session.subject);
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || err.message, "error").then(res => {
        if(res.isConfirmed) {
          if(err.response?.data?.type == 'expired' || err.response?.data?.type == 'notFound') {
            localStorage.removeItem("attendanceSession");
            localStorage.removeItem("token");
            localStorage.removeItem("user");
          }
          navigate("/login");
        }
      });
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
        { 
          studentUsername: user.username,
          sessionInfo,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Swal.fire("Success", "Attendance marked!", "success");
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || err.message, "errorss");
    }
  };

  return (
    <>
      <div className="att-page">
          <h2 className="att-title">Attendance Page</h2>
        </div>
        <div className="attendance-page">
        <div className="att-profile">
          <span className="att-initial">{initial ? initial : 'L...'}</span>
        </div>
        <p className="att-name">{student ? student : 'Loading...'}</p>
        <div className="content">
          {subject ? <p className="att-class">Class: {subject}</p> : <p className="att-class">Loading session details...</p>}
          <button className="btn-att" onClick={handleMarkAttendance}>Submit Attendance</button>
          <button  className="btn-out" onClick={() => navigate("/login")}>Logout</button>
        </div>
      </div>
    </>
    
  );
}

export default Attendance;