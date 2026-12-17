import { api } from './api';
import { useMutation } from '@tanstack/react-query';

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  accessToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: 'ADMIN' | 'DRIVER';
    createdAt: string;
    updatedAt: string;
  };
};

export const login = async (payload: LoginRequest): Promise<LoginResponse> => {
  const res = await api.post<LoginResponse>('/auth/login', payload);
  if (res.data.user.role !== 'ADMIN') {
    throw new Error('Akun ini bukan akun admin.');
  }
  return res.data;
};

export const useLogin = () => {
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      localStorage.setItem('accessToken', data.accessToken);
      window.location.href = '/admin';
    },
  });

  return mutation;
};

export const logout = () => {
  localStorage.removeItem('accessToken');
  window.location.href = '/';
};
