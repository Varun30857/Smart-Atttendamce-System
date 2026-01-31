import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import QrScanner from '../components/QrScanner';
import { API_BASE_URL } from '../config';

const StudentDashboard = () => {
    const { user } = useContext(AuthContext);
    const [attendance, setAttendance] = useState([]);
    const [scanning, setScanning] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchAttendance();
    }, []);

    const fetchAttendance = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const { data } = await axios.get(`${API_BASE_URL}/attendance/my`, config);
            setAttendance(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleScan = async (data) => {
        if (!data) return;

        // If it's a full URL (scanned from any app), navigate directly
        if (data.includes('/mark-attendance/')) {
            const token = data.split('/mark-attendance/').pop();
            window.location.href = `/mark-attendance/${token}`;
            return;
        }

        // Internal Scanner fallback logic (Legacy/Manual)
        setScanning(false);
        setMessage('Processing internal scan...');
        // ... navigation to mark-attendance or mark
        window.location.href = data;
    };

    return (
        <div className="container">
            <header style={{ marginBottom: '3rem' }}>
                <h1 className="animate-fade-in" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Student Dashboard</h1>
                <p className="animate-fade-in" style={{ color: 'var(--text-muted)' }}>Welcome back! Track your attendance and join new sessions.</p>
            </header>

            <div className="grid-cards" style={{ marginBottom: '4rem' }}>
                <div className="glass-panel card animate-fade-in" style={{ justifyContent: 'center', background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.05) 0%, rgba(255, 255, 255, 0.8) 100%)' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📱</div>
                    <h3 style={{ marginBottom: '0.5rem' }}>Scan with Any App</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                        You don't need to open this dashboard to mark attendance. Use <strong>Google Lens</strong>,
                        your <strong>iPhone Camera</strong>, or any QR scanner to scan the teacher's code.
                    </p>
                    <div className="status-badge status-active" style={{ alignSelf: 'flex-start' }}>Fastest Flow ⚡</div>
                </div>

                {scanning ? (
                    <div className="glass-panel card animate-fade-in" style={{ textAlign: 'center' }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Internal Scanner</h3>
                        <div style={{ position: 'relative', overflow: 'hidden', borderRadius: '16px', border: '1px solid var(--border)' }}>
                            <QrScanner onScanSuccess={handleScan} />
                        </div>
                        <button className="btn btn-outline" style={{ marginTop: '2rem', width: '100%' }} onClick={() => setScanning(false)}>
                            Close Scanner
                        </button>
                    </div>
                ) : (
                    <div className="glass-panel card animate-fade-in" style={{ textAlign: 'center', cursor: 'pointer', border: '1px dashed var(--primary)' }} onClick={() => setScanning(true)}>
                        <div style={{ padding: '3rem' }}>
                            <div style={{
                                width: '80px',
                                height: '80px',
                                background: 'var(--primary-glow)',
                                borderRadius: '24px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 1.5rem',
                                fontSize: '2.5rem'
                            }}>
                                📸
                            </div>
                            <h3 style={{ marginBottom: '0.5rem' }}>Use In-App Camera</h3>
                            <p style={{ color: 'var(--text-muted)' }}>Scan the code without leaving the app</p>
                        </div>
                    </div>
                )}
            </div>

            {message && (
                <div className="animate-fade-in" style={{
                    padding: '1.25rem',
                    background: 'rgba(52, 211, 153, 0.1)',
                    border: '1px solid rgba(52, 211, 153, 0.2)',
                    color: '#34d399',
                    borderRadius: '16px',
                    textAlign: 'center',
                    marginBottom: '2rem',
                    fontWeight: 600
                }}>
                    ✨ {message}
                </div>
            )}

            {error && (
                <div className="animate-fade-in" style={{
                    padding: '1.25rem',
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    color: '#f87171',
                    borderRadius: '16px',
                    textAlign: 'center',
                    marginBottom: '2rem',
                    fontWeight: 600
                }}>
                    ⚠️ {error}
                </div>
            )}

            {!window.isSecureContext && (
                <div className="animate-fade-in" style={{
                    padding: '1.5rem',
                    background: 'rgba(245, 158, 11, 0.1)',
                    border: '1px solid rgba(245, 158, 11, 0.2)',
                    color: '#d97706',
                    borderRadius: '16px',
                    marginBottom: '2rem',
                    fontSize: '0.9rem',
                    lineHeight: '1.5'
                }}>
                    <strong>⚠️ Secure Connection Required</strong>
                    <br />
                    Browser security rules block Camera and Location on "http" (unsecured) connections.
                    <br />
                    To fix this on mobile Chrome:
                    <ol style={{ marginTop: '0.5rem', paddingLeft: '1.5rem' }}>
                        <li>Type <strong>chrome://flags</strong> in your mobile browser.</li>
                        <li>Search for <strong>"Insecure origins treated as secure"</strong>.</li>
                        <li>Enable it and add: <code style={{ background: '#fef3c7', padding: '2px 4px', borderRadius: '4px' }}>{window.location.origin}</code></li>
                        <li>Relaunch Chrome.</li>
                    </ol>
                </div>
            )}

            <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px', overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', padding: '0 0.5rem' }}>
                    <h3 style={{ margin: 0 }}>Attendance History</h3>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Total Sessions: {attendance.length}
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table>
                        <thead>
                            <tr>
                                <th style={{ textAlign: 'left' }}>Session Date</th>
                                <th style={{ textAlign: 'left' }}>Class Name</th>
                                <th style={{ textAlign: 'center' }}>Status</th>
                                <th style={{ textAlign: 'center' }}>Verification</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attendance.length === 0 ? (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                                        No attendance records found yet.
                                    </td>
                                </tr>
                            ) : attendance.map((record) => (
                                <tr key={record._id}>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{new Date(record.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(record.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{record.session?.class?.name || 'Unknown Class'}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{record.session?.class?.subjectCode}</div>
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                        <span className={`status-badge ${record.status === 'Present' ? 'status-active' : 'status-inactive'}`}>
                                            {record.status}
                                        </span>
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                        {record.locationVerified ? (
                                            <span style={{ color: '#34d399', fontSize: '0.8rem', fontWeight: 700 }}>VERIFIED</span>
                                        ) : (
                                            <span style={{ color: '#facc15', fontSize: '0.8rem', fontWeight: 700 }}>UNVERIFIED</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
