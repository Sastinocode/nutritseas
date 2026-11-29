-- test_menus_rls.sql
-- Prueba las políticas RLS de menus y menu_items
-- Simula alumno1, alumno2 y profe usando set_config + perfiles directos.
-- Ejecutar como superuser o service_role en el proyecto Supabase.

do $$
declare
  v_a1   uuid := gen_random_uuid();  -- alumno1
  v_a2   uuid := gen_random_uuid();  -- alumno2
  v_pf   uuid := gen_random_uuid();  -- profe
  v_m1   uuid;                       -- menú de alumno1
  v_m2   uuid;                       -- menú de alumno2
  v_it   uuid;                       -- item de prueba
  n_rows int;
begin

  -- ── Preparar perfiles (sin pasar por trigger de auth.users) ─────────────────
  insert into public.perfiles (id, nombre, rol, estado, xp, nivel) values
    (v_a1, 'Alumno1Test', 'alumno', 'activo', 0, 1),
    (v_a2, 'Alumno2Test', 'alumno', 'activo', 0, 1),
    (v_pf, 'ProfeTest',   'profe',  'activo', 0, 1);

  -- ── Helper: cambiar usuario activo ──────────────────────────────────────────
  -- (reutilizado en cada test: set_config con is_local=true para el bloque)

  ---------------------------------------------------------------------------
  -- TEST 1: alumno1 crea un menú propio
  ---------------------------------------------------------------------------
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_a1, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  insert into public.menus (alumno_id, nombre)
    values (v_a1, 'Menú semana 1')
    returning id into v_m1;

  assert v_m1 is not null, 'TEST 1 FALLÓ: alumno1 no pudo insertar menú';
  raise notice 'TEST 1 OK: alumno1 creó menú %', v_m1;

  ---------------------------------------------------------------------------
  -- TEST 2: alumno1 ve su propio menú
  ---------------------------------------------------------------------------
  select count(*) into n_rows from public.menus where id = v_m1;
  assert n_rows = 1, 'TEST 2 FALLÓ: alumno1 debería ver su propio menú';
  raise notice 'TEST 2 OK: alumno1 ve su menú';

  ---------------------------------------------------------------------------
  -- TEST 3: alumno2 NO ve el menú de alumno1 (borrador)
  ---------------------------------------------------------------------------
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_a2, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  select count(*) into n_rows from public.menus where id = v_m1;
  assert n_rows = 0, 'TEST 3 FALLÓ: alumno2 no debería ver el borrador de alumno1';
  raise notice 'TEST 3 OK: alumno2 no ve el borrador de alumno1';

  ---------------------------------------------------------------------------
  -- TEST 4: alumno2 crea su propio menú
  ---------------------------------------------------------------------------
  insert into public.menus (alumno_id, nombre)
    values (v_a2, 'Menú semana 1 A2')
    returning id into v_m2;
  assert v_m2 is not null, 'TEST 4 FALLÓ: alumno2 no pudo insertar menú';
  raise notice 'TEST 4 OK: alumno2 creó menú %', v_m2;

  ---------------------------------------------------------------------------
  -- TEST 5: alumno2 NO puede editar el menú de alumno1
  ---------------------------------------------------------------------------
  begin
    update public.menus set nombre = 'Hackeado' where id = v_m1;
    select count(*) into n_rows from public.menus where id = v_m1 and nombre = 'Hackeado';
    assert n_rows = 0, 'TEST 5 FALLÓ: alumno2 modificó el menú de alumno1';
    raise notice 'TEST 5 OK: alumno2 no pudo editar menú de alumno1 (RLS bloqueó)';
  end;

  ---------------------------------------------------------------------------
  -- TEST 6: alumno1 añade items a su menú
  ---------------------------------------------------------------------------
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_a1, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  insert into public.menu_items (menu_id, dia, comida, tipo, ref_id, gramos)
    values (v_m1, 1, 'desayuno', 'base', 'avena', 60)
    returning id into v_it;
  assert v_it is not null, 'TEST 6 FALLÓ: alumno1 no pudo añadir item';
  raise notice 'TEST 6 OK: alumno1 añadió item %', v_it;

  ---------------------------------------------------------------------------
  -- TEST 7: alumno2 NO ve los items del menú borrador de alumno1
  ---------------------------------------------------------------------------
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_a2, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  select count(*) into n_rows from public.menu_items where menu_id = v_m1;
  assert n_rows = 0, 'TEST 7 FALLÓ: alumno2 no debería ver items del borrador';
  raise notice 'TEST 7 OK: alumno2 no ve items del borrador de alumno1';

  ---------------------------------------------------------------------------
  -- TEST 8: alumno1 envía menú a revisión (borrador → pendiente)
  ---------------------------------------------------------------------------
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_a1, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  update public.menus set compartido = 'pendiente' where id = v_m1;
  select count(*) into n_rows
    from public.menus where id = v_m1 and compartido = 'pendiente';
  assert n_rows = 1, 'TEST 8 FALLÓ: alumno1 no pudo enviar menú a revisión';
  raise notice 'TEST 8 OK: alumno1 envió menú a revisión';

  ---------------------------------------------------------------------------
  -- TEST 9: alumno1 NO puede aprobar directamente (pendiente → aprobado)
  ---------------------------------------------------------------------------
  begin
    update public.menus set compartido = 'aprobado' where id = v_m1;
    select count(*) into n_rows
      from public.menus where id = v_m1 and compartido = 'aprobado';
    assert n_rows = 0, 'TEST 9 FALLÓ: alumno1 se aprobó a sí mismo';
    raise notice 'TEST 9 OK: alumno1 no pudo auto-aprobar (trigger bloqueó)';
  exception when others then
    raise notice 'TEST 9 OK: trigger bloqueó la auto-aprobación (excepción: %)', sqlerrm;
  end;

  ---------------------------------------------------------------------------
  -- TEST 10: profe aprueba el menú de alumno1
  ---------------------------------------------------------------------------
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_pf, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  update public.menus set compartido = 'aprobado' where id = v_m1;
  select count(*) into n_rows
    from public.menus where id = v_m1 and compartido = 'aprobado';
  assert n_rows = 1, 'TEST 10 FALLÓ: profe no pudo aprobar el menú';
  raise notice 'TEST 10 OK: profe aprobó el menú de alumno1';

  ---------------------------------------------------------------------------
  -- TEST 11: alumno2 YA ve el menú aprobado de alumno1
  ---------------------------------------------------------------------------
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_a2, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  select count(*) into n_rows from public.menus where id = v_m1;
  assert n_rows = 1, 'TEST 11 FALLÓ: alumno2 debería ver el menú aprobado';
  raise notice 'TEST 11 OK: alumno2 ve el menú aprobado de alumno1';

  ---------------------------------------------------------------------------
  -- TEST 12: alumno2 ve los items del menú aprobado de alumno1
  ---------------------------------------------------------------------------
  select count(*) into n_rows from public.menu_items where menu_id = v_m1;
  assert n_rows = 1, 'TEST 12 FALLÓ: alumno2 debería ver items del menú aprobado';
  raise notice 'TEST 12 OK: alumno2 ve items del menú aprobado';

  ---------------------------------------------------------------------------
  -- TEST 13: alumno1 NO puede borrar su menú aprobado
  ---------------------------------------------------------------------------
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_a1, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  delete from public.menus where id = v_m1;
  select count(*) into n_rows from public.menus where id = v_m1;
  -- RLS impide el borrado; la fila sigue ahí (delete silencioso por RLS)
  assert n_rows = 1, 'TEST 13 FALLÓ: alumno1 borró un menú aprobado';
  raise notice 'TEST 13 OK: alumno1 no pudo borrar el menú aprobado (RLS)';

  ---------------------------------------------------------------------------
  -- TEST 14: profe ve todos los menús (alumno1 + alumno2)
  ---------------------------------------------------------------------------
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_pf, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  select count(*) into n_rows
    from public.menus where alumno_id in (v_a1, v_a2);
  assert n_rows = 2, format('TEST 14 FALLÓ: profe debería ver 2 menús, vio %s', n_rows);
  raise notice 'TEST 14 OK: profe ve los 2 menús';

  ---------------------------------------------------------------------------
  -- TEST 15: alimentos_propios – nuevas columnas aceptan null y valores válidos
  ---------------------------------------------------------------------------
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_a1, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  insert into public.alimentos_propios
    (creado_por, nombre, kcal, p, h, g, fib, azuc, sat, na, grupo, emoji, porcion)
    values (v_a1, 'Arroz propio', 352, 7, 78, 0.5, 1.4, 0.1, 0.1, 1, 'Cereales', '🍚', 80);

  select count(*) into n_rows
    from public.alimentos_propios
    where creado_por = v_a1 and nombre = 'Arroz propio';
  assert n_rows = 1, 'TEST 15 FALLÓ: no se insertó alimento propio con columnas nuevas';
  raise notice 'TEST 15 OK: alimento propio con nuevas columnas insertado correctamente';

  -- ── Limpieza ──────────────────────────────────────────────────────────────
  -- Volvemos a service_role para borrar sin restricciones RLS
  perform set_config('role', 'service_role', true);

  delete from public.alimentos_propios where creado_por in (v_a1, v_a2, v_pf);
  delete from public.menu_items where menu_id in (v_m1, v_m2);
  delete from public.menus       where id      in (v_m1, v_m2);
  delete from public.perfiles    where id      in (v_a1, v_a2, v_pf);

  raise notice '✅ Todos los tests de RLS menus/menu_items pasaron correctamente';

exception when others then
  perform set_config('role', 'service_role', true);
  delete from public.alimentos_propios where creado_por in (v_a1, v_a2, v_pf);
  delete from public.menu_items where menu_id in (v_m1, v_m2);
  delete from public.menus       where id      in (v_m1, v_m2);
  delete from public.perfiles    where id      in (v_a1, v_a2, v_pf);
  raise;
end $$;
