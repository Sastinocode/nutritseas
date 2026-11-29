-- Migración 0007: tablas menus y menu_items; extensión de alimentos_propios
-- Reglas RLS: usar perfil_rol_actual() y perfil_estado_actual(), nunca subconsultas a perfiles.
-- fn_set_updated_at() ya existe desde 0003.

-- ─────────────────────────────────────────────────────────────
-- 1. Extensión de alimentos_propios (columnas opcionales)
-- ─────────────────────────────────────────────────────────────
ALTER TABLE alimentos_propios
  ADD COLUMN IF NOT EXISTS fib     numeric(6,2)  CHECK (fib  >= 0),
  ADD COLUMN IF NOT EXISTS azuc    numeric(6,2)  CHECK (azuc >= 0),
  ADD COLUMN IF NOT EXISTS sat     numeric(6,2)  CHECK (sat  >= 0),
  ADD COLUMN IF NOT EXISTS na      numeric(7,1)  CHECK (na   >= 0),
  ADD COLUMN IF NOT EXISTS grupo   text,
  ADD COLUMN IF NOT EXISTS emoji   text,
  ADD COLUMN IF NOT EXISTS porcion numeric(6,1)  CHECK (porcion > 0);

-- ─────────────────────────────────────────────────────────────
-- 2. Tabla menus
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS menus (
  id               uuid        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  alumno_id        uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre           text        NOT NULL,
  activo           boolean     NOT NULL DEFAULT false,
  compartido       text        NOT NULL DEFAULT 'borrador'
    CHECK (compartido IN ('borrador','pendiente','aprobado','rechazado')),
  comidas_visibles text[]      NOT NULL DEFAULT ARRAY['desayuno','media_manana','comida','merienda','cena'],
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS menus_alumno_id_idx  ON menus (alumno_id);
CREATE INDEX IF NOT EXISTS menus_compartido_idx ON menus (compartido);

ALTER TABLE menus ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER trg_menus_updated_at
  BEFORE UPDATE ON menus
  FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

-- ─────────────────────────────────────────────────────────────
-- 3. Trigger: protege transiciones de compartido
--    Alumno: borrador→pendiente (enviar) o rechazado→borrador (retirar)
--    Profe: cualquier transición
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION fn_menus_protect_compartido()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF OLD.compartido IS DISTINCT FROM NEW.compartido THEN
    IF perfil_rol_actual() != 'profe' THEN
      IF NOT (
        (OLD.compartido = 'borrador'  AND NEW.compartido = 'pendiente') OR
        (OLD.compartido = 'rechazado' AND NEW.compartido = 'borrador')
      ) THEN
        RAISE EXCEPTION 'Transición no permitida: % → %', OLD.compartido, NEW.compartido;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_menus_protect_compartido
  BEFORE UPDATE ON menus
  FOR EACH ROW EXECUTE FUNCTION fn_menus_protect_compartido();

-- ─────────────────────────────────────────────────────────────
-- 4. RLS menus
-- ─────────────────────────────────────────────────────────────

-- Alumno ve lo suyo + los aprobados; profe ve todo
CREATE POLICY "menus_select" ON menus
  FOR SELECT TO authenticated
  USING (
    alumno_id = auth.uid()
    OR compartido = 'aprobado'
    OR perfil_rol_actual() = 'profe'
  );

-- Solo el dueño activo puede insertar sus menús
CREATE POLICY "menus_insert" ON menus
  FOR INSERT TO authenticated
  WITH CHECK (
    alumno_id = auth.uid()
    AND perfil_estado_actual() = 'activo'
  );

-- Alumno edita lo suyo si está activo; profe edita cualquiera
CREATE POLICY "menus_update" ON menus
  FOR UPDATE TO authenticated
  USING (
    (alumno_id = auth.uid() AND perfil_estado_actual() = 'activo')
    OR perfil_rol_actual() = 'profe'
  )
  WITH CHECK (
    alumno_id = auth.uid()
    OR perfil_rol_actual() = 'profe'
  );

-- Solo el dueño, si está activo y el menú no está aprobado
CREATE POLICY "menus_delete" ON menus
  FOR DELETE TO authenticated
  USING (
    alumno_id = auth.uid()
    AND perfil_estado_actual() = 'activo'
    AND compartido != 'aprobado'
  );

-- ─────────────────────────────────────────────────────────────
-- 5. Tabla menu_items
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS menu_items (
  id      uuid      NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  menu_id uuid      NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
  dia     smallint  NOT NULL CHECK (dia BETWEEN 0 AND 6),
  comida  text      NOT NULL
    CHECK (comida IN ('desayuno','media_manana','comida','merienda','cena')),
  tipo    text      NOT NULL
    CHECK (tipo IN ('base','propio','suplemento')),
  ref_id  text      NOT NULL,
  gramos  numeric(7,1) NOT NULL CHECK (gramos > 0),
  orden   smallint  NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS menu_items_menu_id_idx ON menu_items (menu_id);

ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

-- ─────────────────────────────────────────────────────────────
-- 6. RLS menu_items (hereda visibilidad del menú padre)
-- ─────────────────────────────────────────────────────────────

CREATE POLICY "menu_items_select" ON menu_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM menus m WHERE m.id = menu_id
        AND (
          m.alumno_id = auth.uid()
          OR m.compartido = 'aprobado'
          OR perfil_rol_actual() = 'profe'
        )
    )
  );

CREATE POLICY "menu_items_insert" ON menu_items
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM menus m WHERE m.id = menu_id
        AND m.alumno_id = auth.uid()
        AND perfil_estado_actual() = 'activo'
    )
  );

CREATE POLICY "menu_items_update" ON menu_items
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM menus m WHERE m.id = menu_id
        AND (
          (m.alumno_id = auth.uid() AND perfil_estado_actual() = 'activo')
          OR perfil_rol_actual() = 'profe'
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM menus m WHERE m.id = menu_id
        AND (
          m.alumno_id = auth.uid()
          OR perfil_rol_actual() = 'profe'
        )
    )
  );

CREATE POLICY "menu_items_delete" ON menu_items
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM menus m WHERE m.id = menu_id
        AND m.alumno_id = auth.uid()
        AND perfil_estado_actual() = 'activo'
        AND m.compartido != 'aprobado'
    )
  );
