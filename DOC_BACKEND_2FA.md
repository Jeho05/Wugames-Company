# WUGAMS — 2FA : blocage de connexion `2FA not configured`

À destination du développeur backend. Ce document décrit un **déblocage de connexion**
côté serveur : aucune correction frontend ne peut le résoudre.

## 1. Symptôme

Un compte (Gérant / Dev Digital) ne peut plus se connecter :

1. `POST /auth/login` avec un email + mot de passe valides répond
   `{ "requires_2fa": true, "user_id": "<uuid>" }` (aucun jeton).
2. `POST /auth/2fa/verify` avec un code TOTP répond
   `400 { "message": "2FA not configured" }`.
3. Aucun code ne peut donc aboutir → **aucune session ne peut être créée**.

## 2. Diagnostic (reproduit sur l'API déployée)

```http
POST /api/v1/auth/2fa/verify
{ "user_id": "<uuid inexistant>", "token": "123456" }

HTTP 400
{ "statusCode": 400, "message": "2FA not configured", "error": "BadRequestException" }
```

L'endpoint existe et répond correctement pour un compte sans secret. Le blocage vient
donc d'un **état incohérent en base** :

- le compte a `two_factor_enabled = true` (le login exige un code) ;
- mais aucun secret TOTP n'est enregistré / le secret est vide (le verify ne peut rien valider).

C'est exactement l'état produit par une activation de 2FA interrompue (le drapeau est
enregistré avant, ou sans, le secret).

## 3. Correction attendue côté backend

### 3.1 Débloquer immédiatement le compte concerné

Adapter les noms de colonnes au schéma réel :

```sql
UPDATE users
SET two_factor_enabled = false,
    two_factor_secret = NULL
WHERE email = '<email-du-compte>';
```

(ou l'équivalent via un endpoint d'administration interne).

### 3.2 Empêcher la récidive

1. `POST /auth/login` ne doit renvoyer `requires_2fa` **que si**
   `two_factor_enabled = true` **et** `two_factor_secret` non vide.
2. `POST /auth/2fa/enable` doit écrire le drapeau **et** le secret dans la même
   transaction ; en cas d'échec, aucun des deux n'est persisté.
3. `POST /auth/2fa/verify` doit distinguer :
   - `401` code TOTP invalide ;
   - `409` « 2FA activée mais non configurée » (état à corriger), au lieu d'un `400`
     générique qui masque l'origine.

## 4. État du frontend (pour information)

- `app/lib/auth-flags.ts` : `TWO_FACTOR_MANAGEMENT_ENABLED = false` masque l'interface
  d'activation/désactivation du 2FA (elle n'était pas fonctionnelle).
- La **vérification à la connexion reste affichée** : c'est le backend qui l'exige, et
  le front ne peut pas fabriquer un jeton à sa place.
- Les jetons sont désormais testés **avant** `requires_2fa` (`isAuthTokens`), donc une
  réponse contenant une session complète ne déclenche plus l'écran de code.
