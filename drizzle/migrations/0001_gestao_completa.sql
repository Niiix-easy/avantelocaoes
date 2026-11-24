
CREATE TABLE public.site_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  instagram text, facebook text, tiktok text, youtube text, linkedin text,
  whatsapp text, telefone text, email text, ga_id text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.site_settings (id) VALUES (1);
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin update settings" ON public.site_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.partners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  application_id uuid,
  razao_social text NOT NULL, cnpj text, email text, telefone text, cidade text, estado text,
  comissao_percent numeric NOT NULL DEFAULT 10,
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partners TO authenticated;
GRANT ALL ON public.partners TO service_role;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin partners" ON public.partners FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "own partner read" ON public.partners FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.owns_partner(_partner_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.partners WHERE id = _partner_id AND user_id = auth.uid() AND ativo)
$$;

ALTER TABLE public.products ADD COLUMN partner_id uuid REFERENCES public.partners(id) ON DELETE SET NULL;
CREATE POLICY "partner manage own products" ON public.products FOR ALL TO authenticated
  USING (partner_id IS NOT NULL AND public.owns_partner(partner_id))
  WITH CHECK (partner_id IS NOT NULL AND public.owns_partner(partner_id));

CREATE OR REPLACE FUNCTION public.guard_partner_publish() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') AND auth.uid() IS NOT NULL THEN
    IF TG_OP = 'INSERT' THEN NEW.publicado := false;
    ELSIF NEW.publicado IS DISTINCT FROM OLD.publicado THEN NEW.publicado := OLD.publicado; END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER products_guard_publish BEFORE INSERT OR UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.guard_partner_publish();

CREATE TABLE public.container_units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  partner_id uuid REFERENCES public.partners(id) ON DELETE SET NULL,
  codigo text NOT NULL, numero_serie text, tamanho text, condicao text,
  status text NOT NULL DEFAULT 'disponivel',
  local_cidade text, local_estado text, observacoes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.unit_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL REFERENCES public.container_units(id) ON DELETE CASCADE,
  tipo text NOT NULL DEFAULT 'status', de_status text, para_status text, descricao text,
  created_by uuid, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id uuid REFERENCES public.quote_requests(id) ON DELETE SET NULL,
  cliente_id uuid, titulo text NOT NULL,
  modalidade text NOT NULL DEFAULT 'locacao',
  valor_mensal numeric, valor_total numeric, frete numeric, prazo_meses int,
  validade date, condicoes text, resposta_cliente text,
  status text NOT NULL DEFAULT 'rascunho',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id uuid REFERENCES public.proposals(id) ON DELETE SET NULL,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  unit_id uuid REFERENCES public.container_units(id) ON DELETE SET NULL,
  partner_id uuid REFERENCES public.partners(id) ON DELETE SET NULL,
  cliente_id uuid, origem text NOT NULL DEFAULT 'proposta',
  modalidade text NOT NULL DEFAULT 'locacao',
  valor_total numeric, inicio date, fim date,
  status text NOT NULL DEFAULT 'pendente',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL REFERENCES public.container_units(id) ON DELETE CASCADE,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  cliente_id uuid, inicio date NOT NULL, fim date,
  status text NOT NULL DEFAULT 'ativa',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  cliente_id uuid, numero text NOT NULL, tipo text NOT NULL DEFAULT 'locacao',
  valor_mensal numeric, inicio date, fim date, documento_url text, assinado_em date,
  status text NOT NULL DEFAULT 'rascunho',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid REFERENCES public.contracts(id) ON DELETE SET NULL,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  cliente_id uuid, descricao text NOT NULL, valor numeric NOT NULL,
  vencimento date NOT NULL, pago_em date, metodo text,
  status text NOT NULL DEFAULT 'pendente',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  partner_id uuid NOT NULL REFERENCES public.partners(id) ON DELETE CASCADE,
  base numeric NOT NULL DEFAULT 0, percentual numeric NOT NULL DEFAULT 10,
  valor_comissao numeric NOT NULL DEFAULT 0, valor_repasse numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pendente', repassado_em date,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.carriers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL, cnpj text, telefone text, email text, regioes text,
  ativo boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  unit_id uuid REFERENCES public.container_units(id) ON DELETE SET NULL,
  carrier_id uuid REFERENCES public.carriers(id) ON DELETE SET NULL,
  cliente_id uuid, tipo text NOT NULL DEFAULT 'entrega',
  endereco text, cidade text, estado text, cep text,
  agendado_para date, custo numeric, status text NOT NULL DEFAULT 'agendada',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.maintenances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL REFERENCES public.container_units(id) ON DELETE CASCADE,
  tipo text NOT NULL DEFAULT 'corretiva', descricao text, custo numeric,
  inicio date, fim date, status text NOT NULL DEFAULT 'aberta',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id uuid NOT NULL REFERENCES public.container_units(id) ON DELETE CASCADE,
  delivery_id uuid REFERENCES public.deliveries(id) ON DELETE SET NULL,
  tipo text NOT NULL DEFAULT 'saida', data date NOT NULL DEFAULT current_date,
  resultado text NOT NULL DEFAULT 'aprovado', observacoes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.crm_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id uuid REFERENCES public.quote_requests(id) ON DELETE CASCADE,
  contato text, canal text NOT NULL DEFAULT 'telefone', nota text NOT NULL,
  proximo_contato date, author_id uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo text NOT NULL UNIQUE, desconto_percent numeric NOT NULL DEFAULT 0,
  valido_ate date, ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL, titulo text NOT NULL, mensagem text, link text,
  lido boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);

DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['container_units','unit_movements','proposals','orders','reservations','contracts','payments','commissions','carriers','deliveries','maintenances','inspections','crm_notes','coupons','notifications'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "admin all" ON public.%I FOR ALL TO authenticated USING (public.has_role(auth.uid(),''admin'')) WITH CHECK (public.has_role(auth.uid(),''admin''))', t);
  END LOOP;
  FOREACH t IN ARRAY ARRAY['proposals','orders','reservations','contracts','payments','deliveries'] LOOP
    EXECUTE format('CREATE POLICY "client own read" ON public.%I FOR SELECT TO authenticated USING (cliente_id = auth.uid())', t);
  END LOOP;
END $$;

CREATE POLICY "partner own units" ON public.container_units FOR ALL TO authenticated
  USING (partner_id IS NOT NULL AND public.owns_partner(partner_id)) WITH CHECK (partner_id IS NOT NULL AND public.owns_partner(partner_id));
CREATE POLICY "partner unit movements" ON public.unit_movements FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.container_units u WHERE u.id = unit_id AND u.partner_id IS NOT NULL AND public.owns_partner(u.partner_id)));
CREATE POLICY "partner own commissions" ON public.commissions FOR SELECT TO authenticated USING (public.owns_partner(partner_id));
CREATE POLICY "partner own orders" ON public.orders FOR SELECT TO authenticated USING (partner_id IS NOT NULL AND public.owns_partner(partner_id));
CREATE POLICY "own notifications read" ON public.notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "own notifications update" ON public.notifications FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- unit history
CREATE OR REPLACE FUNCTION public.log_unit_status() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.unit_movements(unit_id,tipo,para_status,descricao,created_by) VALUES (NEW.id,'cadastro',NEW.status,'Unidade cadastrada',auth.uid());
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.unit_movements(unit_id,tipo,de_status,para_status,descricao,created_by) VALUES (NEW.id,'status',OLD.status,NEW.status,'Mudança de status',auth.uid());
  ELSIF COALESCE(NEW.local_cidade,'') <> COALESCE(OLD.local_cidade,'') OR COALESCE(NEW.local_estado,'') <> COALESCE(OLD.local_estado,'') THEN
    INSERT INTO public.unit_movements(unit_id,tipo,descricao,created_by) VALUES (NEW.id,'transferencia', concat('Transferida para ', NEW.local_cidade, ' - ', NEW.local_estado), auth.uid());
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER units_log AFTER INSERT OR UPDATE ON public.container_units FOR EACH ROW EXECUTE FUNCTION public.log_unit_status();

