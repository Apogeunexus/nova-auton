/**
 * Traduz mensagens de erro do Supabase Auth para português brasileiro.
 * Extraído originalmente de app/auth/signin/page.tsx:50-73, compartilhado
 * entre as páginas de /auth-2/*.
 */
export function translateAuthError(errorMessage: string): string {
  const errorLower = errorMessage.toLowerCase();

  if (
    errorLower.includes('invalid login credentials') ||
    errorLower.includes('invalid credentials') ||
    errorLower.includes('email not confirmed')
  ) {
    return 'Email ou senha incorretos. Verifique suas credenciais e tente novamente.';
  }

  if (errorLower.includes('email rate limit')) {
    return 'Muitas tentativas de login. Aguarde alguns minutos e tente novamente.';
  }

  if (errorLower.includes('user not found')) {
    return 'Usuário não encontrado. Verifique seu email.';
  }

  if (errorLower.includes('password')) {
    return 'Senha incorreta. Tente novamente.';
  }

  return errorMessage;
}
