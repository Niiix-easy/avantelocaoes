import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { seo } from "@/lib/site";
export const Route = createFileRoute("/privacidade")({
  head: () => seo("Política de privacidade", "Como a Avante Locações coleta, utiliza e protege seus dados pessoais, em conformidade com a LGPD."),
  component: () => <LegalPage title="Política de privacidade" sections={[
    ["1. Dados coletados", "Coletamos os dados que você informa em formulários de orçamento, contato, cadastro de parceiro e criação de conta, como nome, e-mail, telefone, empresa, documento e endereço de entrega."],
    ["2. Finalidade", "Os dados são utilizados para responder solicitações, elaborar propostas, executar contratos, realizar entregas e cumprir obrigações legais, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018)."],
    ["3. Compartilhamento", "Dados podem ser compartilhados com fornecedores parceiros estritamente necessários para atender sua solicitação. Parceiros não têm acesso a informações de outros clientes."],
    ["4. Segurança", "Adotamos controles de acesso, criptografia em trânsito e políticas de permissão por perfil para proteger suas informações."],
    ["5. Seus direitos", "Você pode solicitar acesso, correção, portabilidade ou exclusão dos seus dados pelo canal de contato do site."],
  ]} />,
});
