-- test_menus_rls.sql
-- Prueba las reglas RLS de menus y menu_items, el trigger que protege "compartido"
-- y la inserción de alimentos_propios con sus columnas nuevas.
-- Ejecutar como postgres en el proyecto Supabase.
-- Todo se deshace al final: si todo va bien termina con el error controlado 'TODOS_OK',
-- y si algo falla, con el mensaje del test que falló. En ambos casos no queda ningún dato.

do $$
declare
  v_a1 uuid := gen_random_uuid();  -- alumno1
  v_a2 uuid := gen_random_uuid();  -- alumno2
  v_pf uuid := gen_random_uuid();  -- profe
  v_m1 uuid;                       -- menú de alumno1
  v_m2 uuid;                       -- menú de alumno2
  v_it uuid;
  n    int;
  ok   boolean;
begin
  -- ── Usuarios de prueba (menus.alumno_id exige un usuario real en auth.users) ──
  insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
  select u, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'test-menus-' || u || '@example.test', jsonb_build_object('nombre', 'Test Menus'), now(), now()
  from unnest(array[v_a1, v_a2, v_pf]) as u;

  insert into public.perfiles (id, nombre)
  select u, 'Test Menus' from unnest(array[v_a1, v_a2, v_pf]) as u
  on conflict (id) do nothing;

  -- El trigger de alta fija rol='alumno': el profe se asigna después, como en la realidad.
  update public.perfiles set rol = 'profe' where id = v_pf;

  -- ── TEST 1: alumno1 crea un menú propio ──────────────────────────────────────
  perform set_config('request.jwt.claims', json_build_object('sub', v_a1, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  insert into public.menus (alumno_id, nombre) values (v_a1, 'Menú semana 1') returning id into v_m1;
  assert v_m1 is not null, 'TEST 1 FALLÓ: alumno1 no pudo crear su menú';

  -- ── TEST 2: alumno1 ve su propio menú ────────────────────────────────────────
  select count(*) into n from public.menus where id = v_m1;
  assert n = 1, 'TEST 2 FALLÓ: alumno1 no ve su propio menú';

  -- ── TEST 3: alumno1 añade un alimento a su menú ──────────────────────────────
  insert into public.menu_items (menu_id, dia, comida, tipo, ref_id, gramos)
  values (v_m1, 1, 'desayuno', 'base', 'avena', 60) returning id into v_it;
  assert v_it is not null, 'TEST 3 FALLÓ: alumno1 no pudo añadir un alimento';

  -- ── TEST 4: alumno2 no ve el borrador de alumno1 ni sus alimentos ────────────
  perform set_config('request.jwt.claims', json_build_object('sub', v_a2, 'role', 'authenticated')::text, true);

  select count(*) into n from public.menus where id = v_m1;
  assert n = 0, 'TEST 4 FALLÓ: alumno2 ve el borrador de alumno1';
  select count(*) into n from public.menu_items where menu_id = v_m1;
  assert n = 0, 'TEST 4 FALLÓ: alumno2 ve los alimentos del borrador de alumno1';

  -- ── TEST 5: alumno2 crea el suyo, pero no puede crear uno a nombre de alumno1 ─
  insert into public.menus (alumno_id, nombre) values (v_a2, 'Menú A2') returning id into v_m2;
  assert v_m2 is not null, 'TEST 5 FALLÓ: alumno2 no pudo crear su menú';

  ok := false;
  begin
    insert into public.menus (alumno_id, nombre) values (v_a1, 'Falso');
  exception when insufficient_privilege or check_violation then ok := true;
  end;
  assert ok, 'TEST 5 FALLÓ: alumno2 creó un menú a nombre de alumno1';

  -- ── TEST 6: alumno2 intenta editar y borrar el menú de alumno1 (se comprueba al final)
  update public.menus set nombre = 'Hackeado' where id = v_m1;
  delete from public.menus where id = v_m1;

  -- ── TEST 7: alumno1 envía su menú a revisión (borrador → pendiente) ──────────
  perform set_config('request.jwt.claims', json_build_object('sub', v_a1, 'role', 'authenticated')::text, true);

  update public.menus set compartido = 'pendiente' where id = v_m1;
  select count(*) into n from public.menus where id = v_m1 and compartido = 'pendiente';
  assert n = 1, 'TEST 7 FALLÓ: alumno1 no pudo enviar su menú a revisión';

  -- ── TEST 8: alumno1 no puede aprobarse a sí mismo ────────────────────────────
  ok := false;
  begin
    update public.menus set compartido = 'aprobado' where id = v_m1;
  exception when raise_exception then ok := true;
  end;
  assert ok, 'TEST 8 FALLÓ: alumno1 se aprobó su propio menú';

  -- ── TEST 9: el profe ve todos los menús y aprueba el de alumno1 ──────────────
  perform set_config('request.jwt.claims', json_build_object('sub', v_pf, 'role', 'authenticated')::text, true);

  select count(*) into n from public.menus where alumno_id in (v_a1, v_a2);
  assert n = 2, format('TEST 9 FALLÓ: el profe debería ver 2 menús y ve %s', n);

  update public.menus set compartido = 'aprobado' where id = v_m1;
  select count(*) into n from public.menus where id = v_m1 and compartido = 'aprobado';
  assert n = 1, 'TEST 9 FALLÓ: el profe no pudo aprobar el menú';

  -- ── TEST 10: alumno2 ya ve el menú aprobado y sus alimentos ──────────────────
  perform set_config('request.jwt.claims', json_build_object('sub', v_a2, 'role', 'authenticated')::text, true);

  select count(*) into n from public.menus where id = v_m1;
  assert n = 1, 'TEST 10 FALLÓ: alumno2 no ve el menú aprobado';
  select count(*) into n from public.menu_items where menu_id = v_m1;
  assert n = 1, 'TEST 10 FALLÓ: alumno2 no ve los alimentos del menú aprobado';

  -- ── TEST 11: alumno1 no puede borrar su menú aprobado ────────────────────────
  perform set_config('request.jwt.claims', json_build_object('sub', v_a1, 'role', 'authenticated')::text, true);

  delete from public.menus where id = v_m1;
  select count(*) into n from public.menus where id = v_m1;
  assert n = 1, 'TEST 11 FALLÓ: alumno1 borró un menú aprobado';

  -- ── TEST 12: alimentos_propios acepta las columnas nuevas ────────────────────
  insert into public.alimentos_propios
    (creado_por, nombre, kcal, p, h, g, fib, azuc, sat, na, grupo, emoji, porcion)
  values (v_a1, 'Arroz propio', 352, 7, 78, 0.5, 1.4, 0.1, 0.1, 1, 'Cereales', '🍚', 80);
  select count(*) into n from public.alimentos_propios where creado_por = v_a1 and nombre = 'Arroz propio';
  assert n = 1, 'TEST 12 FALLÓ: no se guardó el alimento propio';

  -- ── TEST 13: sin sesión (anon) no se ven menús en borrador ───────────────────
  perform set_config('role', 'anon', true);
  ok := false;
  begin
    select count(*) into n from public.menus where id = v_m2;
    ok := (n = 0);
  exception when insufficient_privilege then ok := true;
  end;
  assert ok, 'TEST 13 FALLÓ: anon ve un menú en borrador';

  -- ── Comprobación del TEST 6: el menú de alumno1 sigue intacto ────────────────
  perform set_config('role', 'none', true);
  select count(*) into n from public.menus where id = v_m1 and nombre = 'Menú semana 1';
  assert n = 1, 'TEST 6 FALLÓ: alumno2 editó o borró el menú de alumno1';

  raise exception 'TODOS_OK: 13 tests de menus pasaron (cambios deshechos)';
end $$;
