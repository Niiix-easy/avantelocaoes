import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { seo } from "@/lib/site";
export const Route = createFileRoute("/termos")({
  head: () => seo("Termos de uso", "Condições de uso da plataforma Avante Locações para clientes e fornecedores parceiros."),
  component: () => <LegalPage title="Termos de uso" sections={[
    ["1. Sobre a plataforma", "A Avante Locações oferece locação e venda de containers por operação própria e por meio de fornecedores parceiros cadastrados e homologados."],
    ["2. Cadastro", "O usuário é responsável pela veracidade das informações fornecidas e pela guarda de suas credenciais de acesso."],
    ["3. Orçamentos e contratações", "Solicitações de orçamento não geram obrigação de contratação. Valores, frete e prazos são confirmados na proposta e no contrato."],
    ["4. Anúncios de parceiros", "Fornecedores respondem pela exatidão dos dados dos containers anunciados. A Avante pode moderar ou remover anúncios."],
    ["5. Alterações", "Estes termos podem ser atualizados. A versão vigente estará sempre disponível nesta página."],
  ]} />,
});
