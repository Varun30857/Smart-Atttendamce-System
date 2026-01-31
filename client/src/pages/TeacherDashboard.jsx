import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import QrGenerator from '../components/QrGenerator';
import { API_BASE_URL, APP_BASE_URL } from '../config';

const TeacherDashboard = () => {
    const { user } = useContext(AuthContext);
    const [classes, setClasses] = useState([]);
    const [activeSession, setActiveSession] = useState(null);
    const [selectedClassId, setSelectedClassId] = useState('');
    const [sessionDuration, setSessionDuration] = useState(10);

    // History specific states
    const [showingHistoryModal, setShowingHistoryModal] = useState(false);
    const [historySessions, setHistorySessions] = useState([]);
    const [selectedHistorySession, setSelectedHistorySession] = useState(null);
    const [attendees, setAttendees] = useState([]);

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const { data } = await axios.get(`${API_BASE_URL}/classes`, config);
            setClasses(data);
        } catch (error) {
            console.error(error);
        }
    };

    const createClass = async (e) => {
        e.preventDefault();
        const name = prompt("Enter Class Name (e.g. CS101)");
        if (!name) return;
        const subjectCode = prompt("Enter Subject Code (e.g. CS-MATH)");
        const schedule = prompt("Enter Schedule (e.g. Mon 10am)");

        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.post(`${API_BASE_URL}/classes`, { name, subjectCode, schedule }, config);
            fetchClasses();
            alert("Class Created!");
        } catch (error) {
            alert("Failed to create class");
        }
    };

    const startSession = async () => {
        if (!selectedClassId) return alert('Select a class');
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const config = { headers: { Authorization: `Bearer ${token}` } };

            navigator.geolocation.getCurrentPosition(async (position) => {
                const { latitude, longitude } = position.coords;
                const { data } = await axios.post(`${API_BASE_URL}/sessions`, {
                    classId: selectedClassId,
                    durationMinutes: sessionDuration,
                    latitude,
                    longitude,
                    radius: 200
                }, config);
                setActiveSession(data);
            }, async (err) => {
                const { data } = await axios.post(`${API_BASE_URL}/sessions`, {
                    classId: selectedClassId,
                    durationMinutes: sessionDuration
                }, config);
                setActiveSession(data);
            });

        } catch (error) {
            alert(error.response?.data?.message || 'Error creating session');
        }
    };

    const endSession = async () => {
        if (!activeSession) return;
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.put(`${API_BASE_URL}/sessions/${activeSession._id}/end`, {}, config);
            setActiveSession(null);
        } catch (error) {
            console.error(error);
        }
    }

    const viewHistory = async (classId) => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const config = { headers: { Authorization: `Bearer ${token}` } };

            // First fetch sessions list
            const { data } = await axios.get(`${API_BASE_URL}/sessions/history/${classId}`, config);

            setHistorySessions(data);
            setSelectedHistorySession(null); // Reset selection
            setAttendees([]);
            setShowingHistoryModal(true);

        } catch (error) {
            console.log(error);
            alert("Could not fetch sessions");
        }
    }

    const viewSessionAttendees = async (sessionId) => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const config = { headers: { Authorization: `Bearer ${token}` } };

            const { data } = await axios.get(`${API_BASE_URL}/attendance/session/${sessionId}`, config);

            setSelectedHistorySession(sessionId);
            setAttendees(data);
        } catch (error) {
            console.log(error);
            alert("Could not fetch attendees");
        }
    }

    return (
        <div className="container" style={{ position: 'relative' }}>
            <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h1 className="animate-fade-in" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Teacher Console</h1>
                    <p className="animate-fade-in" style={{ color: 'var(--text-muted)' }}>Manage your classes and monitor real-time attendance.</p>
                </div>
                <button className="btn btn-primary animate-fade-in" onClick={createClass}>
                    <span style={{ fontSize: '1.2rem' }}>+</span> Create New Class
                </button>
            </header>

            <div className="grid-cards animate-fade-in" style={{ marginBottom: '4rem' }}>
                <div className="glass-panel card" style={{ position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--primary)' }}></div>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1.2rem' }}>🚀</span> Quick Session
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Select Class</label>
                            <select className="input-field" value={selectedClassId} onChange={(e) => setSelectedClassId(e.target.value)} style={{ color: 'var(--text-main)', background: '#ffffff', appearance: 'none' }}>
                                <option value="">Choose a class...</option>
                                {classes.map(c => (
                                    <option key={c._id} value={c._id}>{c.name} — {c.subjectCode}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Duration (Minutes)</label>
                            <input
                                className="input-field"
                                type="number"
                                placeholder="10"
                                value={sessionDuration}
                                onChange={(e) => setSessionDuration(e.target.value)}
                            />
                        </div>
                        {!activeSession ? (
                            <button className="btn btn-primary" onClick={startSession} style={{ width: '100%', padding: '1rem' }}>
                                Start Attendance Session
                            </button>
                        ) : (
                            <button className="btn btn-primary" onClick={endSession} style={{ width: '100%', padding: '1rem', background: 'var(--accent)', boxShadow: '0 4px 20px rgba(244, 63, 94, 0.4)' }}>
                                Terminate Active Session
                            </button>
                        )}
                    </div>
                </div>

                {activeSession && (
                    <div className="glass-panel card animate-fade-in" style={{ alignItems: 'center', textAlign: 'center', justifyContent: 'center', border: '2px solid var(--primary)' }}>
                        <div className="status-badge status-active" style={{ marginBottom: '1rem' }}>Live Session</div>
                        <h3 style={{ marginBottom: '0.5rem' }}>Scan to Mark Presence</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Expires in {sessionDuration} minutes</p>
                        <div style={{
                            background: 'white',
                            padding: '1.5rem',
                            borderRadius: '24px',
                            boxShadow: '0 0 40px var(--primary-glow)',
                            marginBottom: '1.5rem'
                        }}>
                            <QrGenerator value={`${APP_BASE_URL}/mark-attendance/${activeSession.signedToken}`} />
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>ID: {activeSession._id}</p>
                    </div>
                )}
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.75rem' }}>Your Academic Classes</h2>
            </div>

            <div className="grid-cards">
                {classes.length === 0 ? (
                    <div className="glass-panel card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '5rem' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📚</div>
                        <h3>No classes found</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Create your first class to start taking attendance</p>
                    </div>
                ) : classes.map(cls => (
                    <div key={cls._id} className="glass-panel card" style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                            <div>
                                <h4 style={{ margin: 0, fontSize: '1.25rem' }}>{cls.name}</h4>
                                <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 700 }}>{cls.subjectCode}</span>
                            </div>
                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '8px', fontSize: '0.75rem' }}>
                                🗓️ {cls.schedule}
                            </div>
                        </div>

                        <div style={{ marginTop: 'auto', display: 'flex', gap: '0.5rem' }}>
                            <button className="btn btn-outline" style={{ flex: 1, fontSize: '0.8rem', padding: '0.6rem' }} onClick={() => viewHistory(cls._id)}>
                                View Logs
                            </button>
                            <button className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.6rem' }} title="Class Settings">
                                ⚙️
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {showingHistoryModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div className="glass-panel card" style={{ width: '600px', height: '80vh', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                            <h3 style={{ margin: 0 }}>Attendance History</h3>
                            <button onClick={() => setShowingHistoryModal(false)} style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            {/* Left Side: Sessions List */}
                            <div style={{ flex: 1, borderRight: '1px solid var(--border)', paddingRight: '1rem' }}>
                                <h4 style={{ marginBottom: '0.5rem', color: '#94a3b8' }}>Sessions</h4>
                                {historySessions.length === 0 && <p style={{ fontSize: '0.9rem' }}>No sessions found.</p>}
                                {historySessions.map(s => (
                                    <div
                                        key={s._id}
                                        onClick={() => viewSessionAttendees(s._id)}
                                        style={{
                                            padding: '0.75rem',
                                            background: selectedHistorySession === s._id ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                            marginBottom: '0.5rem',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontSize: '0.9rem'
                                        }}
                                    >
                                        <div>{new Date(s.createdAt).toLocaleDateString()}</div>
                                        <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>{new Date(s.createdAt).toLocaleTimeString()}</div>
                                        {s.isActive && <span style={{ color: '#34d399', fontSize: '0.7rem' }}>Active</span>}
                                    </div>
                                ))}
                            </div>

                            {/* Right Side: Attendees List */}
                            <div style={{ flex: 2, paddingLeft: '0.5rem' }}>
                                <h4 style={{ marginBottom: '0.5rem', color: '#94a3b8' }}>Student List</h4>
                                {!selectedHistorySession && <p style={{ fontSize: '0.9rem' }}>Select a session to view attendance.</p>}
                                {selectedHistorySession && attendees.length === 0 && <p>No attendance records for this session.</p>}

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    {attendees.map(a => (
                                        <div key={a._id} style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                                            <div style={{ fontWeight: 'bold' }}>{a.student.name}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>ID: {a.student.studentId || 'N/A'}</div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.8rem' }}>
                                                <span>{new Date(a.createdAt).toLocaleTimeString()}</span>
                                                <span style={{ color: a.locationVerified ? '#34d399' : '#facc15' }}>
                                                    {a.locationVerified ? '✅ Verified Loc' : '⚠️ Unverified Loc'}
                                                </span>
                                            </div>
                                            {a.location && a.location.latitude && (
                                                <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#94a3b8' }}>
                                                    Locations: {a.location.latitude.toFixed(5)}, {a.location.longitude.toFixed(5)}
                                                    <br />
                                                    <a
                                                        href={`https://www.google.com/maps?q=${a.location.latitude},${a.location.longitude}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        style={{ color: 'var(--primary)', textDecoration: 'underline' }}
                                                    >
                                                        View on Google Maps
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherDashboard;
