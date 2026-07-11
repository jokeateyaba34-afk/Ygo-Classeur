# Classeur Yu-Gi-Oh

Prototype PWA : recherche une carte par nom + code imprimé, détecte automatiquement
l'extension et la rareté via l'API YGOPRODeck, et l'ajoute à un classeur stocké en local.

## Lancer en local

```bash
npm install
npm run dev
```

Ouvre l'URL affichée (ex: http://localhost:5173) sur ton ordinateur.
Pour tester sur ton iPhone en local : connecte le téléphone au même Wi-Fi que ton
ordinateur, puis lance `npm run dev -- --host` et ouvre l'URL réseau affichée
(ex: http://192.168.1.x:5173) dans Safari.

## Déployer gratuitement (accessible depuis n'importe où, installable sur iPhone)

### Option Vercel (recommandé, ~5 min)
1. Crée un compte sur vercel.com (gratuit, connexion via GitHub possible)
2. Mets ce dossier dans un repo GitHub (ou utilise `vercel` en CLI directement sans GitHub)
3. Sur vercel.com : "Add New Project" → importe le repo → Vercel détecte Vite automatiquement → Deploy
4. Tu obtiens une URL publique (ex: ygo-classeur.vercel.app)
5. Sur iPhone : ouvre l'URL dans Safari → bouton Partager → "Sur l'écran d'accueil"
   → l'app s'installe comme une vraie appli, en plein écran, avec son icône.

### Option Netlify (alternative équivalente)
1. Crée un compte sur netlify.com
2. Glisse-dépose le dossier généré par `npm run build` (dossier `dist/`) sur
   app.netlify.com/drop — déploiement instantané, pas besoin de GitHub.

## Prochaines étapes suggérées
- Scan caméra réel avec OCR (remplacer la saisie manuelle) — nécessite une vraie
  build (pas de contrainte cdnjs comme dans un artifact de démo).
- Détection auto multi-cartes sur une même photo (OpenCV.js).
- Sync cloud multi-appareils (Supabase/Firebase) à la place du localStorage.
