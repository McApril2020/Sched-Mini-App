import '../styles/Student.css';
import { useLocation } from "react-router-dom";
import axios from "axios";
import { useState, useEffect } from 'react'
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

function Student() {
    const location = useLocation();
    const navigate = useNavigate();
    const user = location.state?.user || JSON.parse(localStorage.getItem("user"));

    const [currentDateTime, setCurrentDateTime] = useState(new Date());
    const [studentInfo, setStudentInfo] = useState('');
    const [initial, setInitial] = useState('');

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/");
        }
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentDateTime(new Date());
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const fetchStudent = async () => {
            try {
                const token = localStorage.getItem("token");

                const res = await axios.get(
                    `https://attendance-api-bmkw.onrender.com/student/${user.username}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );
                setStudentInfo(res.data.student)
                const { fullName } = res.data.student;
                const ins = fullName
                    .split(" ")
                    .map(word => word[0])
                    .join("");
                    
                setInitial(ins);
            } catch (error) {
                
            }
        }
        fetchStudent();
    }, [user]);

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
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                navigate("/login");
            }
        });
        
    };

    return (
        <>
            <div className="navbar">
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
                <span className='logout' onClick={handleLogout}>Logout</span>
            </div>
            <div className="container">
                <div className="profile">
                    <span className="initial">{initial ? initial : 'L...'}</span>
                </div>
                <div className="student-info">
                    <div className="info-row">
                        <span className="label">Student No</span>
                        <span className="colon">:</span>
                        <span className="value">{studentInfo ? studentInfo.username : 'Loading...'}</span>
                    </div>

                    <div className="info-row">
                        <span className="label">Student Name</span>
                        <span className="colon">:</span>
                        <span className="value">{studentInfo ? studentInfo.fullName : 'Loading...'}</span>
                    </div>

                    <div className="info-row">
                        <span className="label">Subject</span>
                        <span className="colon">:</span>
                        <span className="value">{studentInfo ? studentInfo.subject : 'Loading...'}</span>
                    </div>

                    <div className="info-row">
                        <span className="label">Class Start</span>
                        <span className="colon">:</span>
                        <span className="value">{studentInfo ? studentInfo.timeStart : 'Loading...'}</span>
                    </div>

                    <div className="info-row">
                        <span className="label">Class End</span>
                        <span className="colon">:</span>
                        <span className="value">{studentInfo ? studentInfo.timeEnd : 'Loading...'}</span>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Student;