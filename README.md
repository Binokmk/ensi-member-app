# ENSI Members App

Petit projet d'exemple pour gérer les membres d'une association et leurs cotisations.

Installation

1. Installer les dépendances:

```bash
npm install
```

2. Créer la base PostgreSQL et exécuter la migration (par exemple localement):

```bash
# définir la variable d'environnement DATABASE_URL, par exemple:
export DATABASE_URL="postgresql://user:password@localhost:5432/ensi_members"
psql "$DATABASE_URL" -f migrations/schema.sql
```

3. Lancer le serveur:

```bash
npm start
```

Le frontend d'exemple se trouve dans `public/ensi-members.html`. Il fait des requêtes vers `/api`.

Connexion à PostgreSQL et hébergement sur GitHub

- Mettez le projet sur un dépôt GitHub en initialisant un repo puis `git push`.
- Pour héberger la base, créez une instance PostgreSQL (Heroku, Railway, Supabase, etc.) puis récupérez l'URL de connexion.
- Dans l'environnement de production, définissez `DATABASE_URL` sur cette URL.

Fonctionnalités supplémentaires

- Validation côté serveur et client pour les champs `members` et `cotisations`.
- Pagination pour lister les cotisations: `GET /api/cotisations?page=1&limit=20` retourne `{ data, page, limit, total }`.
- Export CSV: `GET /api/cotisations/export` (optionnel `?member_id=...`) télécharge un fichier `cotisations.csv`.
