export interface Caregiver {
  id: string;
  name: string;
  role: string;
  phone?: string;
  photo?: string;
}

export interface Visit {
  id: string;
  caregiverId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  careType: string[];
  notes?: string;
  patientName: string;
  address?: string;
}

export interface Event {
  id: string;
  visitId: string;
  type: 'check-in' | 'check-out' | 'care-completed' | 'medication' | 'emergency';
  message: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
}

export interface FamilyVisit {
  id: string;
  name?: string;
  date: string;
  startTime: string;
  endTime?: string;
  type: 'visite' | 'repas' | 'appel' | 'aide' | 'autre';
  notes?: string;
}

// Types pour les venues familiales Supabase
export interface FamilyVisitSupabase {
  id: string;
  patient_id: string;
  created_by_id: string;
  visitor_name?: string;
  visit_date: string; // Format: YYYY-MM-DD
  start_time: string; // Format: HH:MM:SS
  end_time?: string; // Format: HH:MM:SS
  visit_type: 'visite' | 'repas' | 'appel' | 'aide' | 'autre';
  notes?: string;
  created_at: string;
}

// Type pour créer une nouvelle venue familiale
export interface CreateFamilyVisitData {
  patient_id: string;
  visitor_name?: string;
  visit_date: string; // Format: YYYY-MM-DD
  start_time: string; // Format: HH:MM:SS
  end_time?: string; // Format: HH:MM:SS
  visit_type: 'visite' | 'repas' | 'appel' | 'aide' | 'autre';
  notes?: string;
}

// Type pour mettre à jour une venue familiale
export interface UpdateFamilyVisitData {
  visitor_name?: string;
  visit_date?: string;
  start_time?: string;
  end_time?: string;
  visit_type?: 'visite' | 'repas' | 'appel' | 'aide' | 'autre';
  notes?: string;
}

// Import and re-export types from services
export type {
  Patient,
  Intervenant,
  CreateIntervenantDto,
  UpdateIntervenantDto,
  IntervenantWithAccount,
  Intervention,
  InterventionWithDetails,
  InterventionLog,
  AidantPatientLink,
  Notification
} from '../services/supabaseService';