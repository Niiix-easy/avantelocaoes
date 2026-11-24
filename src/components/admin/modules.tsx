import type { Field } from "./ResourceManager";
import { UFS } from "@/lib/site";

const uf: Field = { name: "estado", label: "UF", type: "select", options: UFS };
const cliente: Field = { name: "cliente_id", label: "Cliente", type: "user" };
const unit: Field = { name: "unit_id", label: "Unidade", type: "ref", ref: { table: "container_units", label: "codigo" } };
const order: Field = { name: "order_id", label: "Pedido", type: "ref", ref: { table: "orders", label: "id" }, hideInList: true };
const partner: Field = { name: "partner_id", label: "Fornecedor", type: "ref", ref: { table: "partners", label: "razao_social" } };

export const UNIT_STATUS = ["disponivel", "reservado", "locado", "manutencao", "em_transito", "vendido", "inativo"];

export type ModuleDef = { id: string; group: string; title: string; table: string; fields: Field[]; defaults?: Record<string, unknown>; canDelete?: boolean };

export const MODULES: ModuleDef[] = [
  { id: "orcamentos", group: "Comercial", title: "Orçamentos (leads)", table: "quote_requests", fields: [
    { name: "nome", label: "Nome", required: true }, { name: "email", label: "E-mail", required: true }, { name: "telefone", label: "Telefone", required: true },
    { name: "tipo_container", label: "Tipo" }, { name: "modalidade", label: "Modalidade", type: "select", options: ["locacao", "venda", "ambos"], required: true },
    { name: "status", label: "Status", type: "select", options: ["novo", "em_analise", "proposta_enviada", "aprovado", "recusado", "cancelado"], required: true },
    { name: "empresa", label: "Empresa", hideInList: true }, { name: "quantidade", label: "Qtd.", type: "number", hideInList: true },
    { name: "cidade", label: "Cidade", hideInList: true }, { ...uf, hideInList: true }, { name: "cep", label: "CEP", hideInList: true },
    { name: "periodo", label: "Período", hideInList: true }, { name: "mensagem", label: "Mensagem", type: "textarea", hideInList: true },
  ], defaults: { status: "novo", modalidade: "locacao", quantidade: 1 } },
  { id: "crm", group: "Comercial", title: "CRM — interações", table: "crm_notes", fields: [
    { name: "quote_id", label: "Lead", type: "ref", ref: { table: "quote_requests", label: "nome" } },
    { name: "contato", label: "Contato" }, { name: "canal", label: "Canal", type: "select", options: ["telefone", "whatsapp", "email", "visita", "reuniao"], required: true },
    { name: "proximo_contato", label: "Próximo contato", type: "date" }, { name: "nota", label: "Anotação", type: "textarea", required: true },
  ], defaults: { canal: "telefone" } },
  { id: "propostas", group: "Comercial", title: "Propostas", table: "proposals", fields: [
    { name: "titulo", label: "Título", required: true }, cliente,
    { name: "modalidade", label: "Modalidade", type: "select", options: ["locacao", "venda"], required: true },
    { name: "valor_mensal", label: "Valor mensal", type: "number" }, { name: "valor_total", label: "Valor total", type: "number" },
    { name: "status", label: "Status", type: "select", options: ["rascunho", "enviada", "negociacao", "aceita", "recusada", "expirada"], required: true },
    { name: "quote_id", label: "Orçamento de origem", type: "ref", ref: { table: "quote_requests", label: "nome" }, hideInList: true },
    { name: "frete", label: "Frete", type: "number", hideInList: true }, { name: "prazo_meses", label: "Prazo (meses)", type: "number", hideInList: true },
    { name: "validade", label: "Validade", type: "date", hideInList: true }, { name: "condicoes", label: "Condições", type: "textarea", hideInList: true },
    { name: "resposta_cliente", label: "Resposta do cliente", type: "textarea", hideInList: true },
  ], defaults: { status: "rascunho", modalidade: "locacao" } },
  { id: "pedidos", group: "Comercial", title: "Pedidos", table: "orders", fields: [
    cliente, { name: "origem", label: "Origem", type: "select", options: ["proposta", "direta", "manual"], required: true },
    { name: "modalidade", label: "Modalidade", type: "select", options: ["locacao", "venda"], required: true },
    { name: "valor_total", label: "Valor", type: "number" },
    { name: "status", label: "Status", type: "select", options: ["pendente", "confirmado", "em_execucao", "concluido", "cancelado"], required: true },
    unit, { ...partner, hideInList: true }, { name: "product_id", label: "Produto", type: "ref", ref: { table: "products", label: "titulo" }, hideInList: true },
    { name: "inicio", label: "Início", type: "date", hideInList: true }, { name: "fim", label: "Fim", type: "date", hideInList: true },
  ], defaults: { origem: "manual", modalidade: "locacao", status: "pendente" } },
  { id: "reservas", group: "Estoque", title: "Reservas", table: "reservations", fields: [
    { ...unit, required: true }, cliente, { name: "inicio", label: "Início", type: "date", required: true }, { name: "fim", label: "Fim", type: "date" },
    { name: "status", label: "Status", type: "select", options: ["ativa", "concluida", "cancelada"], required: true }, order,
  ], defaults: { status: "ativa" } },
  { id: "produtos", group: "Estoque", title: "Anúncios (produtos)", table: "products", fields: [
    { name: "titulo", label: "Título", required: true }, { name: "slug", label: "Endereço (slug)", required: true },
    { name: "modalidade", label: "Modalidade", type: "select", options: ["locacao", "venda", "ambos"], required: true },
    { name: "cidade", label: "Cidade" }, uf, { name: "publicado", label: "Publicado", type: "bool" },
    { name: "category_id", label: "Categoria", type: "ref", ref: { table: "categories", label: "nome" }, hideInList: true },
    { ...partner, hideInList: true }, { name: "tamanho", label: "Tamanho", hideInList: true }, { name: "condicao", label: "Condição", hideInList: true },
    { name: "preco_locacao_mensal", label: "Preço locação/mês", type: "number", hideInList: true }, { name: "preco_venda", label: "Preço venda", type: "number", hideInList: true },
    { name: "contratacao_direta", label: "Contratação direta", type: "bool", hideInList: true }, { name: "imagem_url", label: "URL da imagem", hideInList: true },
    { name: "descricao", label: "Descrição", type: "textarea", hideInList: true },
  ], defaults: { modalidade: "locacao", publicado: false } },
  { id: "unidades", group: "Estoque", title: "Unidades físicas", table: "container_units", fields: [
    { name: "codigo", label: "Código", required: true }, { name: "product_id", label: "Anúncio", type: "ref", ref: { table: "products", label: "titulo" } },
    { name: "status", label: "Status", type: "select", options: UNIT_STATUS, required: true },
    { name: "local_cidade", label: "Cidade atual" }, { name: "local_estado", label: "UF", type: "select", options: UFS }, partner,
    { name: "numero_serie", label: "Nº de série", hideInList: true }, { name: "tamanho", label: "Tamanho", hideInList: true },
    { name: "condicao", label: "Condição", hideInList: true }, { name: "observacoes", label: "Observações", type: "textarea", hideInList: true },
  ], defaults: { status: "disponivel" } },
  { id: "movimentacoes", group: "Estoque", title: "Movimentações e histórico", table: "unit_movements", canDelete: false, fields: [
    { ...unit, required: true }, { name: "tipo", label: "Tipo", type: "select", options: ["status", "transferencia", "cadastro", "ajuste", "observacao"], required: true },
    { name: "de_status", label: "De" }, { name: "para_status", label: "Para" }, { name: "descricao", label: "Descrição", type: "textarea" },
  ], defaults: { tipo: "observacao" } },
  { id: "contratos", group: "Financeiro", title: "Contratos", table: "contracts", fields: [
    { name: "numero", label: "Número", required: true }, cliente, { name: "tipo", label: "Tipo", type: "select", options: ["locacao", "venda"], required: true },
    { name: "valor_mensal", label: "Valor mensal", type: "number" },
    { name: "status", label: "Status", type: "select", options: ["rascunho", "enviado", "assinado", "vigente", "encerrado", "cancelado"], required: true },
    { name: "fim", label: "Término", type: "date" }, order, { name: "inicio", label: "Início", type: "date", hideInList: true },
    { name: "assinado_em", label: "Assinado em", type: "date", hideInList: true }, { name: "documento_url", label: "Link do documento (PDF)", hideInList: true },
  ], defaults: { tipo: "locacao", status: "rascunho" } },
  { id: "pagamentos", group: "Financeiro", title: "Pagamentos e cobranças", table: "payments", fields: [
    { name: "descricao", label: "Descrição", required: true }, cliente, { name: "valor", label: "Valor", type: "number", required: true },
    { name: "vencimento", label: "Vencimento", type: "date", required: true },
    { name: "status", label: "Status", type: "select", options: ["pendente", "pago", "atrasado", "cancelado", "estornado"], required: true },
    { name: "pago_em", label: "Pago em", type: "date" }, { name: "metodo", label: "Método", type: "select", options: ["pix", "boleto", "cartao", "transferencia"], hideInList: true },
    { name: "contract_id", label: "Contrato", type: "ref", ref: { table: "contracts", label: "numero" }, hideInList: true }, order,
  ], defaults: { status: "pendente" } },
  { id: "comissoes", group: "Financeiro", title: "Comissões e repasses", table: "commissions", fields: [
    { ...partner, required: true }, { name: "base", label: "Valor base", type: "number", required: true }, { name: "percentual", label: "% comissão", type: "number", required: true },
    { name: "valor_comissao", label: "Comissão", type: "number" }, { name: "valor_repasse", label: "Repasse", type: "number" },
    { name: "status", label: "Status", type: "select", options: ["pendente", "aprovado", "repassado", "cancelado"], required: true },
    { name: "repassado_em", label: "Repassado em", type: "date", hideInList: true }, order,
  ], defaults: { status: "pendente", percentual: 10 } },
  { id: "transportadoras", group: "Logística", title: "Transportadoras", table: "carriers", fields: [
    { name: "nome", label: "Nome", required: true }, { name: "cnpj", label: "CNPJ" }, { name: "telefone", label: "Telefone" }, { name: "email", label: "E-mail" },
    { name: "regioes", label: "Regiões atendidas" }, { name: "ativo", label: "Ativa", type: "bool" },
  ], defaults: { ativo: true } },
  { id: "entregas", group: "Logística", title: "Entregas e retiradas", table: "deliveries", fields: [
    { name: "tipo", label: "Tipo", type: "select", options: ["entrega", "retirada", "transferencia"], required: true }, unit,
    { name: "carrier_id", label: "Transportadora", type: "ref", ref: { table: "carriers", label: "nome" } },
    { name: "cidade", label: "Cidade" }, { name: "agendado_para", label: "Data", type: "date" },
    { name: "status", label: "Status", type: "select", options: ["a_agendar", "agendada", "em_rota", "concluida", "cancelada"], required: true },
    { ...cliente, hideInList: true }, { ...uf, hideInList: true }, { name: "cep", label: "CEP", hideInList: true }, { name: "endereco", label: "Endereço", hideInList: true },
    { name: "custo", label: "Custo", type: "number", hideInList: true }, order,
  ], defaults: { tipo: "entrega", status: "agendada" } },
  { id: "manutencoes", group: "Logística", title: "Manutenções", table: "maintenances", fields: [
    { ...unit, required: true }, { name: "tipo", label: "Tipo", type: "select", options: ["preventiva", "corretiva", "reforma"], required: true },
    { name: "status", label: "Status", type: "select", options: ["aberta", "em_andamento", "concluida", "cancelada"], required: true },
    { name: "inicio", label: "Início", type: "date" }, { name: "fim", label: "Fim", type: "date" }, { name: "custo", label: "Custo", type: "number" },
    { name: "descricao", label: "Descrição", type: "textarea", hideInList: true },
  ], defaults: { tipo: "corretiva", status: "aberta" } },
  { id: "vistorias", group: "Logística", title: "Vistorias", table: "inspections", fields: [
    { ...unit, required: true }, { name: "tipo", label: "Tipo", type: "select", options: ["saida", "retorno", "periodica", "venda"], required: true },
    { name: "data", label: "Data", type: "date", required: true }, { name: "resultado", label: "Resultado", type: "select", options: ["aprovado", "com_avarias", "reprovado"], required: true },
    { name: "delivery_id", label: "Entrega/retirada", type: "ref", ref: { table: "deliveries", label: "tipo" }, hideInList: true },
    { name: "observacoes", label: "Observações", type: "textarea" },
  ], defaults: { tipo: "saida", resultado: "aprovado" } },
  { id: "fornecedores", group: "Parceiros", title: "Fornecedores ativos", table: "partners", fields: [
    { name: "razao_social", label: "Razão social", required: true }, { name: "cnpj", label: "CNPJ" }, { name: "email", label: "E-mail" },
    { name: "cidade", label: "Cidade" }, { name: "comissao_percent", label: "% comissão", type: "number", required: true }, { name: "ativo", label: "Ativo", type: "bool" },
    { name: "telefone", label: "Telefone", hideInList: true }, { ...uf, hideInList: true }, { name: "user_id", label: "Conta de acesso", type: "user", hideInList: true },
  ], defaults: { comissao_percent: 10, ativo: true } },
  { id: "mensagens", group: "Marketing", title: "Mensagens de contato", table: "contact_messages", canDelete: false, fields: [
    { name: "nome", label: "Nome", required: true }, { name: "email", label: "E-mail", required: true }, { name: "assunto", label: "Assunto" },
    { name: "lido", label: "Lida", type: "bool" }, { name: "telefone", label: "Telefone", hideInList: true }, { name: "mensagem", label: "Mensagem", type: "textarea", required: true },
  ] },
  { id: "cupons", group: "Marketing", title: "Cupons de desconto", table: "coupons", fields: [
    { name: "codigo", label: "Código", required: true }, { name: "desconto_percent", label: "% desconto", type: "number", required: true },
    { name: "valido_ate", label: "Válido até", type: "date" }, { name: "ativo", label: "Ativo", type: "bool" },
  ], defaults: { ativo: true } },
  { id: "notificacoes", group: "Marketing", title: "Notificações enviadas", table: "notifications", fields: [
    { name: "user_id", label: "Destinatário", type: "user", required: true }, { name: "titulo", label: "Título", required: true },
    { name: "lido", label: "Lida", type: "bool" }, { name: "link", label: "Link", hideInList: true }, { name: "mensagem", label: "Mensagem", type: "textarea" },
  ] },
];
