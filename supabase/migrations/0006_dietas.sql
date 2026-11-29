-- Tabla de menús/dietas del alumno
-- Cada alumno puede tener varios menús guardados; solo uno puede estar activo a la vez.
-- El planificador semanal (/dieta) usa esta tabla como raíz.

CREATE TABLE IF NOT EXISTS dietas (
  id         uuid    NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  alumno_id  uuid    NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre     text    NOT NULL,
  activo     boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Índice para las consultas del alumno
CREATE INDEX IF NOT EXISTS dietas_alumno_id_idx ON dietas (alumno_id);

-- RLS
ALTER TABLE dietas ENABLE ROW LEVEL SECURITY;

-- Alumno solo ve, crea, edita y borra sus propias dietas
CREATE POLICY "alumno_select_dietas" ON dietas
  FOR SELECT TO authenticated
  USING (alumno_id = auth.uid());

CREATE POLICY "alumno_insert_dietas" ON dietas
  FOR INSERT TO authenticated
  WITH CHECK (alumno_id = auth.uid());

CREATE POLICY "alumno_update_dietas" ON dietas
  FOR UPDATE TO authenticated
  USING (alumno_id = auth.uid())
  WITH CHECK (alumno_id = auth.uid());

CREATE POLICY "alumno_delete_dietas" ON dietas
  FOR DELETE TO authenticated
  USING (alumno_id = auth.uid());
