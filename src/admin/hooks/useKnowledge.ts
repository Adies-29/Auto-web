import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as knowledgeService from '../services/knowledgeService';

const isProcessing = (status?: knowledgeService.KnowledgeStatus) =>
  status === 'PENDING' || status === 'PROCESSING';

export const useKnowledgeDocuments = () =>
  useQuery({
    queryKey: ['knowledge-documents'],
    queryFn: () => knowledgeService.getKnowledgeDocuments({ limit: 200 }),
    refetchInterval: (query) =>
      query.state.data?.some((doc) => isProcessing(doc.status)) ? 3000 : false,
  });

export const useKnowledgeDocument = (id: string | null) =>
  useQuery({
    queryKey: ['knowledge-documents', id],
    queryFn: () => knowledgeService.getKnowledgeDocument(id as string),
    enabled: Boolean(id),
    refetchInterval: (query) =>
      isProcessing(query.state.data?.status) ? 3000 : false,
  });

export const useUploadKnowledgeDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: knowledgeService.UploadKnowledgeInput) =>
      knowledgeService.uploadKnowledgeDocument(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['knowledge-documents'] }),
  });
};

export const useDeleteKnowledgeDocument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => knowledgeService.deleteKnowledgeDocument(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['knowledge-documents'] }),
  });
};
