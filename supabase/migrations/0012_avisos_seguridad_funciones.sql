-- 0012_avisos_seguridad_funciones.sql
-- Resuelve avisos del linter de seguridad de Supabase (decidido con Sebas, 2026-12-03).
--
-- 1. function_search_path_mutable: fija search_path en 3 funciones de trigger.
-- 2. anon/authenticated_security_definer_function_executable: las 4 funciones de trigger
--    no tienen por qué poder llamarse por /rest/v1/rpc. Se revoca EXECUTE también de PUBLIC,
--    porque anon y authenticated lo heredan de ahí. Postgres no comprueba EXECUTE al
--    disparar un trigger, así que los triggers siguen funcionando igual.
--
-- No se tocan (a propósito):
--   perfil_rol_actual, perfil_estado_actual → las usan las reglas RLS.
--   fn_aprobar_entrega, fn_asignar_logro, fn_sumar_xp → las llama la app.
--   ranking_clase (vista SECURITY DEFINER) → ver CLAUDE.md.

alter function public.fn_set_updated_at()           set search_path = public;
alter function public.fn_platos_protect_estado()    set search_path = public;
alter function public.fn_menus_protect_compartido() set search_path = public;

revoke execute on function public._alta_directa()               from public, anon, authenticated;
revoke execute on function public._crear_perfil_nuevo_usuario() from public, anon, authenticated;
revoke execute on function public.fn_menus_protect_compartido() from public, anon, authenticated;
revoke execute on function public.fn_platos_protect_estado()    from public, anon, authenticated;
