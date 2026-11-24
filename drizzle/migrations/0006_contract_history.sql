CREATE TABLE public.contract_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL REFERENCES public.contracts(id) ON DELETE CASCADE,
  tipo text NOT NULL DEFAULT 'nota',
  descricao text NOT NULL,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.contract_events(contract_id, created_at);
GRANT SELECT, INSERT ON public.contract_events TO authenticated;
GRANT ALL ON public.contract_events TO service_role;
ALTER TABLE public.contract_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin all contract events" ON public.contract_events FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "client reads own contract events" ON public.contract_events FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.contracts c WHERE c.id = contract_id AND c.cliente_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.log_contract_event() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d text := '';
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO contract_events(contract_id,tipo,descricao,created_by) VALUES (NEW.id,'criado','Contrato '||NEW.numero||' criado com status '||NEW.status, auth.uid());
    RETURN NEW;
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN d := d||'Status: '||coalesce(OLD.status,'—')||' → '||NEW.status||'. '; END IF;
  IF NEW.valor_mensal IS DISTINCT FROM OLD.valor_mensal THEN d := d||'Valor mensal: '||coalesce(OLD.valor_mensal::text,'—')||' → '||coalesce(NEW.valor_mensal::text,'—')||'. '; END IF;
  IF NEW.inicio IS DISTINCT FROM OLD.inicio OR NEW.fim IS DISTINCT FROM OLD.fim THEN d := d||'Vigência: '||coalesce(NEW.inicio::text,'—')||' a '||coalesce(NEW.fim::text,'—')||'. '; END IF;
  IF NEW.assinado_em IS DISTINCT FROM OLD.assinado_em THEN d := d||'Assinado em '||coalesce(NEW.assinado_em::text,'—')||'. '; END IF;
  IF NEW.documento_url IS DISTINCT FROM OLD.documento_url THEN d := d||'Documento atualizado. '; END IF;
  IF d <> '' THEN INSERT INTO contract_events(contract_id,tipo,descricao,created_by) VALUES (NEW.id,'alteracao',trim(d),auth.uid()); END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_contract_events AFTER INSERT OR UPDATE ON public.contracts FOR EACH ROW EXECUTE FUNCTION public.log_contract_event();
INSERT INTO public.contract_events(contract_id,tipo,descricao,created_at) SELECT id,'criado','Contrato '||numero||' registrado',created_at FROM public.contracts;