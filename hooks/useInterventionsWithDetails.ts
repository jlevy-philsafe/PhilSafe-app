import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabaseService, InterventionWithDetails } from '@/services/supabaseService';
import { useSessionUser } from '@/context/UserContext';

interface UseInterventionsWithDetailsOptions {
  date?: string;
  status?: 'planned' | 'done' | 'missed';
  patientId?: string;
  intervenantId?: string;
  autoRefresh?: boolean;
}

export function useInterventionsWithDetails(options: UseInterventionsWithDetailsOptions = {}) {
  const [interventions, setInterventions] = useState<InterventionWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { profile } = useSessionUser();

  // Mémoriser les options pour éviter les re-renders
  const memoizedOptions = useMemo(() => options, [
    options?.date,
    options?.status,
    options?.patientId,
    options?.intervenantId,
    options?.autoRefresh
  ]);

  const fetchInterventions = useCallback(async () => {
    if (!profile?.id) return;

    try {
      setLoading(true);
      setError(null);

      const queryOptions: any = { ...memoizedOptions };

      // Filtrer selon le rôle de l'utilisateur
      if (profile.role === 'aidant') {
        queryOptions.aidantId = profile.id;
        console.log('🔍 DEBUG useInterventionsWithDetails - Aidant:', {
          aidantId: profile.id,
          fullName: profile.full_name,
          queryOptions
        });
      } else if (profile.role === 'intervenant') {
        // Pour les intervenants, il faut d'abord trouver l'ID de l'intervenant lié
        // Cette logique devrait être adaptée selon votre architecture
        queryOptions.intervenantId = profile.id;
        console.log('🔍 DEBUG useInterventionsWithDetails - Intervenant:', {
          intervenantId: profile.id,
          queryOptions
        });
      }

      const data = await supabaseService.getInterventionsWithDetails(queryOptions);

      console.log('🔍 DEBUG useInterventionsWithDetails - Résultats:', {
        role: profile.role,
        userId: profile.id,
        interventionsCount: data.length,
        interventions: data.map(i => ({
          id: i.id,
          patient_name: i.patient_name,
          intervenant_name: i.intervenant_name,
          intervenant_speciality: i.intervenant_speciality,
          scheduled_start: i.scheduled_start,
          status: i.status,
          notes: i.notes
        }))
      });

      setInterventions(data);
    } catch (err) {
      console.error('Erreur lors du chargement des interventions avec détails:', err);
      setError('Impossible de charger les interventions');
    } finally {
      setLoading(false);
    }
  }, [profile?.id, profile?.role, memoizedOptions]);

  // Charger les données au montage et quand les options changent
  useEffect(() => {
    fetchInterventions();
  }, [fetchInterventions]);

  // Subscription temps réel si autoRefresh est activé
  useEffect(() => {
    if (!memoizedOptions.autoRefresh) return;

    const subscription = supabaseService.subscribeToInterventions((payload) => {
      console.log('Intervention mise à jour:', payload);
      // Recharger les données quand il y a un changement
      fetchInterventions();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [memoizedOptions.autoRefresh, fetchInterventions]);

  const updateInterventionStatus = async (interventionId: string, status: 'planned' | 'done' | 'missed') => {
    try {
      await supabaseService.updateIntervention(interventionId, { status });

      // Mettre à jour l'état local
      setInterventions(prev =>
        prev.map(intervention =>
          intervention.id === interventionId
            ? { ...intervention, status }
            : intervention
        )
      );

      return true;
    } catch (err) {
      console.error('Erreur lors de la mise à jour du statut:', err);
      setError('Impossible de mettre à jour le statut');
      return false;
    }
  };

  // Utilitaires pour filtrer les interventions enrichies
  const getTodayInterventions = () => {
    const today = new Date().toISOString().split('T')[0];
    return interventions.filter(intervention =>
      intervention.scheduled_start.startsWith(today)
    );
  };

  const getPastInterventions = () => {
    const now = new Date();
    return interventions.filter(intervention =>
      new Date(intervention.scheduled_start) < now
    );
  };

  const getUpcomingInterventions = () => {
    const now = new Date();
    return interventions.filter(intervention =>
      new Date(intervention.scheduled_start) > now
    );
  };

  const getInterventionsByStatus = (status: 'planned' | 'done' | 'missed') => {
    return interventions.filter(intervention => intervention.status === status);
  };

  const getInterventionsByIntervenant = (intervenantName: string) => {
    return interventions.filter(intervention =>
      intervention.intervenant_name.toLowerCase().includes(intervenantName.toLowerCase())
    );
  };

  const getInterventionsBySpeciality = (speciality: string) => {
    return interventions.filter(intervention =>
      intervention.intervenant_speciality === speciality
    );
  };

  const getInterventionsWithPhoneNumber = () => {
    return interventions.filter(intervention => intervention.intervenant_phone);
  };

  const getIntervenantsSummary = () => {
    const summary = interventions.reduce((acc, intervention) => {
      const key = intervention.intervenant_name;
      if (!acc[key]) {
        acc[key] = {
          name: intervention.intervenant_name,
          speciality: intervention.intervenant_speciality,
          phone: intervention.intervenant_phone,
          has_account: intervention.intervenant_has_account,
          interventions_count: 0,
          planned: 0,
          done: 0,
          missed: 0
        };
      }
      acc[key].interventions_count++;
      acc[key][intervention.status]++;
      return acc;
    }, {} as Record<string, any>);

    return Object.values(summary);
  };

  return {
    interventions,
    loading,
    error,
    refetch: fetchInterventions,
    updateInterventionStatus,
    // Utilitaires
    getTodayInterventions,
    getPastInterventions,
    getUpcomingInterventions,
    getInterventionsByStatus,
    getInterventionsByIntervenant,
    getInterventionsBySpeciality,
    getInterventionsWithPhoneNumber,
    getIntervenantsSummary
  };
}

// Hook spécialisé pour les interventions d'aujourd'hui avec détails
export function useTodayInterventionsWithDetails() {
  // Mémoriser la date pour éviter les re-calculs
  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Mémoriser les options
  const options = useMemo(() => ({
    date: today,
    autoRefresh: true
  }), [today]);

  return useInterventionsWithDetails(options);
}

// Hook spécialisé pour l'historique avec détails
export function useInterventionHistoryWithDetails() {
  const options = useMemo(() => ({
    status: 'done' as const,
    autoRefresh: false
  }), []);

  return useInterventionsWithDetails(options);
}

// Hook spécialisé pour les interventions d'un patient avec détails
export function usePatientInterventionsWithDetails(patientId: string) {
  const options = useMemo(() => ({
    patientId,
    autoRefresh: false
  }), [patientId]);

  return useInterventionsWithDetails(options);
}

// Hook spécialisé pour les interventions d'un intervenant avec détails
export function useIntervenantInterventionsWithDetails(intervenantId: string) {
  const options = useMemo(() => ({
    intervenantId,
    autoRefresh: true
  }), [intervenantId]);

  return useInterventionsWithDetails(options);
}

// Hook spécialisé pour les interventions d'aujourd'hui d'un intervenant
export function useTodayIntervenantInterventionsWithDetails(intervenantId: string) {
  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  const options = useMemo(() => ({
    intervenantId,
    date: today,
    autoRefresh: true
  }), [intervenantId, today]);

  return useInterventionsWithDetails(options);
}