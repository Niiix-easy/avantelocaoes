create type public.app_role as enum ('admin','parceiro','cliente');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text, telefone text, empresa text, documento text, cidade text, estado text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null, unique(user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "own profile read" on public.profiles for select to authenticated using (auth.uid() = id or public.has_role(auth.uid(),'admin'));
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid() = id);
create policy "own profile insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "own roles read" on public.user_roles for select to authenticated using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nome) values (new.id, coalesce(new.raw_user_meta_data->>'nome', new.raw_user_meta_data->>'full_name'));
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  insert into public.user_roles (user_id, role) values (new.id, 'cliente');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, nome text not null, descricao text, ordem int not null default 0,
  ativo boolean not null default true, created_at timestamptz not null default now()
);
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "public read active categories" on public.categories for select to anon, authenticated using (ativo or public.has_role(auth.uid(),'admin'));
create policy "admin manage categories" on public.categories for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

insert into public.categories (slug, nome, descricao, ordem) values
('escritorio','Container escritório','Ambientes de trabalho prontos para obras e operações.',1),
('almoxarifado','Container almoxarifado','Guarda organizada de materiais e ferramentas.',2),
('deposito','Container depósito','Armazenamento seguro e resistente.',3),
('alojamento','Container alojamento','Acomodação para equipes em campo.',4),
('sanitario','Container sanitário','Estrutura sanitária para obras e eventos.',5),
('vestiario','Container vestiário','Vestiários para equipes operacionais.',6),
('refeitorio','Container refeitório','Espaço de refeições para colaboradores.',7),
('guarita','Container guarita','Controle de acesso e portaria.',8),
('maritimo','Container marítimo','Containers Dry e High Cube padrão ISO.',9),
('habitavel','Container habitável','Módulos residenciais e comerciais.',10),
('agronegocio','Container para agronegócio','Soluções para fazendas e propriedades rurais.',11),
('construcao-civil','Container para construção civil','Apoio completo ao canteiro de obras.',12),
('personalizado','Container personalizado','Projetos sob medida para sua necessidade.',13),
('outros','Outros modelos','Demais modelos e configurações.',14);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, titulo text not null, descricao text,
  category_id uuid references public.categories(id) on delete set null,
  modalidade text not null default 'locacao' check (modalidade in ('locacao','venda','ambos')),
  tamanho text, condicao text, cidade text, estado text,
  preco_locacao_mensal numeric(12,2), preco_venda numeric(12,2),
  contratacao_direta boolean not null default false,
  imagem_url text, publicado boolean not null default false,
  created_by uuid, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "public read published" on public.products for select to anon, authenticated using (publicado or public.has_role(auth.uid(),'admin'));
create policy "admin manage products" on public.products for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid, product_id uuid references public.products(id) on delete set null,
  nome text not null, email text not null, telefone text not null, empresa text,
  modalidade text not null default 'locacao', tipo_container text, quantidade int not null default 1,
  cidade text, estado text, cep text, periodo text, mensagem text,
  status text not null default 'novo', created_at timestamptz not null default now()
);
grant insert on public.quote_requests to anon, authenticated;
grant select, update, delete on public.quote_requests to authenticated;
grant all on public.quote_requests to service_role;
alter table public.quote_requests enable row level security;
create policy "anyone can request quote" on public.quote_requests for insert to anon, authenticated with check (user_id is null or user_id = auth.uid());
create policy "own or admin read quotes" on public.quote_requests for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "admin update quotes" on public.quote_requests for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin delete quotes" on public.quote_requests for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.partner_applications (
  id uuid primary key default gen_random_uuid(),
  razao_social text not null, cnpj text not null, responsavel text not null, email text not null, telefone text not null,
  cidade text not null, estado text not null, qtd_containers int, tipos text, mensagem text,
  status text not null default 'em_analise', created_at timestamptz not null default now()
);
grant insert on public.partner_applications to anon, authenticated;
grant select, update, delete on public.partner_applications to authenticated;
grant all on public.partner_applications to service_role;
alter table public.partner_applications enable row level security;
create policy "anyone apply" on public.partner_applications for insert to anon, authenticated with check (true);
create policy "admin read partners" on public.partner_applications for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin update partners" on public.partner_applications for update to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  nome text not null, email text not null, telefone text, assunto text, mensagem text not null,
  lido boolean not null default false, created_at timestamptz not null default now()
);
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;
alter table public.contact_messages enable row level security;
create policy "anyone contact" on public.contact_messages for insert to anon, authenticated with check (true);
create policy "admin read contacts" on public.contact_messages for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin update contacts" on public.contact_messages for update to authenticated using (public.has_role(auth.uid(),'admin'));