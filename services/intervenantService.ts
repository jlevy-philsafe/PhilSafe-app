import { supabase } from '@/utils/supabase';
import {
  Intervenant,
  CreateIntervenantDto,
  UpdateIntervenantDto,
  IntervenantWithAccount
} from './supabaseService';

class IntervenantService {
  // === CRUD DE BASE ===

  async getAllIntervenants(): Promise<Intervenant[]> {
    try {
      const { data, error } = await supabase
        .from('intervenants')
        .select('*')
        .order('full_name', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('❌ Erreur dans getAllIntervenants:', error);
      throw error;
    }
  }

  async getIntervenantById(id: string): Promise<Intervenant | null> {
    try {
      const { data, error } = await supabase
        .from('intervenants')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null; // Not found
        throw error;
      }

      return data;
    } catch (error) {
      console.error('❌ Erreur dans getIntervenantById:', error);
      throw error;
    }
  }

  async createIntervenant(data: CreateIntervenantDto): Promise<Intervenant> {
    try {
      const { data: result, error } = await supabase
        .from('intervenants')
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return result;
    } catch (error) {
      console.error('❌ Erreur dans createIntervenant:', error);
      throw error;
    }
  }

  async updateIntervenant(id: string, data: UpdateIntervenantDto): Promise<Intervenant> {
    try {
      const { data: result, error } = await supabase
        .from('intervenants')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return result;
    } catch (error) {
      console.error('❌ Erreur dans updateIntervenant:', error);
      throw error;
    }
  }

  async deleteIntervenant(id: string): Promise<boolean> {
    try {
      // Vérifier s'il y a des interventions liées
      const { data: interventions, error: checkError } = await supabase
        .from('interventions')
        .select('id')
        .eq('intervenant_id', id)
        .limit(1);

      if (checkError) throw checkError;

      if (interventions && interventions.length > 0) {
        throw new Error('Impossible de supprimer : des interventions sont liées à cet intervenant');
      }

      // Supprimer l'intervenant
      const { error } = await supabase
        .from('intervenants')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('❌ Erreur dans deleteIntervenant:', error);
      throw error;
    }
  }

  // === MÉTHODES SPÉCIFIQUES MÉTIER ===

  async getIntervenantsActifs(): Promise<Intervenant[]> {
    try {
      const { data, error } = await supabase
        .from('intervenants')
        .select('*')
        .eq('is_active', true)
        .order('full_name', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('❌ Erreur dans getIntervenantsActifs:', error);
      throw error;
    }
  }

  async getIntervenantsBySpeciality(speciality: string): Promise<Intervenant[]> {
    try {
      const { data, error } = await supabase
        .from('intervenants')
        .select('*')
        .eq('speciality', speciality)
        .eq('is_active', true)
        .order('full_name', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('❌ Erreur dans getIntervenantsBySpeciality:', error);
      throw error;
    }
  }

  async searchIntervenants(query: string): Promise<Intervenant[]> {
    try {
      if (!query.trim()) {
        return await this.getIntervenantsActifs();
      }

      const { data, error } = await supabase
        .from('intervenants')
        .select('*')
        .or(`full_name.ilike.%${query}%,speciality.ilike.%${query}%,phone_number.ilike.%${query}%`)
        .eq('is_active', true)
        .order('full_name', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('❌ Erreur dans searchIntervenants:', error);
      throw error;
    }
  }

  // === GESTION DES COMPTES UTILISATEUR ===

  async getIntervenantsWithAccounts(): Promise<IntervenantWithAccount[]> {
    try {
      const { data, error } = await supabase
        .from('intervenants')
        .select(`
          *,
          users!user_id (
            id,
            full_name,
            email,
            role
          )
        `)
        .order('full_name', { ascending: true });

      if (error) throw error;

      // Transformer les données pour inclure has_user_account
      const result: IntervenantWithAccount[] = (data || []).map(intervenant => ({
        ...intervenant,
        has_user_account: intervenant.user_id !== null,
        user: intervenant.users || undefined
      }));

      return result;
    } catch (error) {
      console.error('❌ Erreur dans getIntervenantsWithAccounts:', error);
      throw error;
    }
  }

  async linkIntervenantToUser(intervenantId: string, userId: string): Promise<Intervenant> {
    try {
      // Vérifier que l'utilisateur existe et n'est pas déjà lié
      const { data: user, error: userError } = await supabase
        .from('users')
        .select('id, role')
        .eq('id', userId)
        .single();

      if (userError) throw userError;

      // Vérifier qu'aucun autre intervenant n'est déjà lié à cet utilisateur
      const { data: existingLink, error: linkError } = await supabase
        .from('intervenants')
        .select('id')
        .eq('user_id', userId)
        .neq('id', intervenantId);

      if (linkError) throw linkError;

      if (existingLink && existingLink.length > 0) {
        throw new Error('Cet utilisateur est déjà lié à un autre intervenant');
      }

      // Lier l'intervenant à l'utilisateur
      const { data: result, error } = await supabase
        .from('intervenants')
        .update({ user_id: userId })
        .eq('id', intervenantId)
        .select()
        .single();

      if (error) throw error;
      return result;
    } catch (error) {
      console.error('❌ Erreur dans linkIntervenantToUser:', error);
      throw error;
    }
  }

  async unlinkIntervenantFromUser(intervenantId: string): Promise<Intervenant> {
    try {
      const { data: result, error } = await supabase
        .from('intervenants')
        .update({ user_id: null })
        .eq('id', intervenantId)
        .select()
        .single();

      if (error) throw error;
      return result;
    } catch (error) {
      console.error('❌ Erreur dans unlinkIntervenantFromUser:', error);
      throw error;
    }
  }

  // === MÉTHODES UTILITAIRES ===

  async getSpecialities(): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from('intervenants')
        .select('speciality')
        .not('speciality', 'is', null)
        .eq('is_active', true);

      if (error) throw error;

      // Extraire les spécialités uniques
      const specialities = [...new Set(
        (data || [])
          .map(item => item.speciality)
          .filter(Boolean)
      )];

      return specialities.sort();
    } catch (error) {
      console.error('❌ Erreur dans getSpecialities:', error);
      throw error;
    }
  }

  async getIntervenantStats(intervenantId: string) {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      // Compter les interventions du mois
      const { data: interventions, error } = await supabase
        .from('interventions')
        .select('status')
        .eq('intervenant_id', intervenantId)
        .gte('scheduled_start', startOfMonth.toISOString())
        .lte('scheduled_start', endOfMonth.toISOString());

      if (error) throw error;

      const stats = {
        total_interventions: interventions?.length || 0,
        planned: interventions?.filter(i => i.status === 'planned').length || 0,
        done: interventions?.filter(i => i.status === 'done').length || 0,
        missed: interventions?.filter(i => i.status === 'missed').length || 0
      };

      return stats;
    } catch (error) {
      console.error('❌ Erreur dans getIntervenantStats:', error);
      throw error;
    }
  }
}

export const intervenantService = new IntervenantService();