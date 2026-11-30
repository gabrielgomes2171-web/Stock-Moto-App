import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { CadastroPage } from './pages/CadastroPage';
import { ativarModoE2E } from './pages/e2e';
import {
  PECA_VALIDA,
  CREDENCIAIS_INVALIDAS,
  META_CARREGAMENTO_MS,
  VIEWPORT_CELULAR,
} from './dados/massa';

/**
 * Bateria do pitch final (01/12).
 * Rodar ao vivo:  npx playwright test tests/pitch.spec.ts --headed --reporter=html
 */

// -----------------------------------------------------------------------------
// 1 · FUNCIONAL POSITIVO
// RF: cadastrar peça no estoque (nome, código e modelo da moto)
// -----------------------------------------------------------------------------
test('P1 · Positivo · cadastra peça com dados válidos', async ({ page }) => {
  await ativarModoE2E(page);

  // Oráculo: o app precisa chamar o cadastro com os dados digitados
  const cadastrosEnviados: string[] = [];
  page.on('console', msg => {
    if (msg.text().includes('CADASTRO SIMULADO')) cadastrosEnviados.push(msg.text());
  });

  const cadastro = new CadastroPage(page);
  await cadastro.abrir();
  await cadastro.preencher(PECA_VALIDA.nome, PECA_VALIDA.codigo, PECA_VALIDA.modelo);
  await cadastro.salvar();

  // Formulário limpo = cadastro concluído; e o registro enviado contém a peça
  await cadastro.esperarCamposVazios();
  await expect.poll(() => cadastrosEnviados.length).toBe(1);
  expect(cadastrosEnviados[0]).toContain(PECA_VALIDA.codigo);
});

// -----------------------------------------------------------------------------
// 2 · FUNCIONAL NEGATIVO
// Regra de negócio: nome, código e modelo são obrigatórios
// -----------------------------------------------------------------------------
test('P2 · Negativo · cadastro sem campos obrigatórios não grava', async ({ page }) => {
  await ativarModoE2E(page);

  const cadastrosEnviados: string[] = [];
  page.on('console', msg => {
    if (msg.text().includes('CADASTRO SIMULADO')) cadastrosEnviados.push(msg.text());
  });

  const cadastro = new CadastroPage(page);
  await cadastro.abrir();
  await cadastro.salvar();

  await expect(page).toHaveURL(/cadastrar/);
  expect(cadastrosEnviados).toHaveLength(0);
});

// -----------------------------------------------------------------------------
// 3 · FUNCIONAL NEGATIVO
// RF: só usuários autenticados entram no app
// -----------------------------------------------------------------------------
test('P3 · Negativo · login com senha inválida é rejeitado', async ({ page }) => {
  const login = new LoginPage(page);
  await login.simularCredenciaisInvalidas();
  await login.abrir();
  await login.login(CREDENCIAIS_INVALIDAS.email, CREDENCIAIS_INVALIDAS.senha);

  await login.esperarPermanecerNoLogin();
  await expect(page).not.toHaveURL(/inicial/);
});

// -----------------------------------------------------------------------------
// 4 · NÃO FUNCIONAL · DESEMPENHO (smoke test)
// RNF: a tela de login deve carregar em menos de 3 s
// -----------------------------------------------------------------------------
test('P4 · Não funcional · tela de login carrega em menos de 3 s', async ({ page }) => {
  const login = new LoginPage(page);

  const inicio = Date.now();
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  const tempoDom = Date.now() - inicio;

  await expect(login.campoEmail).toBeVisible();
  const tempoUtilizavel = Date.now() - inicio;

  // Os tempos aparecem no HTML Report como anotações do teste
  test.info().annotations.push(
    { type: 'DOM carregado (ms)', description: String(tempoDom) },
    { type: 'Tela utilizável (ms)', description: String(tempoUtilizavel) },
  );

  expect(tempoDom).toBeLessThan(META_CARREGAMENTO_MS);
});

// -----------------------------------------------------------------------------
// 5 · NÃO FUNCIONAL · RESPONSIVIDADE
// RNF: o app é mobile; o login deve ser utilizável numa tela de celular
// -----------------------------------------------------------------------------
test('P5 · Não funcional · login utilizável em tela de celular', async ({ page }) => {
  await page.setViewportSize(VIEWPORT_CELULAR);

  const login = new LoginPage(page);
  await login.abrir();

  await expect(login.campoEmail).toBeInViewport();
  await expect(login.campoSenha).toBeInViewport();
  await expect(login.botaoEntrar).toBeInViewport();

  // Sem rolagem horizontal: nada "vaza" da largura da tela
  const larguras = await page.evaluate(() => ({
    conteudo: document.documentElement.scrollWidth,
    tela: window.innerWidth,
  }));
  expect(larguras.conteudo).toBeLessThanOrEqual(larguras.tela);
});
