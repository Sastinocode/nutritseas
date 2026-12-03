-- test_escaneos_rls.sql
-- Prueba las reglas RLS, el contador "veces" y el límite de 300 de public.escaneos.
-- Ejecutar como postgres en el proyecto Supabase.
-- Todo se deshace al final: si todo va bien termina con el error controlado 'TODOS_OK',
-- y si algo falla, con el mensaje del test que falló. En ambos casos no queda ningún dato.

do $$
declare
  v_a1 uuid := gen_random_uuid();  -- alumno activo
  v_a2 uuid := gen_random_uuid();  -- otro alumno activo
  v_pf uuid := gen_random_uuid();  -- profe
  v_bl uuid := gen_random_uuid();  -- alumno bloqueado
  v_fila public.escaneos;
  v_id  uuid;
  n     int;
  ok    boolean;
begin
  -- ── Usuarios de prueba (el trigger de auth.users crea su perfil) ─────────────
  insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, created_at, updated_at)
  select u, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'test-escaneos-' || u || '@example.test', jsonb_build_object('nombre', 'Test Escaneos'), now(), now()
  from unnest(array[v_a1, v_a2, v_pf, v_bl]) as u;

  insert into public.perfiles (id, nombre)
  select u, 'Test Escaneos' from unnest(array[v_a1, v_a2, v_pf, v_bl]) as u
  on conflict (id) do nothing;

  update public.perfiles set rol = 'profe' where id = v_pf;
  update public.perfiles set estado = 'bloqueado' where id = v_bl;

  -- ── TEST 1: alumno1 registra un escaneo ────────────────────────────────────
  perform set_config('request.jwt.claims', json_build_object('sub', v_a1, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  v_fila := public.fn_registrar_escaneo('8410297000013', 'Yogur', 'Marca', null, '{"v":1}'::jsonb);
  assert v_fila.veces = 1, 'TEST 1 FALLÓ: el primer escaneo debería tener veces = 1';
  v_id := v_fila.id;

  -- ── TEST 2: mismo producto otra vez → no duplica, suma veces ───────────────
  v_fila := public.fn_registrar_escaneo('8410297000013', 'Yogur', 'Marca', null, '{"v":1}'::jsonb);
  select count(*) into n from public.escaneos where codigo_barras = '8410297000013';
  assert n = 1, 'TEST 2 FALLÓ: el segundo escaneo duplicó la fila';
  assert v_fila.veces = 2, 'TEST 2 FALLÓ: veces debería ser 2';

  -- ── TEST 3: traspaso (insert ... on conflict do nothing) no suma ni duplica ─
  insert into public.escaneos (alumno_id, codigo_barras, nombre)
  values (v_a1, '8410297000013', 'Yogur')
  on conflict (alumno_id, codigo_barras) do nothing;
  select veces into n from public.escaneos where id = v_id;
  assert n = 2, 'TEST 3 FALLÓ: el traspaso repetido cambió veces';

  -- ── TEST 4: alumno2 no ve, no edita y no borra lo de alumno1 ───────────────
  perform set_config('request.jwt.claims', json_build_object('sub', v_a2, 'role', 'authenticated')::text, true);

  select count(*) into n from public.escaneos where id = v_id;
  assert n = 0, 'TEST 4 FALLÓ: alumno2 ve el escaneo de alumno1';
  update public.escaneos set nombre = 'Hackeado' where id = v_id;
  delete from public.escaneos where id = v_id;

  -- ── TEST 5: alumno2 no puede crear filas a nombre de alumno1 ───────────────
  ok := false;
  begin
    insert into public.escaneos (alumno_id, codigo_barras, nombre) values (v_a1, '1234567890123', 'Falso');
  exception when insufficient_privilege or check_violation then ok := true;
  end;
  assert ok, 'TEST 5 FALLÓ: alumno2 insertó una fila a nombre de alumno1';

  -- ── TEST 6: el profe no ve el historial de alumno1 ─────────────────────────
  perform set_config('request.jwt.claims', json_build_object('sub', v_pf, 'role', 'authenticated')::text, true);
  select count(*) into n from public.escaneos where alumno_id = v_a1;
  assert n = 0, 'TEST 6 FALLÓ: el profe ve el historial de alumno1';

  -- ── TEST 7: un alumno bloqueado no puede registrar ni leer ─────────────────
  perform set_config('request.jwt.claims', json_build_object('sub', v_bl, 'role', 'authenticated')::text, true);
  ok := false;
  begin
    perform public.fn_registrar_escaneo('5000000000001', 'Algo', '', null, '{}'::jsonb);
  exception when insufficient_privilege then ok := true;
  end;
  assert ok, 'TEST 7 FALLÓ: un alumno bloqueado registró un escaneo';

  -- ── TEST 8: sin sesión (anon) no hay acceso ────────────────────────────────
  perform set_config('role', 'anon', true);
  ok := false;
  begin
    perform count(*) from public.escaneos;
  exception when insufficient_privilege then ok := true;
  end;
  assert ok, 'TEST 8 FALLÓ: anon puede leer escaneos';

  -- ── Comprobación de los tests 4: la fila de alumno1 sigue intacta ──────────
  perform set_config('role', 'none', true);
  select count(*) into n from public.escaneos where id = v_id and nombre = 'Yogur';
  assert n = 1, 'TEST 4 FALLÓ: alumno2 editó o borró la fila de alumno1';

  -- ── TEST 9: límite de 300 (favoritos nunca se borran) ──────────────────────
  perform set_config('request.jwt.claims', json_build_object('sub', v_a1, 'role', 'authenticated')::text, true);
  perform set_config('role', 'authenticated', true);

  update public.escaneos set favorito = true where id = v_id;
  -- 300 productos más, del más antiguo (i=1) al más reciente (i=300): total 301
  for i in 1..300 loop
    perform public.fn_registrar_escaneo(
      (2000000000000 + i)::text, 'Producto ' || i, '', null, '{}'::jsonb, 1,
      now() - make_interval(mins => 1000 - i)
    );
  end loop;

  select count(*) into n from public.escaneos where alumno_id = v_a1;
  assert n = 300, format('TEST 9 FALLÓ: debería haber 300 escaneos y hay %s', n);
  select count(*) into n from public.escaneos where id = v_id;
  assert n = 1, 'TEST 9 FALLÓ: se borró un favorito';
  select count(*) into n from public.escaneos where codigo_barras = '2000000000001';
  assert n = 0, 'TEST 9 FALLÓ: no se borró el más antiguo no favorito';
  select count(*) into n from public.escaneos where codigo_barras = '2000000000002';
  assert n = 1, 'TEST 9 FALLÓ: se borró más de uno';

  -- ── TEST 10: alumno1 borra lo suyo ─────────────────────────────────────────
  delete from public.escaneos where codigo_barras = '2000000000002';
  select count(*) into n from public.escaneos where codigo_barras = '2000000000002';
  assert n = 0, 'TEST 10 FALLÓ: alumno1 no pudo borrar su escaneo';

  perform set_config('role', 'none', true);
  raise exception 'TODOS_OK: 10 tests de escaneos pasaron (cambios deshechos)';
end $$;
