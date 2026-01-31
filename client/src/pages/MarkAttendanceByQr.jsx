import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

const MarkAttendanceByQr = () => {
    const { sessionId, token } = useParams();
    const { user, loading } = useContext(AuthContext);
    const navigate = useNavigate();
    const [status, setStatus] = useState('processing');
    const [message, setMessage] = useState('Verifying your integrity and marking attendance...');

    // Simple device fingerprinting
    const getFingerprint = () => {
        const { userAgent } = navigator;
        const { screen, timezone } = window;
        return btoa(`${userAgent}-${screen.width}x${screen.height}-${Intl.DateTimeFormat().resolvedOptions().timeZone}`);
    };

    useEffect(() => {
        if (loading) return;

        if (!user) {
            const redirectPath = token ? `/mark-attendance/${token}` : `/mark/${sessionId}`;
            navigate(`/login?redirect=${encodeURIComponent(redirectPath)}`);
            return;
        }

        const markAttendance = async () => {
            try {
                // Get location first (Crucial for Anti-Proxy)
                navigator.geolocation.getCurrentPosition(async (position) => {
                    try {
                        const { latitude, longitude } = position.coords;
                        const config = { headers: { Authorization: `Bearer ${user.token}` } };
                        const fingerprint = getFingerprint();

                        // Use new token-based endpoint if available, fallback to legacy
                        const endpoint = token
                            ? `${API_BASE_URL}/attendance/mark/${token}`
                            : `${API_BASE_URL}/attendance`;

                        const payload = token
                            ? { latitude, longitude, fingerprint }
                            : { sessionId, latitude, longitude };

                        const { data } = await axios.post(endpoint, payload, config);

                        setStatus('success');
                        setMessage('Presence verified. Attendance marked successfully!');
                    } catch (error) {
                        setStatus('error');
                        setMessage(error.response?.data?.message || 'Verification failed. Please try again.');
                    }
                }, (error) => {
                    setStatus('error');
                    setMessage('Location access is mandatory. Please enable GPS in your browser settings.');
                }, { enableHighAccuracy: true });
            } catch (error) {
                setStatus('error');
                setMessage('An unexpected system error occurred.');
            }
        };

        markAttendance();
    }, [user, loading, sessionId, token, navigate]);

    return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '85vh' }}>
            <div className="glass-panel card animate-fade-in" style={{ width: '100%', maxWidth: '540px', textAlign: 'center', padding: '4rem' }}>
                {status === 'processing' && (
                    <>
                        <div className="loader" style={{ marginBottom: '2.5rem' }}></div>
                        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Processing...</h2>
                        <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>{message}</p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <div style={{
                            width: '100px',
                            height: '100px',
                            background: 'rgba(52, 211, 153, 0.1)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 2rem',
                            fontSize: '3.5rem',
                            border: '1px solid rgba(52, 211, 153, 0.3)',
                            color: '#34d399'
                        }}>
                            ✓
                        </div>
                        <h2 style={{ fontSize: '2.25rem', color: '#34d399', marginBottom: '1rem' }}>Success!</h2>
                        <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '2.5rem' }}>{message}</p>
                        <button className="btn btn-primary" style={{ width: '100%', padding: '1rem' }} onClick={() => navigate('/dashboard')}>
                            Proceed to Dashboard
                        </button>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <div style={{
                            width: '100px',
                            height: '100px',
                            background: 'rgba(244, 63, 94, 0.1)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 2rem',
                            fontSize: '3.5rem',
                            border: '1px solid rgba(244, 63, 94, 0.3)',
                            color: 'var(--accent)'
                        }}>
                            !
                        </div>
                        <h2 style={{ fontSize: '2.25rem', color: 'var(--accent)', marginBottom: '1rem' }}>Verification Failed</h2>
                        <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '2.5rem' }}>{message}</p>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => window.location.reload()}>Try Again</button>
                            <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => navigate('/dashboard')}>Dashboard</button>
                        </div>
                    </>
                )}

                {!window.isSecureContext && (
                    <div style={{
                        marginTop: '2.5rem',
                        padding: '1.25rem',
                        background: 'rgba(245, 158, 11, 0.1)',
                        border: '1px solid rgba(245, 158, 11, 0.2)',
                        color: '#d97706',
                        borderRadius: '16px',
                        textAlign: 'left',
                        fontSize: '0.85rem'
                    }}>
                        <strong>🔒 Security Note:</strong> Browser security (Chrome/Safari) blocks Camera and Location on unsecured "http" links.
                        To enable testing on this local IP, go to <strong>chrome://flags</strong> and enable <strong>"Insecure origins treated as secure"</strong> for this URL.
                    </div>
                )}
            </div>
        </div>
    );
};

export default MarkAttendanceByQr;
