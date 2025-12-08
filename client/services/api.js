// Serviços de API - Centraliza todas as chamadas HTTP
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const TCGDEX_URL = 'https://api.tcgdex.net/v2/pt';

// Instância axios com interceptors
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' }
});

// Adiciona token JWT automaticamente
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

// Redireciona para login se não autorizado
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && typeof window !== 'undefined') {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Serviço de Autenticação
export const authService = {
    login: async (email, password) => {
        const res = await api.post('/auth/login', { email, password });
        return res.data;
    },
    register: async (username, email, password) => {
        const res = await api.post('/auth/register', { username, email, password });
        return res.data;
    },
    forgotPassword: async (email, newPassword) => {
        const res = await api.post('/auth/forgot-password', { email, newPassword });
        return res.data;
    },
    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },
    isAuthenticated: () => {
        if (typeof window === 'undefined') return false;
        return !!localStorage.getItem('token');
    },
    getUser: () => {
        if (typeof window === 'undefined') return null;
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }
};

// Serviço TCGdex - API externa de cartas
export const tcgService = {
    searchCards: async (query) => {
        const res = await axios.get(`${TCGDEX_URL}/cards?name=${encodeURIComponent(query)}`);
        return res.data || [];
    },
    getSets: async () => {
        const res = await axios.get(`${TCGDEX_URL}/sets`);
        return res.data || [];
    },
    getSet: async (setId) => {
        const res = await axios.get(`${TCGDEX_URL}/sets/${setId}`);
        return res.data || {};
    }
};

// Serviço de Coleção
export const collectionService = {
    getAll: async () => {
        const res = await api.get('/collection');
        return res.data;
    },
    addCard: async (cardData) => {
        const res = await api.post('/collection', cardData);
        return res.data;
    },
    updateCard: async (id, data) => {
        const res = await api.put(`/collection/${id}`, data);
        return res.data;
    },
    removeCard: async (id) => {
        const res = await api.delete(`/collection/${id}`);
        return res.data;
    }
};

// Serviço de Times
export const teamService = {
    getAll: async () => {
        const res = await api.get('/teams');
        // Parse cards from JSON string to array
        return res.data.map(team => ({
            ...team,
            cards: typeof team.cards === 'string' ? JSON.parse(team.cards) : team.cards
        }));
    },
    create: async (name) => {
        const res = await api.post('/teams', { name });
        const team = res.data;
        return {
            ...team,
            cards: typeof team.cards === 'string' ? JSON.parse(team.cards) : team.cards
        };
    },
    update: async (id, data) => {
        const res = await api.put(`/teams/${id}`, data);
        const team = res.data;
        return {
            ...team,
            cards: typeof team.cards === 'string' ? JSON.parse(team.cards) : team.cards
        };
    },
    delete: async (id) => {
        const res = await api.delete(`/teams/${id}`);
        return res.data;
    }
};

// Serviço de Fichários
export const binderService = {
    getAll: async () => {
        const res = await api.get('/binders');
        // Parse pages from JSON string to array
        return res.data.map(binder => ({
            ...binder,
            pages: typeof binder.pages === 'string' ? JSON.parse(binder.pages) : binder.pages
        }));
    },
    create: async (name, layout) => {
        const res = await api.post('/binders', { name, layout });
        const binder = res.data;
        return {
            ...binder,
            pages: typeof binder.pages === 'string' ? JSON.parse(binder.pages) : binder.pages
        };
    },
    update: async (id, data) => {
        const res = await api.put(`/binders/${id}`, data);
        const binder = res.data;
        return {
            ...binder,
            pages: typeof binder.pages === 'string' ? JSON.parse(binder.pages) : binder.pages
        };
    },
    delete: async (id) => {
        const res = await api.delete(`/binders/${id}`);
        return res.data;
    }
};
