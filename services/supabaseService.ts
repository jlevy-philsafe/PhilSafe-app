import { supabase } from '@/utils/supabase';
import { FamilyVisitSupabase, CreateFamilyVisitData, UpdateFamilyVisitData } from '@/types';

// Types pour les tables de la base de données
export interface Patient {
  id: string;
  full_name: string;
  address: string;
  birth_date: string;
  medical_notes?: string;
  created_at: string;
}

export interface Intervenant {
  id: string;
  full_name: string;
  phone_number?: string;
  email?: string;
  speciality?: string;
  user_id?: string;
  is_active: boolean;
  created_at: string;
}

export interface CreateIntervenantDto {
  full_name: string;
  phone_number?: string;
  email?: string;
  speciality?: string;
}

export interface UpdateIntervenantDto {
  full_name?: string;
  phone_number?: string;
  email?: string;
  speciality?: string;
  is_active?: boolean;
}

export interface IntervenantWithAccount extends Intervenant {
  has_user_account: boolean;
  user?: {
    id: string;
    full_name: string;
    email: string;
    role: string;
  };
}

export interface Intervention {
  id: string;
  patient_id: string;
  intervenant_id: string;
  created_by_id: string;
  scheduled_start: string;
  scheduled_end: string;
  status: 'planned' | 'done' | 'missed';
  notes: string[];
  created_at: string;
  // Données jointes
  patient?: Patient;
  intervenant?: Intervenant;
}

export interface InterventionWithDetails {
  id: string;
  patient_id: string;
  scheduled_start: string;
  scheduled_end: string;
  status: 'planned' | 'done' | 'missed';
  notes: string[];
  patient_name: string;
  patient_address?: string;
  patient_phone?: string;
  intervenant_id: string;
  intervenant_name: string;
  intervenant_phone?: string;
  intervenant_speciality?: string;
  intervenant_has_account: boolean;
}

export interface InterventionLog {
  id: string;
  intervention_id: string;
  check_in?: string;
  check_out?: string;
  remarks?: string;
  created_at: string;
}

export interface AidantPatientLink {
  id: string;
  aidant_id: string;
  patient_id: string;
  created_at: string;
}

export interface Notification {
  id: string;
  aidant_id: string;
  intervention_id: string;
  type: 'check_in' | 'check_out' | 'missed';
  sent_at: string;
}

class SupabaseService {
  // === PATIENTS ===
  async getPatients() {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .order('full_name', { ascending: true });
    
    if (error) throw error;
    return data;
  }

  async getPatient(id: string) {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  }

