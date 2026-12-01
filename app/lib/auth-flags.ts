/**
 * Drapeaux d'authentification de l'interface.
 *
 * Le backend reste la seule autorité de session : ce fichier ne contrôle que
 * les écrans et les flux proposés par le front.
 */

/**
 * Double authentification (2FA) — désactivée temporairement dans l'interface.
 *
 * Le 2FA affiché était activé mais non fonctionnel : l'écran de code bloquait
 * la connexion sans jamais délivrer de session. Tant que ce drapeau est à
 * `false` :
 * - la connexion ne s'arrête jamais sur un challenge 2FA : si le backend
 *   renvoie une session complète, elle est utilisée directement ;
 * - les entrées « Sécurité · 2FA » et les panneaux d'état sont masqués ou
 *   affichés comme désactivés.
 *
 * Passer à `true` réactive l'écran de code 2FA (le code front est conservé).
 */
export const TWO_FACTOR_LOGIN_ENABLED = false;
