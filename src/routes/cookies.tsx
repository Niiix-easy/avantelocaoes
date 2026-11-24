import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";
import { seo } from "@/lib/site";
export const Route = createFileRoute("/cookies")({
  head: () => seo("Política de cookies", "Saiba quais cookies e armazenamento local a Avante Locações utiliza e para quê."),
  component: () => <LegalPage title="Política de cookies" sections={[
    ["Cookies essenciais", "Usamos armazenamento local do navegador para manter sua sessão de login ativa com segurança. Sem eles, a área do cliente não funciona."],
    ["Cookies de desempenho", "No momento não utilizamos cookies de publicidade ou rastreamento de terceiros."],
    ["Como gerenciar", "Você pode limpar ou bloquear cookies nas configurações do seu navegador. Isso encerrará sua sessão na plataforma."],
  ]} />,
});
