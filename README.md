# L'Électricien Turet — Cabourg

Site vitrine immersif 3D/4D conçu pour **L'Électricien Turet** (Mathis Turet), entreprise d'électricité générale à Cabourg (14390).

## Déploiement sur GitHub Pages (en 2 minutes)

Le projet est préconfiguré pour fonctionner en hébergement statique sur GitHub Pages (`base: './'` dans `vite.config.ts` et workflow automatique dans `.github/workflows/deploy.yml`).

1. Créez un dépôt sur GitHub (ex. `electricien-turet-cabourg`) et poussez les fichiers sur la branche `main`.
2. Dans votre dépôt GitHub, ouvrez **Settings → Pages**.
3. Sous **Build and deployment → Source**, sélectionnez **GitHub Actions**.
4. À chaque `git push`, le site est automatiquement compilé et mis en ligne à l'adresse :
   `https://<votre-identifiant>.github.io/<nom-du-depot>/`

## Développement local

```bash
npm install
npm run dev
npm run build
```