  async createPatient(patient: Omit<Patient, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('patients')
      .insert(patient)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async updatePatient(id: string, updates: Partial<Patient>) {
    const { data, error } = await supabase
      .from('patients')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deletePatient(id: string) {
    const { error } = await supabase
      .from('patients')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  }

  // === INTERVENANTS ===
  async getIntervenants() {
    const { data, error } = await supabase
      .from('intervenants')
      .select('*')
      .eq('is_active', true)
      .order('full_name', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  async getIntervenant(id: string) {
    const { data, error } = await supabase
      .from('intervenants')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async createIntervenant(intervenant: Omit<Intervenant, 'id' | 'created_at'>) {
    const { data, error } = await supabase
      .from('intervenants')
      .insert(intervenant)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateIntervenant(id: string, updates: Partial<Intervenant>) {
    const { data, error } = await supabase
      .from('intervenants')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteIntervenant(id: string) {
    const { error } = await supabase
      .from('intervenants')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }

  // === INTERVENTIONS === (REDIRIGER VERS VERSION SANS USERS)
  async getInterventions(options?: {
    aidantId?: string;
    intervenantId?: string;
    patientId?: string;
    date?: string;
    status?: string;
  }) {
    try {
      // Si c'est un aidant, d'abord récupérer ses patients
      let patientIds: string[] = [];
      if (options?.aidantId) {
        console.log('🔍 DEBUG - Recherche patients pour aidant:', options.aidantId);
        
        const { data: links, error: linksError } = await supabase
          .from('aidant_patient_links')
          .select('patient_id')
          .eq('aidant_id', options.aidantId);
        
        if (linksError) throw linksError;
        patientIds = links?.map(link => link.patient_id) || [];
        
        if (patientIds.length === 0) {
          console.log('⚠️ DEBUG - Aucun patient lié pour cet aidant');
          return [];
        }
      }

      // Requête simple sur interventions
      let query = supabase
        .from('interventions')
        .select(`
          id,
          patient_id,
          intervenant_id,
          created_by_id,
          scheduled_start,
          scheduled_end,
          status,
          notes,
          created_at,
          patients!patient_id (
            id,
            full_name,
            address,
            birth_date,
            medical_notes
          ),
          intervenants!intervenant_id (
            id,
            full_name,
            phone_number,
            speciality
          )
        `);

      // Appliquer les filtres
      if (options?.aidantId && patientIds.length > 0) {
        query = query.in('patient_id', patientIds);
      }

      if (options?.intervenantId) {
        query = query.eq('intervenant_id', options.intervenantId);
      }

      if (options?.patientId) {
        query = query.eq('patient_id', options.patientId);
      }

      if (options?.date) {
        const startOfDay = `${options.date}T00:00:00.000Z`;
        const endOfDay = `${options.date}T23:59:59.999Z`;
        query = query
          .gte('scheduled_start', startOfDay)
          .lte('scheduled_start', endOfDay);
      }

      if (options?.status) {
        query = query.eq('status', options.status);
      }

      query = query.order('scheduled_start', { ascending: true });

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
      
    } catch (error) {
      console.error('❌ Erreur dans getInterventions:', error);
      throw error;
    }
  }

  // === INTERVENTIONS AVEC DÉTAILS ===
  async getInterventionsWithDetails(options?: {
    aidantId?: string;
    intervenantId?: string;
    patientId?: string;
    date?: string;
    status?: string;
  }): Promise<InterventionWithDetails[]> {
    try {
      // Si c'est un aidant, d'abord récupérer ses patients
      let patientIds: string[] = [];
      if (options?.aidantId) {
        const { data: links, error: linksError } = await supabase
          .from('aidant_patient_links')
          .select('patient_id')
          .eq('aidant_id', options.aidantId);

        if (linksError) throw linksError;
        patientIds = links?.map(link => link.patient_id) || [];

        if (patientIds.length === 0) {
          return [];
        }
      }

      // Requête avec jointures complètes
      let query = supabase
        .from('interventions')
        .select(`
          id,
          patient_id,
          scheduled_start,
          scheduled_end,
          status,
          notes,
          intervenant_id,
          patients!patient_id (
            full_name
          ),
          intervenants!intervenant_id (
            full_name,
            phone_number,
            speciality,
            user_id
          )
        `);

      // Appliquer les filtres
      if (options?.aidantId && patientIds.length > 0) {
        query = query.in('patient_id', patientIds);
      }

      if (options?.intervenantId) {
        query = query.eq('intervenant_id', options.intervenantId);
      }

      if (options?.patientId) {
        query = query.eq('patient_id', options.patientId);
      }

      if (options?.date) {
        const startOfDay = `${options.date}T00:00:00.000Z`;
        const endOfDay = `${options.date}T23:59:59.999Z`;
        query = query
          .gte('scheduled_start', startOfDay)
          .lte('scheduled_start', endOfDay);
      }

      if (options?.status) {
        query = query.eq('status', options.status);
      }

      query = query.order('scheduled_start', { ascending: true });

      const { data, error } = await query;
      if (error) throw error;

      // Transformer les données pour le type InterventionWithDetails
      const result: InterventionWithDetails[] = (data || []).map(item => ({
        id: item.id,
        patient_id: item.patient_id,
        scheduled_start: item.scheduled_start,
        scheduled_end: item.scheduled_end,
        status: item.status,
        notes: item.notes,
        patient_name: item.patients?.full_name || 'Patient inconnu',
        intervenant_id: item.intervenant_id,
        intervenant_name: item.intervenants?.full_name || 'Intervenant inconnu',
        intervenant_phone: item.intervenants?.phone_number,
        intervenant_speciality: item.intervenants?.speciality,
        intervenant_has_account: item.intervenants?.user_id !== null
      }));

      return result;
    } catch (error) {
      console.error('❌ Erreur dans getInterventionsWithDetails:', error);
      throw error;
    }
  }

  async getInterventionsForAidant(aidantId: string): Promise<InterventionWithDetails[]> {
    return this.getInterventionsWithDetails({ aidantId });
  }

  async getInterventionsForIntervenant(intervenantId: string): Promise<InterventionWithDetails[]> {
    return this.getInterventionsWithDetails({ intervenantId });
  }

  async getTodayInterventionsForIntervenant(intervenantId: string): Promise<InterventionWithDetails[]> {
    const today = new Date().toISOString().split('T')[0];
    return this.getInterventionsWithDetails({ intervenantId, date: today });
  }

  async createIntervention(intervention: Omit<Intervention, 'id' | 'created_at' | 'patient' | 'intervenant'>) {
    const { data, error } = await supabase
      .from('interventions')
      .insert(intervention)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async updateIntervention(id: string, updates: Partial<Intervention>) {
    const { data, error } = await supabase
      .from('interventions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deleteIntervention(id: string) {
    const { error } = await supabase
      .from('interventions')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  }

  // === NOTIFICATIONS ===
  async getNotifications(aidantId: string) {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select(`
          id,
          aidant_id,
          intervention_id,
          type,
          sent_at,
          interventions!inner (
            id,
            scheduled_start,
            scheduled_end,
            status,
            patients!inner (
              full_name
            )
          )
        `)
        .eq('aidant_id', aidantId)
        .order('sent_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('❌ Erreur dans getNotifications:', error);
      // Retourner un tableau vide au lieu de throw pour éviter de bloquer l'app
      return [];
    }
  }

  // === LIENS AIDANT-PATIENT ===
  async getAidantPatientLinks(aidantId: string) {
    const { data, error } = await supabase
      .from('aidant_patient_links')
      .select(`
        id,
        aidant_id,
        patient_id,
        created_at,
        patients!inner (
          id,
          full_name,
          address,
          medical_notes
        )
      `)
      .eq('aidant_id', aidantId);
    
    if (error) throw error;
    return data;
  }

  async createAidantPatientLink(aidantId: string, patientId: string) {
    const { data, error } = await supabase
      .from('aidant_patient_links')
      .insert({ aidant_id: aidantId, patient_id: patientId })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deleteAidantPatientLink(id: string) {
    const { error } = await supabase
      .from('aidant_patient_links')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  }

  // Subscription temps réel aux interventions
  subscribeToInterventions(callback: (payload: any) => void) {
    console.log('🔔 Souscription aux interventions en temps réel');
    
    const subscription = supabase
      .channel('interventions_changes')
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'interventions' 
        },
        (payload) => {
          console.log('🔄 Changement détecté dans interventions:', payload);
          callback(payload);
        }
      )
      .subscribe();

    return {
      unsubscribe: () => {
        console.log('🔇 Désabonnement des interventions');
        subscription.unsubscribe();
      }
    };
  }

  // Subscription temps réel aux notifications
  subscribeToNotifications(callback: (payload: any) => void) {
    console.log('🔔 Souscription aux notifications en temps réel');
    
    const subscription = supabase
      .channel('notifications_changes')
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'notifications' 
        },
        (payload) => {
          console.log('🔄 Changement détecté dans notifications:', payload);
          callback(payload);
        }
      )
      .subscribe();

    return {
      unsubscribe: () => {
        console.log('🔇 Désabonnement des notifications');
        subscription.unsubscribe();
      }
    };
  }

  // Récupérer une intervention spécifique avec tous ses détails
  async getInterventionWithDetailsById(interventionId: string): Promise<InterventionWithDetails | null> {
    try {
      const { data, error } = await supabase
        .from('interventions')
        .select(`
          id,
          patient_id,
          intervenant_id,
          scheduled_start,
          scheduled_end,
          status,
          notes,
          patients!interventions_patient_id_fkey (
            full_name,
            address
          ),
          intervenants!interventions_intervenant_id_fkey (
            id,
            full_name,
            phone_number,
            speciality,
            user_id
          )
        `)
        .eq('id', interventionId)
        .single();

      if (error) {
        console.error('Erreur lors de la récupération de l\'intervention:', error);
        throw error;
      }

      if (!data) {
        return null;
      }

      // Transformer en InterventionWithDetails
      const patient = Array.isArray(data.patients) ? data.patients[0] : data.patients;
      const intervenant = Array.isArray(data.intervenants) ? data.intervenants[0] : data.intervenants;

      const result: InterventionWithDetails = {
        id: data.id,
        patient_id: data.patient_id,
        scheduled_start: data.scheduled_start,
        scheduled_end: data.scheduled_end,
        status: data.status,
        notes: data.notes || [],
        patient_name: patient?.full_name || 'Nom inconnu',
        patient_address: patient?.address,
        patient_phone: undefined,
        intervenant_id: data.intervenant_id || intervenant?.id || '',
        intervenant_name: intervenant?.full_name || 'Intervenant inconnu',
        intervenant_phone: intervenant?.phone_number,
        intervenant_speciality: intervenant?.speciality,
        intervenant_has_account: !!intervenant?.user_id
      };

      return result;
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'intervention:', error);
      throw error;
    }
  }

  // ===========================================
  // FAMILLE VISITS (VENUES FAMILIALES)
  // ===========================================

  // Créer une nouvelle venue familiale
  async createFamilyVisit(data: CreateFamilyVisitData, createdById: string): Promise<FamilyVisitSupabase> {
    try {
      const { data: familyVisit, error } = await supabase
        .from('family_visits')
        .insert({
          ...data,
          created_by_id: createdById
        })
        .select()
        .single();

      if (error) {
        console.error('Erreur lors de la création de la venue familiale:', error);
        throw error;
      }

      return familyVisit;
    } catch (error) {
      console.error('Erreur lors de la création de la venue familiale:', error);
      throw error;
    }
  }

  // Récupérer les venues familiales pour un patient
  async getFamilyVisitsByPatientId(patientId: string): Promise<FamilyVisitSupabase[]> {
    try {
      const { data, error } = await supabase
        .from('family_visits')
        .select('*')
        .eq('patient_id', patientId)
        .order('visit_date', { ascending: false })
        .order('start_time', { ascending: false });

      if (error) {
        console.error('Erreur lors de la récupération des venues familiales:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Erreur lors de la récupération des venues familiales:', error);
      throw error;
    }
  }

  // Récupérer les venues familiales créées par un aidant
  async getFamilyVisitsByAidantId(aidantId: string): Promise<FamilyVisitSupabase[]> {
    try {
      const { data, error } = await supabase
        .from('family_visits')
        .select('*')
        .eq('created_by_id', aidantId)
        .order('visit_date', { ascending: false })
        .order('start_time', { ascending: false });

      if (error) {
        console.error('Erreur lors de la récupération des venues familiales:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Erreur lors de la récupération des venues familiales:', error);
      throw error;
    }
  }

  // Récupérer les venues familiales pour une date spécifique
  async getFamilyVisitsByDate(date: string): Promise<FamilyVisitSupabase[]> {
    try {
      const { data, error } = await supabase
        .from('family_visits')
        .select('*')
        .eq('visit_date', date)
        .order('start_time', { ascending: true });

      if (error) {
        console.error('Erreur lors de la récupération des venues familiales:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Erreur lors de la récupération des venues familiales:', error);
      throw error;
    }
  }

  // Récupérer toutes les venues familiales d'un aidant avec filtres optionnels
  async getFamilyVisits(options: {
    aidantId: string;
    patientId?: string;
    date?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<FamilyVisitSupabase[]> {
    try {
      let query = supabase
        .from('family_visits')
        .select('*')
        .eq('created_by_id', options.aidantId);

      if (options.patientId) {
        query = query.eq('patient_id', options.patientId);
      }

      if (options.date) {
        query = query.eq('visit_date', options.date);
      }

      if (options.dateFrom) {
        query = query.gte('visit_date', options.dateFrom);
      }

      if (options.dateTo) {
        query = query.lte('visit_date', options.dateTo);
      }

      const { data, error } = await query
        .order('visit_date', { ascending: false })
        .order('start_time', { ascending: false });

      if (error) {
        console.error('Erreur lors de la récupération des venues familiales:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Erreur lors de la récupération des venues familiales:', error);
      throw error;
    }
  }

  // Mettre à jour une venue familiale
  async updateFamilyVisit(id: string, data: UpdateFamilyVisitData): Promise<FamilyVisitSupabase> {
    try {
      const { data: familyVisit, error } = await supabase
        .from('family_visits')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Erreur lors de la mise à jour de la venue familiale:', error);
        throw error;
      }

      return familyVisit;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la venue familiale:', error);
      throw error;
    }
  }

  // Supprimer une venue familiale
  async deleteFamilyVisit(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('family_visits')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Erreur lors de la suppression de la venue familiale:', error);
        throw error;
      }
    } catch (error) {
      console.error('Erreur lors de la suppression de la venue familiale:', error);
      throw error;
    }
  }

  // Récupérer une venue familiale par ID
  async getFamilyVisitById(id: string): Promise<FamilyVisitSupabase | null> {
    try {
      const { data, error } = await supabase
        .from('family_visits')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Erreur lors de la récupération de la venue familiale:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Erreur lors de la récupération de la venue familiale:', error);
      throw error;
    }
  }
}

export const supabaseService = new SupabaseService();