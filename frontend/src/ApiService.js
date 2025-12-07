// src/ApiService.js
// Serwis do komunikacji z backendem

export class ApiService {
    constructor() {
        // ZMIEŃ NA SWÓJ ADRES BACKENDU
        this.baseUrl = 'http://localhost:4000/api';
        this.token = localStorage.getItem('echo_token') || null;
    }

    // Pomocnicza funkcja do requestów
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;

        const config = {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(this.token && { Authorization: `Bearer ${this.token}` }),
                ...options.headers,
            },
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Błąd serwera');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // === AUTENTYKACJA ===

    async register(username, password, email = null) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, password, email }),
        });

        if (data.token) {
            this.token = data.token;
            localStorage.setItem('echo_token', data.token);
            localStorage.setItem('echo_user', JSON.stringify(data.user));
        }

        return data;
    }

    async login(username, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
        });

        if (data.token) {
            this.token = data.token;
            localStorage.setItem('echo_token', data.token);
            localStorage.setItem('echo_user', JSON.stringify(data.user));
        }

        return data;
    }

    logout() {
        this.token = null;
        localStorage.removeItem('echo_token');
        localStorage.removeItem('echo_user');
    }

    isLoggedIn() {
        return !!this.token;
    }

    getCurrentUser() {
        const userJson = localStorage.getItem('echo_user');
        return userJson ? JSON.parse(userJson) : null;
    }

    // === SYNCHRONIZACJA DANYCH ===

    async syncPlayerData() {
        if (!this.isLoggedIn()) {
            throw new Error('Musisz być zalogowany');
        }

        const totalMb = parseInt(localStorage.getItem('echo_total_score') || 0);
        const credits = parseInt(localStorage.getItem('echo_credits') || 0);
        const highscore = parseInt(localStorage.getItem('echo_highscore') || 0);

        const data = await this.request('/data/sync', {
            method: 'POST',
            body: JSON.stringify({
                totalMbCollected: totalMb,
                highscoreSession: highscore,
                credits: credits,
            }),
        });

        return data;
    }

    // === LEADERBOARD ===

    async getLeaderboard() {
        const data = await this.request('/data/leaderboard', {
            method: 'GET',
        });

        return data.leaderboard || [];
    }

    // === SPRAWDZENIE POŁĄCZENIA ===

    async testConnection() {
        try {
            const response = await fetch(this.baseUrl.replace('/api', ''));
            return response.ok;
        } catch {
            return false;
        }
    }
}

// Singleton - jedna instancja w całej grze
export const apiService = new ApiService();
