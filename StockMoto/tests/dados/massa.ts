/**
 * Massa de dados da bateria de testes do StockMoto.
 * Nenhum dado aqui existe no Firebase real: o cadastro e o estoque rodam no
 * modo de simulação (__STOCKMOTO_E2E__) e o login inválido é interceptado.
 */

export const PECA_VALIDA = {
  nome: 'Pastilha de Freio Teste',
  codigo: 'PF-TESTE-001',
  modelo: 'CG 160 FAN',
};

export const CREDENCIAIS_INVALIDAS = {
  email: 'teste@stockmoto.com',
  senha: 'senhaerrada123',
};

/** Meta do requisito não funcional de desempenho (carregamento da tela inicial). */
export const META_CARREGAMENTO_MS = 3000;

/** Viewport de celular usado no teste de responsividade (iPhone 12/13/14). */
export const VIEWPORT_CELULAR = { width: 390, height: 844 };
