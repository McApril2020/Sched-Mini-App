import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import QRGenerator from '../components/QRgenerator';
import '../styles/Faculty.css';

function Faculty() {
    const location = useLocation();
    const navigate = useNavigate();
    const user = location.state?.user || JSON.parse(localStorage.getItem("user"));

    const [facultyData, setFacultyData] = useState(null);
    const [schedule, setSchedule] = useState([]);
    const [qrValue, setQrValue] = useState(""); 
    const [showQR, setShowQR] = useState(false); 
    const [currentDateTime, setCurrentDateTime] = useState(new Date());

    const [attendanceLog, setAttendanceLog] = useState([]);
    const [sessionId, setSessionId] = useState("");
    const token = localStorage.getItem("token");

    useEffect(() => {
        if (!sessionId) return;

        const fetchAttendance = async () => {
            try {
                const res = await axios.get(`https://attendance-api-bmkw.onrender.com/session/${sessionId}/attendance`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setAttendanceLog(res.data.attendance);
            } catch (err) {
                console.error("Failed to fetch attendance:", err);
            }
        };

        fetchAttendance(); 
        const interval = setInterval(fetchAttendance, 30000); 

        return () => clearInterval(interval);
    }, [sessionId, token]);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) navigate("/login");
    }, []);

    useEffect(() => {
        const interval = setInterval(() => setCurrentDateTime(new Date()), 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const fetchFaculty = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await axios.get(`https://attendance-api-bmkw.onrender.com/faculty/${user.id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setFacultyData(res.data.faculty);
                setSchedule(res.data.schedule);
            } catch (err) {
                console.error("Failed to fetch faculty data:", err);
            }
        };
        fetchFaculty();
    }, [user]);

    const handleGenerateQR = async () => {
        if (!schedule || schedule.length === 0) {
            Swal.fire("No schedule found for this faculty!");
            return;
        }

        const inputOptions = {};
        schedule.forEach(item => {
            inputOptions[item.subject] = `${item.subject} (${item.sched} ${item.timeStart} - ${item.timeEnd})`;
        });

        const { value: selectedSubject } = await Swal.fire({
            title: "Select a Subject",
            input: "select",
            inputOptions,
            inputPlaceholder: "Select a Subject",
            showCancelButton: true,
            inputValidator: (value) => !value && "You need to select a subject!"
        });

        if (!selectedSubject) return;

        const selectedSchedule = schedule.find(item => item.subject === selectedSubject);
        const now = new Date();
        const start = new Date(`${selectedSchedule.sched}T${selectedSchedule.timeStart}`);
        const end = new Date(`${selectedSchedule.sched}T${selectedSchedule.timeEnd}`);
        const allowedStart = new Date(start);
        allowedStart.setMinutes(allowedStart.getMinutes() - 10);

        if (now < allowedStart) {
            Swal.fire({ icon: "warning", title: "Too Early", text: "Class has not started yet." });
            return;
        }
        if (now > end) {
            Swal.fire({ icon: "error", title: "Schedule Finished", text: "Class has already ended." });
            return;
        }

        try {
            const token = localStorage.getItem("token");
            const res = await axios.post(
                `https://attendance-api-bmkw.onrender.com/faculty/${user.id}/generate-qr`,
                {
                    subject: selectedSchedule.subject,
                    sched: selectedSchedule.sched,
                    timeStart: selectedSchedule.timeStart,
                    timeEnd: selectedSchedule.timeEnd
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSessionId(res.data.sessionId);
            setQrValue(res.data.link);
            setShowQR(true);
        } catch (err) {
            Swal.fire("Error generating QR", err.response?.data?.message || err.message);
        }
    };

    const handleLogout = () => {
        Swal.fire({
            title: "Logout",
            text: "Are you sure?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#4b88c1",
            cancelButtonColor: "#e08383",
            confirmButtonText: "Logout"
        }).then(result => {
            if (result.isConfirmed) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login");
            }
        });
    };

    return (
        <>
            <div className="nav">
                <h2 className="app-title">Your Daily Sched-APP</h2>
                <div className="user">
                    <span className='nav-date'>{currentDateTime.toLocaleString()}</span>
                    <span className='prof'>{facultyData ? `${facultyData.position} ${facultyData.FirstName} ${facultyData.LastName}` : 'Loading...'}</span>
                    <span className='logout' onClick={handleLogout}>Logout</span>
                </div>
            </div>
            <div className="container">
                {!showQR && <button className='btn-gen' onClick={handleGenerateQR}>Generate QR Code</button>}
                {showQR && (
                    <div className="qr-section">
                        <QRGenerator value={qrValue} />
                        <button className='btn-gen' onClick={handleGenerateQR}>Generate New QR Code</button>
                    </div>
                )}
                {attendanceLog.length > 0 ? (
                    <div className="student-attendance">
                        <ul>
                            <h3 className="title-attendance">Student Attendance Log</h3>
                            {attendanceLog.map(student => (
                                <li key={student.username}>
                                    {student.fullName} ({student.username}) - {student.subject} [{student.timeStart} - {student.timeEnd}]
                                </li>
                            ))}
                        </ul>
                    </div>
                )
                 : (
                    <span>-</span>
                 )}
            </div>
            
        </>
    );
}

export default Faculty;