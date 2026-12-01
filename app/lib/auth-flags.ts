/**
 * Drapeaux d'authentification de l'interface.
 *
 * Le backend reste la seule autorité de session : ce fichier ne contrôle que
 * les écrans et les flux proposés par le front.
 */

/**
 * Interface de gestion du 2FA (activer/désactiver depuis le back-office).
 *
 * Le 2FA était proposé mais non fonctionnel : les entrées « Sécurité · 2FA »
 * sont donc masquées tant que ce drapeau est à `false`. La vérification à la
 * connexion n'est PAS contrôlée ici : si le backend exige un code, le front
 * doit afficher l'écran de saisie, sinon la connexion est impossible (le front
 * ne peut pas fabriquer de jeton de session).
 *
 * Passer à `true` réactive les entrées de gestion (le code est conservé).
 */
export const TWO_FACTOR_MANAGEMENT_ENABLED = false;
