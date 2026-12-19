import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as brandsService from '../services/brandsService';

export const useBrands = () =>
  useQuery({
    queryKey: ['brands'],
    queryFn: brandsService.getBrands,
  });

export const useCreateBrand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: brandsService.BrandInput) =>
      brandsService.createBrand(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['brands'] }),
  });
};

export const useUpdateBrand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: brandsService.BrandInput;
    }) => brandsService.updateBrand(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['brands'] }),
  });
};

export const useDeleteBrand = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => brandsService.deleteBrand(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['brands'] }),
  });
};
