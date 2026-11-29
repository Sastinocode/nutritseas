-- test_xp_control_diario.sql
-- Simula un alumno para verificar las reglas de control diario de XP
-- Ejecutar como superuser o service_role; los PERFORM llaman a fn_sumar_xp
-- como si fuera el alumno (set local role + set local request.jwt.claims)

-- ─── Preparación: usuario de prueba ───────────────────────────────────────────
do $$
declare
  v_uid   uuid := gen_random_uuid();
  v_email text := 'test_xp_' || v_uid || '@test.local';
  v_res   jsonb;
begin

  -- Insertar perfil de prueba directamente (sin trigger de auth.users)
  insert into public.perfiles (id, nombre, rol, estado, xp, nivel)
    values (v_uid, 'AlumnoTest', 'alumno', 'activo', 0, 1);

  -- Configurar contexto de sesión para que auth.uid() devuelva v_uid
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_uid, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  -- ── Test 1: Regar el jardín → debe sumar 10 XP ──────────────────────────────
  v_res := public.fn_sumar_xp(10, 'jardin');
  assert (v_res->>'ok')::boolean = true,
    'Test 1 FALLÓ: primer riego debería ser ok=true; got ' || v_res::text;
  assert (v_res->>'xp')::int = 10,
    'Test 1 FALLÓ: esperado xp=10; got ' || v_res::text;
  raise notice 'Test 1 OK: primer riego → %', v_res;

  -- ── Test 2: Regar de nuevo el mismo día → debe rechazar ────────────────────
  v_res := public.fn_sumar_xp(10, 'jardin');
  assert (v_res->>'ok')::boolean = false,
    'Test 2 FALLÓ: segundo riego debería ser ok=false; got ' || v_res::text;
  assert v_res->>'msg' = 'Ya has regado hoy',
    'Test 2 FALLÓ: mensaje incorrecto; got ' || (v_res->>'msg');
  raise notice 'Test 2 OK: segundo riego rechazado → %', v_res;

  -- ── Test 3: Quiz primer intento → debe sumar ───────────────────────────────
  v_res := public.fn_sumar_xp(20, 'quiz');
  assert (v_res->>'ok')::boolean = true,
    'Test 3 FALLÓ: primer quiz debería ser ok=true; got ' || v_res::text;
  raise notice 'Test 3 OK: primer quiz → %', v_res;

  -- ── Test 4: Repetir el quiz el mismo día → debe rechazar ───────────────────
  v_res := public.fn_sumar_xp(20, 'quiz');
  assert (v_res->>'ok')::boolean = false,
    'Test 4 FALLÓ: segundo quiz debería ser ok=false; got ' || v_res::text;
  assert v_res->>'msg' = 'Hoy ya ganaste XP con el quiz',
    'Test 4 FALLÓ: mensaje incorrecto; got ' || (v_res->>'msg');
  raise notice 'Test 4 OK: segundo quiz rechazado → %', v_res;

  -- ── Test 5: Superar el límite de 150 XP/día ───────────────────────────────
  -- Acumulado actual: 10 (jardin) + 20 (quiz) = 30 XP
  -- Sumamos en bloques de 60 hasta llegar cerca del límite
  v_res := public.fn_sumar_xp(60, 'estaciones');  -- 30+60=90
  assert (v_res->>'ok')::boolean = true, 'Test 5a FALLÓ; got ' || v_res::text;
  raise notice 'Test 5a OK: estaciones → %, total_dia=%', v_res, v_res->>'total_dia';

  v_res := public.fn_sumar_xp(60, 'menu_reto');   -- 90+60=150 (exacto)
  assert (v_res->>'ok')::boolean = true, 'Test 5b FALLÓ; got ' || v_res::text;
  assert (v_res->>'total_dia')::int = 150,
    'Test 5b FALLÓ: esperado total_dia=150; got ' || (v_res->>'total_dia');
  raise notice 'Test 5b OK: menu_reto llena el límite → %', v_res;

  -- Ahora el tope está alcanzado (150/150)
  v_res := public.fn_sumar_xp(10, 'otro');
  assert (v_res->>'ok')::boolean = false,
    'Test 5c FALLÓ: debería rechazar por tope; got ' || v_res::text;
  assert v_res->>'msg' = 'Límite diario de 150 XP alcanzado',
    'Test 5c FALLÓ: mensaje incorrecto; got ' || (v_res->>'msg');
  raise notice 'Test 5c OK: tope 150 XP alcanzado → %', v_res;

  -- ── Limpieza ──────────────────────────────────────────────────────────────
  delete from public.xp_log    where alumno_id = v_uid;
  delete from public.perfiles  where id = v_uid;
  raise notice '✅ Todos los tests de control XP pasaron correctamente';

exception when others then
  -- Limpieza en caso de error
  delete from public.xp_log    where alumno_id = v_uid;
  delete from public.perfiles  where id = v_uid;
  raise;
end $$;
