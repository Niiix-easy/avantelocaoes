CREATE OR REPLACE FUNCTION public.owns_client(_client_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _client_id IS NOT NULL AND EXISTS (SELECT 1 FROM clients WHERE id = _client_id AND user_id = auth.uid())
$$;
CREATE OR REPLACE FUNCTION public.owns_order(_order_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _order_id IS NOT NULL AND EXISTS (SELECT 1 FROM orders o WHERE o.id = _order_id AND (o.cliente_id = auth.uid() OR public.owns_client(o.client_id)))
$$;
CREATE POLICY "client linked orders" ON public.orders FOR SELECT TO authenticated USING (public.owns_client(client_id));
CREATE POLICY "client linked contracts" ON public.contracts FOR SELECT TO authenticated USING (public.owns_client(client_id) OR public.owns_order(order_id));
CREATE POLICY "client order payments" ON public.payments FOR SELECT TO authenticated USING (public.owns_order(order_id));
CREATE POLICY "client order deliveries" ON public.deliveries FOR SELECT TO authenticated USING (public.owns_order(order_id));
CREATE POLICY "client linked contract events" ON public.contract_events FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.contracts c WHERE c.id = contract_id AND (public.owns_client(c.client_id) OR public.owns_order(c.order_id))));