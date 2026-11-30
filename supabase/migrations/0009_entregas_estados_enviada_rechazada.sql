-- Aplicada en Supabase (proyecto nutritseas) el 30/11/2026.
-- La app guarda las entregas como 'enviada' y el profe las devuelve como 'rechazada',
-- pero la tabla solo admitía 'pendiente', 'revisada' y 'aprobada': ninguna entrega se podía guardar.
alter table public.entregas drop constraint entregas_estado_check;
alter table public.entregas add constraint entregas_estado_check
  check (estado = any (array['pendiente','enviada','revisada','aprobada','rechazada']));

-- El alumno puede corregir y reenviar una entrega pendiente o devuelta, pero no aprobársela.
drop policy if exists alumno_edita_pendiente on public.entregas;
create policy alumno_edita_pendiente on public.entregas
  for update to authenticated
  using (auth.uid() = alumno_id and estado in ('pendiente','enviada','rechazada') and public.perfil_estado_actual() = 'activo')
  with check (auth.uid() = alumno_id and estado in ('pendiente','enviada') and public.perfil_estado_actual() = 'activo');
