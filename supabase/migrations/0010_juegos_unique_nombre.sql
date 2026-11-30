-- Aplicada en Supabase (proyecto nutritseas) el 30/11/2026.
-- Había dos filas "Quiz de Nutrición" en la tabla juegos.
-- Se borra la duplicada (la más reciente, sin intentos) y se añade
-- una restricción UNIQUE en nombre para que no vuelva a ocurrir.

DELETE FROM public.juegos WHERE id = 'e8072fc6-e839-42b8-9f07-4dda1037151e';

ALTER TABLE public.juegos
  ADD CONSTRAINT juegos_nombre_unique UNIQUE (nombre);
