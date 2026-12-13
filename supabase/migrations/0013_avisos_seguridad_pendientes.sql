-- 0013_avisos_seguridad_pendientes.sql (en Supabase: nutritseas_0013_avisos_seguridad)
-- AFECTA A NUTRITSEAS (objetos compartidos del proyecto Supabase ifdjhwprhqwowoepsgxk).
-- Aplicada desde EntrenaTSEAS el 13 dic 2026, con el sí de Sebas. Copia también en el repositorio de EntrenaTSEAS:
-- supabase/migrations/nutritseas_0013_avisos_seguridad.sql
--
-- Cierra los avisos del revisor de seguridad de Supabase que quedaban pendientes en el PENDIENTES.md de EntrenaTSEAS.
-- Ya estaban resueltos por la migración 0012_avisos_seguridad_funciones de NutriTSEAS (3 dic 2026):
--   · ruta de búsqueda fija en fn_set_updated_at, fn_platos_protect_estado y fn_menus_protect_compartido;
--   · sin permiso de ejecución (anon ni authenticated) en las 4 funciones que solo son disparadores.
-- Esta migración hace lo que faltaba. No toca la tabla perfiles (ni sus columnas, permisos ni reglas).

-- 1) Visitantes sin sesión (anon): ya no pueden ejecutar perfil_rol_actual ni perfil_estado_actual.
--    Los usuarios con sesión (authenticated) los siguen teniendo: las reglas RLS de todas las tablas los usan.
--    Se quita también de PUBLIC porque anon lo heredaba de ahí.
revoke execute on function public.perfil_rol_actual()    from public, anon;
revoke execute on function public.perfil_estado_actual() from public, anon;
grant  execute on function public.perfil_rol_actual(), public.perfil_estado_actual() to authenticated;

-- 2) ranking_clase pasa a modo invocador (security_invoker = true).
--    Para no abrir la tabla perfiles a los compañeros (tiene nacimiento y clase_id), la vista lee de una
--    función que solo devuelve las 5 columnas del ranking. La función vive en el esquema «privado», que no
--    está publicado en la API, así que no se puede llamar desde fuera como /rest/v1/rpc.
create schema if not exists privado;
revoke all on schema privado from public;
grant usage on schema privado to authenticated;

create function privado.ranking_clase_filas()
returns table (id uuid, nombre text, xp integer, nivel integer, racha integer)
language sql stable security definer
set search_path = public, pg_temp
as $$
  select id, nombre, xp, nivel, racha
  from public.perfiles
  where estado = 'activo' and rol = 'alumno'
$$;

revoke all on function privado.ranking_clase_filas() from public, anon;
grant execute on function privado.ranking_clase_filas() to authenticated;

-- Mismas columnas y mismos permisos que antes (solo SELECT para authenticated).
create or replace view public.ranking_clase
with (security_invoker = true) as
  select id, nombre, xp, nivel, racha
  from privado.ranking_clase_filas();
