import { useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export function useSyncTestResults() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  const syncMutation = useMutation({
    mutationFn: async (cachedData: {
      answers: Record<string, any>;
      completedAt: string;
      synced: boolean;
    }) => {
      return await apiRequest('POST', '/api/test-results', { answers: cachedData.answers });
    },
    onSuccess: () => {
      // Mark as synced
      const cached = localStorage.getItem('unisam_test_answers');
      if (cached) {
        const data = JSON.parse(cached);
        data.synced = true;
        localStorage.setItem('unisam_test_answers', JSON.stringify(data));
      }
      
      // Invalidate queries to refetch latest results
      queryClient.invalidateQueries({ queryKey: ['/api/test-results/latest'] });
      
      toast({
        title: 'Resultados guardados',
        description: 'Tus respuestas del test se han guardado correctamente.',
      });
    },
    onError: (error) => {
      console.error('Error syncing test results:', error);
    },
  });

  useEffect(() => {
    // Only attempt sync if user just authenticated and not loading
    if (isAuthenticated && !isLoading) {
      const cached = localStorage.getItem('unisam_test_answers');
      
      if (cached) {
        try {
          const data = JSON.parse(cached);
          
          // Only sync if not already synced
          if (!data.synced) {
            syncMutation.mutate(data);
          }
        } catch (error) {
          console.error('Error parsing cached test results:', error);
          // Clear invalid cache
          localStorage.removeItem('unisam_test_answers');
        }
      }
    }
  }, [isAuthenticated, isLoading]);

  return {
    isSyncing: syncMutation.isPending,
  };
}
