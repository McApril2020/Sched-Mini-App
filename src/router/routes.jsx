import { createBrowserRouter, Navigate  } from 'react-router-dom';
import App from '../App';
import Login from '../pages/Login';
import Faculty from '../pages/Faculty';
import Student from '../pages/Student';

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

])

export default router;