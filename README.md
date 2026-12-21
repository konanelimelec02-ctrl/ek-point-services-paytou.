# EK POINT SERVICES — Préinscription PAYTOU

Projet Cloudflare Workers + D1, prêt à configurer et déployer.

## Inclus
- Page mobile-first jaune/noir avec identité EK POINT SERVICES.
- Formulaire : nom, prénoms, téléphone, consentement.
- Code agence `179905` ajouté côté serveur (non affiché au visiteur).
- Détection Android/iPhone et redirection vers les boutiques officielles.
- Stockage des préinscriptions dans Cloudflare D1.
- Espace administrateur protégé par mot de passe (secret Cloudflare).
- Export CSV des préinscriptions.

## Important concernant l'affiliation PAYTOU
Ce projet enregistre une **préinscription chez EK POINT SERVICES** et conserve le code agence 179905 dans l'enregistrement. Il redirige ensuite vers PAYTOU.
Il ne peut pas préremplir le champ code agent dans l'application PAYTOU ni garantir le rattachement du compte à l'agence sans API, lien d'affiliation ou mécanisme officiel fourni par PAYTOU. Le client doit vérifier le code dans l'application si PAYTOU le demande.

## 1. Créer la base D1
Dans Cloudflare Dashboard > Workers & Pages > D1 SQL Database, crée une base nommée `ekps-paytou-inscriptions`.
Exécute le contenu de `schema.sql`.

## 2. Renseigner `wrangler.toml`
Remplace `REPLACE_WITH_D1_DATABASE_ID` par l'identifiant de ta base D1.
Le nom du binding doit rester `DB`.

## 3. Définir le mot de passe administrateur
Dans le terminal Wrangler :
```bash
npx wrangler secret put ADMIN_PASSWORD
```
Saisis un mot de passe long et unique. Ne le mets pas dans le code.

## 4. Déployer
Depuis le dossier du projet :
```bash
npx wrangler deploy
```
Le site sera disponible sur l'URL Worker fournie par Cloudflare.

## 5. Ouvrir l'administration
Va sur `https://TON-DOMAINE/admin` puis saisis le mot de passe configuré avec `ADMIN_PASSWORD`.
Tu pourras consulter les demandes et télécharger le CSV.

## Sécurité et confidentialité
- Les données sont des données personnelles : publie une politique de confidentialité et collecte uniquement les données nécessaires.
- Ne demande jamais de code PIN, mot de passe PAYTOU, code OTP ou code de sécurité PAYTOU.
- Protège le mot de passe administrateur et limite son partage.
- Configure un domaine HTTPS.
