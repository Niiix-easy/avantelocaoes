CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  select (_user_id = auth.uid() or auth.role() = 'service_role')
    and exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$function$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;
DROP POLICY IF EXISTS "own partner read" ON public.partners;
CREATE POLICY "own partner read" ON public.partners FOR SELECT TO authenticated USING (user_id = auth.uid() AND ativo = true);