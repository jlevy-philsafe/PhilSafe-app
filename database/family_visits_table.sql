-- Création de la table family_visits pour gérer les venues familiales
-- Cette table stocke les visites des proches/famille pour chaque patient

CREATE TABLE public.family_visits (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  patient_id uuid NOT NULL,
  created_by_id uuid NOT NULL,
  visitor_name text,
  visit_date date NOT NULL,
  start_time time NOT NULL,
  end_time time,
  visit_type text NOT NULL CHECK (visit_type = ANY (ARRAY['visite'::text, 'repas'::text, 'appel'::text, 'aide'::text, 'autre'::text])),
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT family_visits_pkey PRIMARY KEY (id),
  CONSTRAINT family_visits_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id) ON DELETE CASCADE,
  CONSTRAINT family_visits_created_by_id_fkey FOREIGN KEY (created_by_id) REFERENCES public.users(id) ON DELETE CASCADE
);

-- Désactiver le RLS pour cette table (comme demandé)
ALTER TABLE public.family_visits DISABLE ROW LEVEL SECURITY;

-- Créer des index pour optimiser les performances
CREATE INDEX idx_family_visits_patient_id ON public.family_visits(patient_id);
CREATE INDEX idx_family_visits_created_by_id ON public.family_visits(created_by_id);
CREATE INDEX idx_family_visits_visit_date ON public.family_visits(visit_date);

-- Commentaires pour documenter la structure
COMMENT ON TABLE public.family_visits IS 'Table pour enregistrer les venues familiales chez les patients';
COMMENT ON COLUMN public.family_visits.patient_id IS 'ID du patient visité';
COMMENT ON COLUMN public.family_visits.created_by_id IS 'ID de l''aidant qui a créé l''entrée';
COMMENT ON COLUMN public.family_visits.visitor_name IS 'Nom du visiteur (optionnel)';
COMMENT ON COLUMN public.family_visits.visit_date IS 'Date de la visite';
COMMENT ON COLUMN public.family_visits.start_time IS 'Heure de début de la visite';
COMMENT ON COLUMN public.family_visits.end_time IS 'Heure de fin de la visite (optionnelle)';
COMMENT ON COLUMN public.family_visits.visit_type IS 'Type de venue (visite, repas, appel, aide, autre)';
COMMENT ON COLUMN public.family_visits.notes IS 'Notes ou commentaires sur la visite (optionnel)';