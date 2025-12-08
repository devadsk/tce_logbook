// config/api.js
// Centralized API configuration
// Update this IP address when your network changes

export const API_BASE_URL = 'http://172.20.10.2:5000/api';

// API-related configurations
export const API_TIMEOUT = 60000; // 60 seconds (increased for large data)
export const MAX_RETRY_ATTEMPTS = 3;

// Helper function to fetch with timeout
export const fetchWithTimeout = async (url, options = {}, timeout = API_TIMEOUT) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal,
        });
        clearTimeout(timeoutId);
        return response;
    } catch (error) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            throw new Error('Request timed out');
        }
        throw error;
    }
};
