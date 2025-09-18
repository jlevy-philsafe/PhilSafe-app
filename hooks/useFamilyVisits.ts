import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabaseService } from '@/services/supabaseService';
import { FamilyVisitSupabase, CreateFamilyVisitData, UpdateFamilyVisitData } from '@/types';
import { useSessionUser } from '@/context/UserContext';

interface UseFamilyVisitsOptions {
  patientId?: string;
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  autoRefresh?: boolean;
}

export function useFamilyVisits(options: UseFamilyVisitsOptions = {}) {
  const [familyVisits, setFamilyVisits] = useState<FamilyVisitSupabase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { profile } = useSessionUser();

  // Mémoriser les options pour éviter les re-renders
  const memoizedOptions = useMemo(() => options, [
    options?.patientId,
    options?.date,
    options?.dateFrom,
    options?.dateTo,
    options?.autoRefresh
  ]);

  const fetchFamilyVisits = useCallback(async () => {
    if (!profile?.id || profile.role !== 'aidant') return;

    try {
      setLoading(true);
      setError(null);

      const queryOptions = {
        aidantId: profile.id,
        ...memoizedOptions
      };

      const data = await supabaseService.getFamilyVisits(queryOptions);
      setFamilyVisits(data);
    } catch (err) {
      console.error('Erreur lors du chargement des venues familiales:', err);
      setError('Impossible de charger les venues familiales');
    } finally {
      setLoading(false);
    }
  }, [profile?.id, profile?.role, memoizedOptions]);

  // Charger les données au montage et quand les options changent
  useEffect(() => {
    fetchFamilyVisits();
  }, [fetchFamilyVisits]);

  const createFamilyVisit = async (data: CreateFamilyVisitData) => {
    if (!profile?.id) {
      throw new Error('Utilisateur non connecté');
    }

    try {
      const newFamilyVisit = await supabaseService.createFamilyVisit(data, profile.id);
      
      // Mettre à jour l'état local
      setFamilyVisits(prev => [newFamilyVisit, ...prev]);
      
      return newFamilyVisit;
    } catch (err) {
      console.error('Erreur lors de la création de la venue familiale:', err);
      setError('Impossible de créer la venue familiale');
      throw err;
    }
  };

  const updateFamilyVisit = async (id: string, data: UpdateFamilyVisitData) => {
    try {
      const updatedFamilyVisit = await supabaseService.updateFamilyVisit(id, data);
      
      // Mettre à jour l'état local
      setFamilyVisits(prev =>
        prev.map(visit =>
          visit.id === id ? updatedFamilyVisit : visit
        )
      );
      
      return updatedFamilyVisit;
    } catch (err) {
      console.error('Erreur lors de la mise à jour de la venue familiale:', err);
      setError('Impossible de mettre à jour la venue familiale');
      throw err;
    }
  };

  const deleteFamilyVisit = async (id: string) => {
    try {
      await supabaseService.deleteFamilyVisit(id);
      
      // Mettre à jour l'état local
      setFamilyVisits(prev => prev.filter(visit => visit.id !== id));
    } catch (err) {
      console.error('Erreur lors de la suppression de la venue familiale:', err);
      setError('Impossible de supprimer la venue familiale');
      throw err;
    }
  };

  // Utilitaires pour filtrer les venues familiales
  const getTodayFamilyVisits = () => {
    const today = new Date().toISOString().split('T')[0];
    return familyVisits.filter(visit => visit.visit_date === today);
  };

  const getFamilyVisitsByDate = (date: string) => {
    return familyVisits.filter(visit => visit.visit_date === date);
  };

  const getFamilyVisitsByType = (type: FamilyVisitSupabase['visit_type']) => {
    return familyVisits.filter(visit => visit.visit_type === type);
  };

  const getFamilyVisitsByPatient = (patientId: string) => {
    return familyVisits.filter(visit => visit.patient_id === patientId);
  };

  const getUpcomingFamilyVisits = () => {
    const today = new Date().toISOString().split('T')[0];
    return familyVisits.filter(visit => visit.visit_date >= today);
  };

  const getPastFamilyVisits = () => {
    const today = new Date().toISOString().split('T')[0];
    return familyVisits.filter(visit => visit.visit_date < today);
  };

  // Convertir les venues familiales Supabase vers le format de l'ancien context
  const convertToLegacyFormat = (visit: FamilyVisitSupabase) => {
    return {
      id: visit.id,
      name: visit.visitor_name,
      date: visit.visit_date,
      startTime: visit.start_time.substring(0, 5), // HH:MM:SS -> HH:MM
      endTime: visit.end_time ? visit.end_time.substring(0, 5) : undefined,
      type: visit.visit_type,
      notes: visit.notes
    };
  };

  const legacyFamilyVisits = familyVisits.map(convertToLegacyFormat);

  return {
    familyVisits,
    legacyFamilyVisits, // Pour compatibilité avec l'ancien système
    loading,
    error,
    refetch: fetchFamilyVisits,
    createFamilyVisit,
    updateFamilyVisit,
    deleteFamilyVisit,
    // Utilitaires
    getTodayFamilyVisits,
    getFamilyVisitsByDate,
    getFamilyVisitsByType,
    getFamilyVisitsByPatient,
    getUpcomingFamilyVisits,
    getPastFamilyVisits
  };
}

// Hook spécialisé pour les venues familiales d'aujourd'hui
export function useTodayFamilyVisits() {
  const today = useMemo(() => new Date().toISOString().split('T')[0], []);
  
  const options = useMemo(() => ({
    date: today,
    autoRefresh: true
  }), [today]);

  return useFamilyVisits(options);
}

// Hook spécialisé pour les venues familiales d'un patient
export function usePatientFamilyVisits(patientId: string) {
  const options = useMemo(() => ({
    patientId,
    autoRefresh: false
  }), [patientId]);

  return useFamilyVisits(options);
}

// Hook spécialisé pour les venues familiales d'une période
export function useFamilyVisitsRange(dateFrom: string, dateTo: string) {
  const options = useMemo(() => ({
    dateFrom,
    dateTo,
    autoRefresh: false
  }), [dateFrom, dateTo]);

  return useFamilyVisits(options);
}