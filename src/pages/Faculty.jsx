import { useState, useEffect } from 'react'
import { useLocation } from "react-router-dom";
import axios from "axios";
import QRGenerator from '../components/QRgenerator';
import { useNavigate } from "react-router-dom";
import '../styles/Faculty.css';
import Swal from "sweetalert2";

function Faculty() {
    const location = useLocation();
    const [currentDateTime, setCurrentDateTime] = useState(new Date());
    const user = location.state?.user || JSON.parse(localStorage.getItem("user"));

    const [facultyData, setFacultyData] = useState(null);
    const [schedule, setSchedule] = useState([]);

    const [qrValue, setQrValue] = useState(""); 
    const [showQR, setShowQR] = useState(false); 

    const navigate = useNavigate();

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentDateTime(new Date());
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const fetchFaculty = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/faculty/${user.id}`);
                setFacultyData(res.data.faculty);
                setSchedule(res.data.schedule);
                console.log(res.data);
            } catch (err) {
                console.error("Failed to fetch faculty data:", err);
            }
        };

        fetchFaculty();
    }, [user])

    const handleGenerateQR = async () => {
        if (!schedule || schedule.length === 0) {
            Swal.fire("No schedule found for this faculty!");
            return;
        }
    
        const inputOptions = {};
        schedule.forEach((item) => {
            inputOptions[item.subject] = `${item.subject} (${item.sched} ${item.timeStart} - ${item.timeEnd})`;
        });
    
        const { value: selectedSubject } = await Swal.fire({
            title: "Select a Subject",
            input: "select",
            inputOptions: inputOptions,
            inputPlaceholder: "Select a Subject",
            showCancelButton: true,
            inputValidator: (value) => {
                if (!value) return "You need to select a subject!";
            }
        });
    
        if (selectedSubject) {
    
            const selectedSchedule = schedule.find(
                item => item.subject === selectedSubject
            );
    
            const now = new Date();
    
            const start = new Date(`${selectedSchedule.sched}T${selectedSchedule.timeStart}`);
            const end = new Date(`${selectedSchedule.sched}T${selectedSchedule.timeEnd}`);

            const allowedStart = new Date(start);
            allowedStart.setMinutes(allowedStart.getMinutes() - 10);
   
            if (now < allowedStart) {
                Swal.fire({
                    icon: "warning",
                    title: "Too Early",
                    text: "The selected subject schedule has not started yet."
                });
                return;
            }
    
            if (now > end) {
                Swal.fire({
                    icon: "error",
                    title: "Schedule Finished",
                    text: "The selected subject schedule has already ended."
                });
                return;
            }
    
            const qrData = {
                faculty: `${facultyData.FirstName} ${facultyData.LastName}`,
                subject: selectedSchedule.subject,
                schedule: selectedSchedule.sched,
                timeStart: selectedSchedule.timeStart,
                timeEnd: selectedSchedule.timeEnd,
                link: 'https://april-todo-miniapp.netlify.app/'
            };
            console.log(qrData);
            setQrValue(JSON.stringify(qrData));
            setShowQR(true);
        }
    };

    const handleLogout = () => {
        Swal.fire({
            title: "Logout",
            text: "Are you sure you want to leave this page",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#4b88c1",
            cancelButtonColor: "#e08383",
            confirmButtonText: "Logout"
            }).then((result) => {
            if (result.isConfirmed) {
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
                    <span className='nav-date'>
                        {currentDateTime.toLocaleString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                            hour: "numeric",
                            minute: "numeric",
                            second: "numeric",
                            hour12: true
                        })}
                    </span>
                    <span className='prof'>{facultyData ? `${facultyData.position} ${facultyData.FirstName} ${facultyData.LastName}` : 'Loading...'}</span>
                    <span className='logout' onClick={handleLogout}>Logout</span>
                </div>
            </div>
            <div className="container">
                {!showQR && (
                    <button className='btn-gen' onClick={handleGenerateQR}>
                        Generate QR Code
                    </button>
                )}

                {showQR && (
                    <div className="qr-section">
                        <QRGenerator value={qrValue} />
                        <button className='btn-gen' onClick={handleGenerateQR}>
                            Generate New QR Code
                        </button>
                    </div>
                )}
            </div>
        </>
    )
}

export default Faculty;