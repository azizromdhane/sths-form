# STHS Contacts Form

Formulaire de collecte de contacts (salons / prospects) connecté à Google Sheets via Apps Script.

## Stack

- React 18 + Vite 5
- Export Excel (`xlsx`)
- Backend : Google Apps Script (`google-script.gs`) + Google Sheets

## Configuration

Créer un fichier `.env` à la racine :

```
VITE_SHEET_URL=https://script.google.com/macros/s/XXXX/exec
```

Dans Apps Script : coller le contenu de `google-script.gs`, remplacer `CODE` par votre code d'accès, puis `Déployer > Gérer les déploiements > Modifier > Nouvelle version`.

## Développement

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Le dossier `dist/` est généré. Sur Vercel, ajouter la variable d'environnement `VITE_SHEET_URL` dans les réglages du projet.
