import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as modelsService from '../services/modelsService';

export const useModels = () =>
  useQuery({
    queryKey: ['models'],
    queryFn: modelsService.getModels,
  });

export const useAddModelVersion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      modelId,
      input,
    }: {
      modelId: string;
      input: modelsService.NewModelVersion;
    }) => modelsService.addModelVersion(modelId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['models'] }),
  });
};

export const useActivateModelVersion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      modelId,
      versionId,
    }: {
      modelId: string;
      versionId: string;
    }) => modelsService.activateModelVersion(modelId, versionId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['models'] }),
  });
};

export const useDeleteModelVersion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      modelId,
      versionId,
    }: {
      modelId: string;
      versionId: string;
    }) => modelsService.deleteModelVersion(modelId, versionId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['models'] }),
  });
};
