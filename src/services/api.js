import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (username, password) => {
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);
    return api.post('/auth/token', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
  },
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me')
};

export const topicsAPI = {
  getTopics: () => api.get('/topics/'),
  getCategory: (name) => api.get(`/topics/category/${name}`),
  updateTopic: (id, data) => api.put(`/topics/${id}`, data),
  completeTopic: (id) => api.put(`/topics/${id}/complete`),
  updateNotes: (id, notes) => api.put(`/topics/${id}/notes`, { notes }),
};

export const progressAPI = {
  getProgress: () => api.get('/progress/')
};

export const analyticsAPI = {
  getAnalytics: () => api.get('/analytics/')
};

export const studyAPI = {
  getLogs: () => api.get('/studylog/'),
  createLog: (topic_id, hours) => api.post('/studylog/', {
    topic_id,
    hours,
    date: new Date().toISOString().split('T')[0]
  })
};

export const flashcardsAPI = {
  getDue: () => api.get('/flashcards/due'),
  create: (topic_id, question, answer) => api.post('/flashcards/', { topic_id, question, answer }),
  review: (flashcard_id, quality) => api.post('/flashcards/review', { flashcard_id, quality })
};

export const questsAPI = {
  getStats: () => api.get('/quests/stats'),
  getQuests: () => api.get('/quests/'),
  complete: (topic_id) => api.post(`/quests/complete/${topic_id}`)
};

export default api;
