import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { queryClient } from '@/lib/queryClient';
import {
  ACCESS_TOKEN_STORAGE_KEY,
  ADMIN_USER_STORAGE_KEY,
  getAccessToken,
  parseStoredAdminUser,
} from '../services/tokenStorage';

export function useAuthStorageSync(): void {
  const navigate = useNavigate();

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === null ||
        (event.key === ACCESS_TOKEN_STORAGE_KEY && event.newValue === null)
      ) {
        queryClient.clear();
        if (window.location.pathname !== '/admin/login') {
          navigate('/admin/login', { replace: true });
        }
        return;
      }

      if (event.key === ADMIN_USER_STORAGE_KEY) {
        const nextUser = parseStoredAdminUser(event.newValue);
        if (nextUser) {
          queryClient.setQueryData(['auth', 'me'], nextUser);
        } else if (getAccessToken()) {
          void queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, [navigate]);
}
