import { useState, useEffect, useCallback } from 'react';
import { supabaseService, InterventionWithDetails } from '@/services/supabaseService';

export function useInterventionDetail(interventionId: string) {
  const [intervention, setIntervention] = useState<InterventionWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIntervention = useCallback(async () => {
    if (!interventionId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data = await supabaseService.getInterventionWithDetailsById(interventionId);

      if (!data) {
        setError('Intervention introuvable');
        return;
      }

      setIntervention(data);
    } catch (err) {
      console.error('Erreur lors du chargement de l\'intervention:', err);
      setError('Impossible de charger l\'intervention');
    } finally {
      setLoading(false);
    }
  }, [interventionId]);

  // Charger les données au montage et quand l'ID change
  useEffect(() => {
    fetchIntervention();
  }, [fetchIntervention]);

  const updateInterventionStatus = async (status: 'planned' | 'done' | 'missed') => {
    if (!intervention) return false;

    try {
      await supabaseService.updateIntervention(intervention.id, { status });

      // Mettre à jour l'état local
      setIntervention(prev => prev ? { ...prev, status } : null);

      return true;
    } catch (err) {
      console.error('Erreur lors de la mise à jour du statut:', err);
      setError('Impossible de mettre à jour le statut');
      return false;
    }
  };

  const refreshIntervention = () => {
    fetchIntervention();
  };

  return {
    intervention,
    loading,
    error,
    refetch: refreshIntervention,
    updateInterventionStatus
  };
}