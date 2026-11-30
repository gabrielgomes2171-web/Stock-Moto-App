# Evidências: testes Playwright do StockMoto

Entrega da aula de 17/11/2026 (Engenharia de Requisitos, Teste e Qualidade de Software).

## Page Object Model
Cada Page Object fica em `tests/pages/` e é usado por pelo menos 2 testes:

| Page Object | Usado por |
|---|---|
| `LoginPage.ts` | `login.spec.ts`: CT-01 (campos vazios) e CT-02 (credenciais inválidas) |
| `CadastroPage.ts` | `cadastro.spec.ts`: CT-01 (dados válidos) e CT-02 (campos obrigatórios vazios) |
| `EstoquePage.ts` | `estoque.spec.ts`: CT-01 (peça existente) e CT-02 (peça inexistente) |

Os locators filtram só os elementos visíveis (`filter({ visible: true })`), porque no web o expo-router pode manter uma cópia escondida da tela na pilha de navegação.

## Evidências desta execução (6 passed)
- **HTML Report:** `playwright-report/index.html` (abra com `npx playwright show-report evidencias/playwright-report`)
- **Trace:** `trace-login-credenciais-invalidas.zip` (abra com `npx playwright show-trace evidencias/trace-login-credenciais-invalidas.zip`)
- **Screenshot:** `screenshot-login-credenciais-invalidas.png`

O relatório também traz o trace de cada um dos 6 testes, porque a configuração usa `trace: 'on'`.

## Apresentação final (01/12): bateria do pitch

Arquivos: `tests/pitch.spec.ts` (P1 a P5), `tests/defeitos.spec.ts` (D1) e `tests/dados/massa.ts` (massa de dados e metas).

| Teste | Tipo | Requisito | Resultado |
|---|---|---|---|
| P1 · cadastra peça com dados válidos | Funcional positivo | RF02 | passou |
| P2 · cadastro sem obrigatórios não grava | Funcional negativo | RN01 | passou |
| P3 · login com senha inválida é rejeitado | Funcional negativo | RF01 | passou |
| P4 · login carrega em menos de 3 s | Não funcional (desempenho) | RNF01 | passou: DOM em ~1,3 s, tela utilizável em ~2,0 s |
| P5 · login utilizável em tela de celular | Não funcional (responsividade) | RNF02 | **falhou**: 395 px numa tela de 390 px |
| D1 · login inválido mostra mensagem na web | Defeito conhecido (`test.fail`) | — | falha esperada |

**Achados:**
- **P5:** o logo da tela de login tem `width: 400` fixo (`app/(auth)/login.tsx`). Por isso, toda tela com menos de 400 px de largura ganha rolagem horizontal.
- **D1:** o app usa `Alert.alert()`, que no react-native-web é uma função vazia. Na versão web, nenhuma mensagem de erro ou de sucesso aparece.

Backup da execução em `evidencias/pitch/`: HTML Report, trace e print do P5, e print da tela em 390 px.

Para rodar ao vivo:
```bash
npx playwright test tests/pitch.spec.ts --headed --reporter=html
npx playwright show-report
```

## Como rodar
```bash
cd StockMoto
npm install
npx playwright install chromium
npx playwright test --reporter=html
npx playwright show-report
```
Se o Expo mostrar "Requiring unknown module", limpe o cache: `npx expo start --web --clear`.
