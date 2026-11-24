DROP POLICY IF EXISTS "anyone apply" ON public.partner_applications;
CREATE POLICY "anyone apply" ON public.partner_applications FOR INSERT TO anon, authenticated
WITH CHECK (
  status = 'em_analise'
  AND length(btrim(razao_social)) BETWEEN 2 AND 200
  AND length(btrim(cnpj)) BETWEEN 11 AND 20
  AND length(btrim(responsavel)) BETWEEN 2 AND 120
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND length(email) <= 255
  AND length(btrim(telefone)) BETWEEN 8 AND 30
  AND length(btrim(cidade)) BETWEEN 2 AND 120
  AND length(btrim(estado)) BETWEEN 2 AND 2
  AND (mensagem IS NULL OR length(mensagem) <= 2000)
  AND (tipos IS NULL OR length(tipos) <= 500)
  AND (qtd_containers IS NULL OR qtd_containers BETWEEN 0 AND 100000)
);

DROP POLICY IF EXISTS "anyone contact" ON public.contact_messages;
CREATE POLICY "anyone contact" ON public.contact_messages FOR INSERT TO anon, authenticated
WITH CHECK (
  lido = false
  AND length(btrim(nome)) BETWEEN 2 AND 120
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND length(email) <= 255
  AND (telefone IS NULL OR length(telefone) <= 30)
  AND (assunto IS NULL OR length(assunto) <= 200)
  AND length(btrim(mensagem)) BETWEEN 2 AND 5000
);

DROP POLICY IF EXISTS "public read settings" ON public.site_settings;
CREATE POLICY "public read settings" ON public.site_settings FOR SELECT TO anon, authenticated
USING (id = 1);