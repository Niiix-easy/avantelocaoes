export const COMPANY = {
  nome: "AVANTE LOCAÇÕES",
  segmento: "Locação e venda de containers",
  endereco: "Menino Jesus – Bella Vista, Sinop – MT",
  cep: "78559-489",
  cidade: "Sinop",
  estado: "MT",
  // Contatos oficiais ainda não informados — não inventar telefone, e-mail ou redes sociais.
  whatsapp: null as string | null,
  email: null as string | null,
};

export const NAV = [
  { to: "/", label: "Início" },
  { to: "/locacao", label: "Locação" },
  { to: "/venda", label: "Venda" },
  { to: "/categorias", label: "Categorias" },
  { to: "/parceiro", label: "Seja parceiro" },
  { to: "/sobre", label: "Sobre nós" },
  { to: "/contato", label: "Contato" },
] as const;

export const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];

export const MODALIDADE_LABEL: Record<string, string> = { locacao: "Locação", venda: "Venda", ambos: "Locação e venda" };

export const brl = (v: number | null | undefined) =>
  v == null ? null : new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export const FAQ = [
  { q: "A Avante atende todo o Brasil?", a: "Sim. Nossa sede fica em Sinop – MT e atendemos todas as regiões do país com operação própria e rede de fornecedores parceiros." },
  { q: "Qual a diferença entre solicitar orçamento e contratar direto?", a: "Alguns containers permitem contratação direta com condições já definidas. Nos demais casos, você envia uma solicitação e nossa equipe prepara uma proposta personalizada com valores, prazos e frete." },
  { q: "O frete está incluso no valor?", a: "O frete é calculado conforme origem, destino e tipo de transporte, e sempre aparece detalhado na proposta antes da contratação." },
  { q: "Qual o prazo mínimo de locação?", a: "O prazo depende do modelo e do fornecedor. Informe o período desejado no orçamento e indicaremos as melhores opções." },
  { q: "Posso personalizar um container?", a: "Sim. Trabalhamos com projetos personalizados — janelas, divisórias, elétrica, climatização e mais. Descreva sua necessidade na solicitação." },
  { q: "Como me torno um fornecedor parceiro?", a: "Preencha o cadastro na página Seja um parceiro. Nossa equipe analisa a documentação e entra em contato para homologação." },
];

export const seo = (title: string, description: string) => ({
  meta: [
    { title: `${title} | Avante Locações` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} | Avante Locações` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
