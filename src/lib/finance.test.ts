import { describe, expect, it } from "vitest";
import { calcCommission, onlyDigitsCep, whatsappLink } from "./finance";

describe("comissões", () => {
  it("10% de R$ 1.000 gera comissão 100 e repasse 900", () => {
    expect(calcCommission(1000, 10)).toEqual({ comissao: 100, repasse: 900 });
  });
});
describe("whatsapp", () => {
  it("adiciona DDI 55 quando ausente", () => {
    expect(whatsappLink("(66) 99999-0000")).toBe("https://wa.me/5566999990000");
  });
  it("sem número configurado não gera link", () => {
    expect(whatsappLink("")).toBeNull();
  });
});
describe("cep", () => {
  it("mantém só 8 dígitos", () => { expect(onlyDigitsCep("78550-000")).toBe("78550000"); });
});
import { avanteBalance } from "./finance";
describe("saldo da Avante", () => {
  it("R$ 800 recebidos e R$ 720 de repasse pago deixam R$ 80 em caixa", () => {
    expect(avanteBalance(800, 720, 0)).toEqual({ saldoCaixa: 80, saldoLivre: 80 });
  });
  it("repasse pendente reduz o saldo livre, não o caixa", () => {
    expect(avanteBalance(800, 0, 720)).toEqual({ saldoCaixa: 800, saldoLivre: 80 });
  });
});
