import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';

export const api = axios.create({
  baseURL: 'http://localhost:3000/api', // Sesuaikan dengan port backend Anda
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor: Otomatis tambahkan token sebelum request dikirim
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Mengambil data versi aplikasi dari backend
export const fetchAppVersions = async () => {
  const { data } = await axios.get('http://localhost:3000/api/app-versions');
  return data.data; // Menyesuaikan format response backend { success, message, data }
};