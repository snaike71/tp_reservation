import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Fonction pour configurer les headers d'authentification
export function setAuthHeaders(user: {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
}) {
  apiClient.defaults.headers.common['x-clerk-user-id'] = user.id;
  apiClient.defaults.headers.common['x-clerk-user-email'] = user.email;
  if (user.firstName) {
    apiClient.defaults.headers.common['x-clerk-user-firstname'] = user.firstName;
  }
  if (user.lastName) {
    apiClient.defaults.headers.common['x-clerk-user-lastname'] = user.lastName;
  }
}

// Fonction pour nettoyer les headers (déconnexion)
export function clearAuthHeaders() {
  delete apiClient.defaults.headers.common['x-clerk-user-id'];
  delete apiClient.defaults.headers.common['x-clerk-user-email'];
  delete apiClient.defaults.headers.common['x-clerk-user-firstname'];
  delete apiClient.defaults.headers.common['x-clerk-user-lastname'];
}

// Intercepteur pour gérer les erreurs
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.error) {
      return Promise.reject(error.response.data);
    }
    return Promise.reject({
      error: {
        code: 'NETWORK_ERROR',
        message: 'Erreur de connexion au serveur',
      },
    });
  }
);
