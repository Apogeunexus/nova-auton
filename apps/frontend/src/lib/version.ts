/**
 * Versão da plataforma AUTON Health.
 *
 * Atualize esta constante a cada deploy seguindo o esquema:
 *
 *   MAJOR . BACKEND . FRONTEND
 *     │       │         └── incrementa em deploys que só afetam o frontend
 *     │       │             ex: 2.0.0 → 2.0.1 (ajuste de UI)
 *     │       └── incrementa em deploys que só afetam o backend
 *     │           ex: 2.0.0 → 2.1.0 (ajuste de API)
 *     │           (quando back E front mudam juntos, incremente ambos:
 *     │            ex: 2.0.0 → 2.1.1)
 *     └── grande atualização de plataforma; só muda por decisão do dev.
 *         ex: 2.0.0 → 3.0.0
 *
 * Versão atual: 2.0.0 — lançamento da plataforma 2.0.
 */
export const APP_VERSION = '2.0.0';
