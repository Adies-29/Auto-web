import { useQuery } from '@tanstack/react-query';
import * as usersService from '../services/usersService';

export const useUsers = (params?: {
  role?: usersService.UserRole;
  search?: string;
}) =>
  useQuery({
    queryKey: ['users', params],
    queryFn: () => usersService.getUsers(params),
  });
