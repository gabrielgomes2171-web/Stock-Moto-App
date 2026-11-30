import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { CREDENCIAIS_INVALIDAS } from './dados/massa';

/**
 * Defeito conhecido, documentado como teste.
 *
 * O app avisa os erros com Alert.alert(). No react-native-web, Alert.alert é uma
 * função vazia, então na versão web o usuário NÃO recebe mensagem nenhuma
 * ("Email ou senha inválidos", "Preencha email e senha"...).
 *
 * test.fail() = "esperamos que este teste falhe enquanto o defeito existir".
 * Quando o defeito for corrigido, o Playwright avisa e o test.fail() pode sair.
 */
test('D1 · Defeito · login inválido deveria mostrar mensagem de erro na web', async ({ page }) => {
  test.fail(true, 'Alert.alert não exibe nada no react-native-web');
  test.setTimeout(20000);

  const login = new LoginPage(page);
  await login.simularCredenciaisInvalidas();
  await login.abrir();
  await login.login(CREDENCIAIS_INVALIDAS.email, CREDENCIAIS_INVALIDAS.senha);

  await expect(page.getByText(/email ou senha inválidos/i)).toBeVisible({ timeout: 5000 });
});
