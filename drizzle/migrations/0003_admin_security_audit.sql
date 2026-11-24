CREATE OR REPLACE FUNCTION public.admin_security_audit()
RETURNS TABLE(nivel text, tabela text, problema text, detalhe text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_catalog
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Acesso restrito à administração';
  END IF;
  RETURN QUERY
  SELECT 'critico'::text, c.relname::text, 'Proteção de linhas desativada'::text,
         'Qualquer pessoa com acesso à API pode ler ou alterar esta tabela.'::text
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind = 'r' AND NOT c.relrowsecurity;

  RETURN QUERY
  SELECT 'aviso'::text, c.relname::text, 'Tabela sem regras de acesso'::text,
         'Ninguém além do sistema consegue acessar; confirme se é intencional.'::text
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity
    AND NOT EXISTS (SELECT 1 FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = c.relname);

  RETURN QUERY
  SELECT CASE WHEN p.cmd IN ('UPDATE','DELETE','ALL') THEN 'critico' ELSE 'aviso' END::text,
         p.tablename::text,
         ('Regra "' || p.policyname || '" libera tudo (' || p.cmd || ')')::text,
         ('Aplica-se a: ' || array_to_string(p.roles, ', '))::text
  FROM pg_policies p
  WHERE p.schemaname = 'public'
    AND (btrim(coalesce(p.qual,'')) = 'true' OR btrim(coalesce(p.with_check,'')) = 'true');
END;
$$;
REVOKE ALL ON FUNCTION public.admin_security_audit() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_security_audit() TO authenticated;