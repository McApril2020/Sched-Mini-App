import { createBrowserRouter, Navigate  } from 'react-router-dom';
import Login from '../pages/Login';
import Faculty from '../pages/Faculty';
import Student from '../pages/Student';
import Attendance from '../pages/Attendance';

const router = createBrowserRouter([
    {
        path: '/',
        element: <Navigate to="/login" />,
    },
    {
        path: '/login',
        element: <Login />,
    },
    {
        path: '/faculty',
        element: <Faculty />,
    },
    {
        path: '/student/:username',
        element: <Student />,
    },
    {
        path: '/login/attendance/:sessionId',
        element: <Attendance />,
    },
    {
        path: '*',
        element: <div>404 Page Not Found</div>,
    },

])

export default router;