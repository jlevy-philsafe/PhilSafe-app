import { useState, useEffect, useCallback, useMemo } from 'react';
import { intervenantService } from '@/services/intervenantService';
import { Intervenant, IntervenantWithAccount } from '@/services/supabaseService';

interface UseIntervenantsOptions {
  includeInactive?: boolean;
  speciality?: string;
  withAccounts?: boolean;
}

export function useIntervenants(options: UseIntervenantsOptions = {}) {
  const [intervenants, setIntervenants] = useState<Intervenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mémoriser les options pour éviter les re-renders
  const memoizedOptions = useMemo(() => options, [
    options.includeInactive,
    options.speciality,
    options.withAccounts
  ]);

  const fetchIntervenants = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let data: Intervenant[];

      if (memoizedOptions.speciality) {
        data = await intervenantService.getIntervenantsBySpeciality(memoizedOptions.speciality);
      } else if (memoizedOptions.includeInactive) {
        data = await intervenantService.getAllIntervenants();
      } else {
        data = await intervenantService.getIntervenantsActifs();
      }

      setIntervenants(data);
    } catch (err) {
      console.error('Erreur lors du chargement des intervenants:', err);
      setError('Impossible de charger les intervenants');
    } finally {
      setLoading(false);
    }
  }, [memoizedOptions]);

  useEffect(() => {
    fetchIntervenants();
  }, [fetchIntervenants]);

  const createIntervenant = async (data: {
    full_name: string;
    phone_number?: string;
    email?: string;
    speciality?: string;
  }) => {
    try {
      setError(null);
      const newIntervenant = await intervenantService.createIntervenant(data);

      // Ajouter le nouvel intervenant à la liste locale
      setIntervenants(prev => [...prev, newIntervenant]);

      return newIntervenant;
    } catch (err) {
      console.error('Erreur lors de la création de l\'intervenant:', err);
      setError('Impossible de créer l\'intervenant');
      throw err;
    }
  };

  const updateIntervenant = async (id: string, updates: {
    full_name?: string;
    phone_number?: string;
    email?: string;
    speciality?: string;
    is_active?: boolean;
  }) => {
    try {
      setError(null);
      const updatedIntervenant = await intervenantService.updateIntervenant(id, updates);

      // Mettre à jour la liste locale
      setIntervenants(prev =>
        prev.map(intervenant =>
          intervenant.id === id ? updatedIntervenant : intervenant
        )
      );

      return updatedIntervenant;
    } catch (err) {
      console.error('Erreur lors de la mise à jour de l\'intervenant:', err);
      setError('Impossible de mettre à jour l\'intervenant');
      throw err;
    }
  };

  const deleteIntervenant = async (id: string) => {
    try {
      setError(null);
      await intervenantService.deleteIntervenant(id);

      // Retirer de la liste locale
      setIntervenants(prev => prev.filter(intervenant => intervenant.id !== id));

      return true;
    } catch (err) {
      console.error('Erreur lors de la suppression de l\'intervenant:', err);
      setError('Impossible de supprimer l\'intervenant');
      throw err;
    }
  };

  const searchIntervenants = async (query: string) => {
    try {
      setLoading(true);
      setError(null);

      const results = await intervenantService.searchIntervenants(query);
      setIntervenants(results);

      return results;
    } catch (err) {
      console.error('Erreur lors de la recherche d\'intervenants:', err);
      setError('Erreur lors de la recherche');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Utilitaires pour filtrer les intervenants
  const getIntervenantsBySpeciality = (speciality: string) => {
    return intervenants.filter(intervenant =>
      intervenant.speciality === speciality
    );
  };

  const getActiveIntervenants = () => {
    return intervenants.filter(intervenant => intervenant.is_active);
  };

  const getInactiveIntervenants = () => {
    return intervenants.filter(intervenant => !intervenant.is_active);
  };

  return {
    intervenants,
    loading,
    error,
    refetch: fetchIntervenants,
    createIntervenant,
    updateIntervenant,
    deleteIntervenant,
    searchIntervenants,
    // Utilitaires
    getIntervenantsBySpeciality,
    getActiveIntervenants,
    getInactiveIntervenants
  };
}

// Hook spécialisé pour les intervenants avec comptes utilisateur
export function useIntervenantsWithAccounts() {
  const [intervenants, setIntervenants] = useState<IntervenantWithAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIntervenantsWithAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await intervenantService.getIntervenantsWithAccounts();
      setIntervenants(data);
    } catch (err) {
      console.error('Erreur lors du chargement des intervenants avec comptes:', err);
      setError('Impossible de charger les intervenants');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIntervenantsWithAccounts();
  }, [fetchIntervenantsWithAccounts]);

  const linkToUser = async (intervenantId: string, userId: string) => {
    try {
      setError(null);
      await intervenantService.linkIntervenantToUser(intervenantId, userId);

      // Recharger les données pour avoir les dernières infos
      await fetchIntervenantsWithAccounts();

      return true;
    } catch (err) {
      console.error('Erreur lors de la liaison avec l\'utilisateur:', err);
      setError('Impossible de lier l\'intervenant au compte utilisateur');
      throw err;
    }
  };

  const unlinkFromUser = async (intervenantId: string) => {
    try {
      setError(null);
      await intervenantService.unlinkIntervenantFromUser(intervenantId);

      // Recharger les données
      await fetchIntervenantsWithAccounts();

      return true;
    } catch (err) {
      console.error('Erreur lors de la déliaison:', err);
      setError('Impossible de délier l\'intervenant du compte');
      throw err;
    }
  };

  // Utilitaires
  const getIntervenantsWithAccount = () => {
    return intervenants.filter(intervenant => intervenant.has_user_account);
  };

  const getIntervenantsWithoutAccount = () => {
    return intervenants.filter(intervenant => !intervenant.has_user_account);
  };

  return {
    intervenants,
    loading,
    error,
    refetch: fetchIntervenantsWithAccounts,
    linkToUser,
    unlinkFromUser,
    // Utilitaires
    getIntervenantsWithAccount,
    getIntervenantsWithoutAccount
  };
}

// Hook pour récupérer les spécialités disponibles
export function useSpecialities() {
  const [specialities, setSpecialities] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSpecialities = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await intervenantService.getSpecialities();
      setSpecialities(data);
    } catch (err) {
      console.error('Erreur lors du chargement des spécialités:', err);
      setError('Impossible de charger les spécialités');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSpecialities();
  }, [fetchSpecialities]);

  return {
    specialities,
    loading,
    error,
    refetch: fetchSpecialities
  };
}

// Hook pour les statistiques d'un intervenant
export function useIntervenantStats(intervenantId: string) {
  const [stats, setStats] = useState<{
    total_interventions: number;
    planned: number;
    done: number;
    missed: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    if (!intervenantId) return;

    try {
      setLoading(true);
      setError(null);

      const data = await intervenantService.getIntervenantStats(intervenantId);
      setStats(data);
    } catch (err) {
      console.error('Erreur lors du chargement des statistiques:', err);
      setError('Impossible de charger les statistiques');
    } finally {
      setLoading(false);
    }
  }, [intervenantId]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    refetch: fetchStats
  };
}