import { SENHA_DEMO } from "../support/dados";
import { aceitarComoProfissional, cartaoDoConvite, prepararContas, publicarEEscolher } from "../support/fluxo";

const API = Cypress.env("API_URL") ?? "http://localhost:8000";

describe("Match e convites", () => {
  before(() => prepararContas());

  it("TC0016 - Contratante escolhe um profissional do top 3 (positivo)", () => {
    publicarEEscolher();
  });

  it("TC0017 - Contratante nao consegue escolher de novo o mesmo profissional (negativo)", () => {
    publicarEEscolher().then(({ vagaId, profissionalId }) => {
      cy.contains("button", "Aguardando resposta").should("be.disabled");
      // A recusa tambem vale na API: repetir a escolha nao pode ser aceito.
      cy.request("POST", `${API}/api/v1/auth/login`, { email: "maria@example.com", senha: SENHA_DEMO }).then(({ body }) => {
        cy.request({
          method: "POST",
          url: `${API}/api/v1/contratante/vagas/${vagaId}/escolher`,
          headers: { authorization: `Bearer ${body.access_token}` },
          body: { profissional_id: profissionalId },
          failOnStatusCode: false,
        }).its("status").should("be.within", 400, 499);
      });
    });
  });

  it("TC0018 - Profissional aceita o convite recebido (positivo)", () => {
    publicarEEscolher().then(({ titulo, email }) => aceitarComoProfissional(titulo, email));
  });

  it("TC0019 - Profissional recusa o convite recebido (negativo)", () => {
    publicarEEscolher().then(({ titulo, email }) => {
      cy.entrarComo(email);
      cy.visit("/match");
      cy.contains(titulo).should("be.visible");
      cartaoDoConvite(titulo).contains("button", "Recusar").click();
      cy.contains("button", "Confirmar").click();
      cy.contains(titulo).should("not.exist");
    });
  });
});
