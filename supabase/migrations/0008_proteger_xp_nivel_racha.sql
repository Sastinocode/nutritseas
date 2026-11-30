-- Aplicada en Supabase (proyecto nutritseas) el 30/11/2026.
-- El XP, el nivel y la racha solo los cambian las funciones del servidor (fn_sumar_xp, fn_aprobar_entrega).
-- Antes, un alumno podía ponerse el XP que quisiera actualizando su propia fila de perfiles.
create or replace function public._proteger_progreso()
returns trigger language plpgsql set search_path = public as $$
begin
  -- Las funciones security definer se ejecutan como su propietario; una llamada directa desde la app llega como 'authenticated'.
  if current_user in ('authenticated', 'anon')
     and (new.xp is distinct from old.xp or new.nivel is distinct from old.nivel or new.racha is distinct from old.racha) then
    raise exception 'El XP, el nivel y la racha no se pueden modificar directamente';
  end if;
  return new;
end $$;

drop trigger if exists trg_proteger_progreso on public.perfiles;
create trigger trg_proteger_progreso before update on public.perfiles
  for each row execute function public._proteger_progreso();
