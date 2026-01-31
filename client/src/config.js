// This makes the app work both on localhost and on your local IP (mobile)
const HOST = window.location.hostname;

export const API_BASE_URL = `http://${HOST}:5000/api`;
export const APP_BASE_URL = `http://${HOST}:5173`;
