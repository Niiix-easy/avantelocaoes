/** Comissão da plataforma sobre um pedido de fornecedor e valor repassado ao fornecedor. */
export function calcCommission(base: number, percentual: number) {
  const comissao = Math.round(base * percentual) / 100;
  return { comissao, repasse: Math.round((base - comissao) * 100) / 100 };
}

/** Normaliza número de WhatsApp para o link wa.me (assume Brasil quando sem DDI). */
export function whatsappLink(numero: string | null | undefined, texto?: string) {
  if (!numero) return null;
  let d = numero.replace(/\D/g, "");
  if (d.length < 10) return null;
  if (!d.startsWith("55")) d = `55${d}`;
  return `https://wa.me/${d}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
}

export const onlyDigitsCep = (cep: string) => cep.replace(/\D/g, "").slice(0, 8);

/** Saldo da Avante: tudo que foi recebido menos os repasses já pagos aos fornecedores. */
export function avanteBalance(recebido: number, repassesPagos: number, repassesPendentes: number) {
  const r = (n: number) => Math.round(n * 100) / 100;
  return { saldoCaixa: r(recebido - repassesPagos), saldoLivre: r(recebido - repassesPagos - repassesPendentes) };
}
