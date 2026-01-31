import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import MarkAttendanceByQr from './pages/MarkAttendanceByQr';

const PrivateRoute = ({ children, roles }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) return <div>Loading...</div>;

    if (!user) {
        return <Navigate to="/login" />;
    }

    if (roles && !roles.includes(user.role)) {
        return <div className="container">Not Authorized</div>;
    }

    return children;
};

const DashboardRedirect = () => {
    const { user, loading } = useContext(AuthContext);
    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" />;

    if (user.role === 'teacher') return <Navigate to="/teacher-dashboard" />;
    if (user.role === 'student') return <Navigate to="/student-dashboard" />;
    if (user.role === 'admin') return <Navigate to="/teacher-dashboard" />; // Admin gets teacher view for now

    return <Navigate to="/login" />;
}

function App() {
    return (
        <Router>
            <AuthProvider>
                <Navbar />
                <Routes>
                    <Route path="/" element={<DashboardRedirect />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/mark/:sessionId" element={<MarkAttendanceByQr />} />
                    <Route path="/mark-attendance/:token" element={<MarkAttendanceByQr />} />

                    <Route
                        path="/teacher-dashboard"
                        element={
                            <PrivateRoute roles={['teacher', 'admin']}>
                                <TeacherDashboard />
                            </PrivateRoute>
                        }
                    />

                    <Route
                        path="/student-dashboard"
                        element={
                            <PrivateRoute roles={['student']}>
                                <StudentDashboard />
                            </PrivateRoute>
                        }
                    />

                    <Route path="/dashboard" element={<DashboardRedirect />} />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;