-- reservation / maintenance drive unit status
CREATE OR REPLACE FUNCTION public.sync_unit_from_reservation() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'ativa' THEN UPDATE public.container_units SET status='reservado' WHERE id=NEW.unit_id AND status='disponivel';
  ELSIF NEW.status IN ('cancelada','concluida') THEN UPDATE public.container_units SET status='disponivel' WHERE id=NEW.unit_id AND status='reservado'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER reservations_sync AFTER INSERT OR UPDATE OF status ON public.reservations FOR EACH ROW EXECUTE FUNCTION public.sync_unit_from_reservation();

CREATE OR REPLACE FUNCTION public.sync_unit_from_maintenance() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status IN ('aberta','em_andamento') THEN UPDATE public.container_units SET status='manutencao' WHERE id=NEW.unit_id AND status='disponivel';
  ELSIF NEW.status = 'concluida' THEN UPDATE public.container_units SET status='disponivel' WHERE id=NEW.unit_id AND status='manutencao'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER maintenances_sync AFTER INSERT OR UPDATE OF status ON public.maintenances FOR EACH ROW EXECUTE FUNCTION public.sync_unit_from_maintenance();

-- commissions auto-calc
CREATE OR REPLACE FUNCTION public.calc_commission() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.valor_comissao := round(NEW.base * NEW.percentual / 100, 2);
  NEW.valor_repasse := NEW.base - NEW.valor_comissao;
  RETURN NEW;
END $$;
CREATE TRIGGER commissions_calc BEFORE INSERT OR UPDATE ON public.commissions FOR EACH ROW EXECUTE FUNCTION public.calc_commission();

CREATE OR REPLACE FUNCTION public.order_commission() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE pct numeric;
BEGIN
  IF NEW.status = 'confirmado' AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM 'confirmado') AND NEW.partner_id IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM public.commissions WHERE order_id = NEW.id) THEN
    SELECT comissao_percent INTO pct FROM public.partners WHERE id = NEW.partner_id;
    INSERT INTO public.commissions(order_id,partner_id,base,percentual) VALUES (NEW.id,NEW.partner_id,COALESCE(NEW.valor_total,0),COALESCE(pct,10));
  END IF;
  IF NEW.cliente_id IS NOT NULL AND (TG_OP='INSERT' OR NEW.status IS DISTINCT FROM OLD.status) THEN
    INSERT INTO public.notifications(user_id,titulo,mensagem,link) VALUES (NEW.cliente_id,'Pedido atualizado', concat('Seu pedido está: ', replace(NEW.status,'_',' ')),'/painel');
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER orders_after AFTER INSERT OR UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.order_commission();

CREATE OR REPLACE FUNCTION public.notify_client() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.cliente_id IS NOT NULL AND (TG_OP='INSERT' OR NEW.status IS DISTINCT FROM OLD.status) AND NEW.status <> 'rascunho' THEN
    INSERT INTO public.notifications(user_id,titulo,mensagem,link)
    VALUES (NEW.cliente_id, TG_ARGV[0], concat('Situação: ', replace(NEW.status,'_',' ')), '/painel');
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER proposals_notify AFTER INSERT OR UPDATE ON public.proposals FOR EACH ROW EXECUTE FUNCTION public.notify_client('Proposta comercial');
CREATE TRIGGER contracts_notify AFTER INSERT OR UPDATE ON public.contracts FOR EACH ROW EXECUTE FUNCTION public.notify_client('Contrato');
CREATE TRIGGER payments_notify AFTER INSERT OR UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.notify_client('Cobrança');
CREATE TRIGGER deliveries_notify AFTER INSERT OR UPDATE ON public.deliveries FOR EACH ROW EXECUTE FUNCTION public.notify_client('Logística');

-- client responds to a proposal (negotiation / acceptance)
CREATE OR REPLACE FUNCTION public.respond_proposal(_id uuid, _acao text, _mensagem text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.proposals;
BEGIN
  SELECT * INTO p FROM public.proposals WHERE id = _id AND cliente_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Proposta não encontrada'; END IF;
  IF p.status NOT IN ('enviada','negociacao') THEN RAISE EXCEPTION 'Proposta não está aberta'; END IF;
  IF _acao = 'aceitar' THEN
    UPDATE public.proposals SET status='aceita', resposta_cliente=_mensagem WHERE id=_id;
    INSERT INTO public.orders(proposal_id,cliente_id,origem,modalidade,valor_total,status)
    VALUES (_id, auth.uid(), 'proposta', p.modalidade, COALESCE(p.valor_total, p.valor_mensal), 'pendente');
  ELSIF _acao = 'recusar' THEN
    UPDATE public.proposals SET status='recusada', resposta_cliente=_mensagem WHERE id=_id;
  ELSIF _acao = 'negociar' THEN
    UPDATE public.proposals SET status='negociacao', resposta_cliente=_mensagem WHERE id=_id;
  ELSE RAISE EXCEPTION 'Ação inválida'; END IF;
END $$;
GRANT EXECUTE ON FUNCTION public.respond_proposal(uuid,text,text) TO authenticated;

-- direct hire (hybrid: products with contratacao_direta)
CREATE OR REPLACE FUNCTION public.direct_hire(_product_id uuid, _cidade text, _estado text, _cep text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE pr public.products; u uuid; oid uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Entre na sua conta'; END IF;
  SELECT * INTO pr FROM public.products WHERE id=_product_id AND publicado AND contratacao_direta;
  IF NOT FOUND THEN RAISE EXCEPTION 'Contratação direta indisponível'; END IF;
  SELECT id INTO u FROM public.container_units WHERE product_id=_product_id AND status='disponivel' LIMIT 1 FOR UPDATE SKIP LOCKED;
  IF u IS NULL THEN RAISE EXCEPTION 'Sem unidades disponíveis no momento'; END IF;
  INSERT INTO public.orders(product_id,unit_id,partner_id,cliente_id,origem,modalidade,valor_total,status)
  VALUES (_product_id,u,pr.partner_id,auth.uid(),'direta', CASE WHEN pr.modalidade='venda' THEN 'venda' ELSE 'locacao' END,
          COALESCE(pr.preco_locacao_mensal, pr.preco_venda),'pendente') RETURNING id INTO oid;
  INSERT INTO public.reservations(unit_id,order_id,cliente_id,inicio,status) VALUES (u,oid,auth.uid(),current_date,'ativa');
  INSERT INTO public.deliveries(order_id,unit_id,cliente_id,tipo,cidade,estado,cep,status) VALUES (oid,u,auth.uid(),'entrega',_cidade,_estado,_cep,'a_agendar');
  RETURN oid;
END $$;
GRANT EXECUTE ON FUNCTION public.direct_hire(uuid,text,text,text) TO authenticated;

-- public availability (real counts only)
CREATE OR REPLACE FUNCTION public.product_availability(_product_id uuid) RETURNS int
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT count(*)::int FROM public.container_units u JOIN public.products p ON p.id=u.product_id
  WHERE u.product_id=_product_id AND u.status='disponivel' AND p.publicado
$$;
GRANT EXECUTE ON FUNCTION public.product_availability(uuid) TO anon, authenticated;

-- approve partner application
CREATE OR REPLACE FUNCTION public.approve_partner(_application_id uuid) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE a public.partner_applications; uid uuid;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Sem permissão'; END IF;
  SELECT * INTO a FROM public.partner_applications WHERE id=_application_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Cadastro não encontrado'; END IF;
  SELECT id INTO uid FROM auth.users WHERE lower(email)=lower(a.email) LIMIT 1;
  UPDATE public.partner_applications SET status='aprovado' WHERE id=a.id;
  IF NOT EXISTS (SELECT 1 FROM public.partners WHERE application_id=a.id) THEN
    INSERT INTO public.partners(user_id,application_id,razao_social,cnpj,email,telefone,cidade,estado)
    VALUES (uid,a.id,a.razao_social,a.cnpj,a.email,a.telefone,a.cidade,a.estado);
  ELSE UPDATE public.partners SET user_id=COALESCE(user_id,uid) WHERE application_id=a.id; END IF;
  IF uid IS NOT NULL THEN
    INSERT INTO public.user_roles(user_id,role) VALUES (uid,'parceiro') ON CONFLICT DO NOTHING;
    INSERT INTO public.notifications(user_id,titulo,mensagem,link) VALUES (uid,'Parceria aprovada','Seu portal de fornecedor está liberado.','/fornecedor');
    RETURN 'vinculado';
  END IF;
  RETURN 'sem_conta';
END $$;
GRANT EXECUTE ON FUNCTION public.approve_partner(uuid) TO authenticated;
