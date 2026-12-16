# Gestion Hôpital

Application web de gestion hospitalière (patients, médecins, consultations, prescriptions, utilisateurs) développée avec **React** (Vite) et **Node.js / Express / MySQL**.

**Présenté par :** CUPIDON Smaly Fabrice · DELNÉ Ridley Nalens · DOLNÉ Emanuela · FORTUNAT Naïvelande · JEAN LOUIS Stéphane Richeca

---

## Fonctionnalités

- Gestion CRUD des **patients**, **médecins**, **consultations**, **prescriptions** et **utilisateurs**
- Page d'accueil et **page de connexion**
- **Authentification JWT** et **mots de passe hachés** avec bcrypt
- **Autorisation par rôle** (Administrateur, Medecin, Secretaire)
- **Recherche** et **tri** sur toutes les listes
- Page **profil** permettant à chaque utilisateur de changer son propre mot de passe
- Validation côté serveur sur toutes les routes d'écriture

## Pré-requis

- **Node.js** version 18 ou supérieure ([télécharger](https://nodejs.org))
- **XAMPP** (Apache + MySQL) ou toute installation locale de MySQL / MariaDB
- **Git** pour cloner le dépôt

## Installation en cinq étapes

### 1. Cloner le dépôt

```bash
git clone https://github.com/VOTRE_PSEUDO/react_final.git
cd react_final
```

### 2. Préparer la base de données

1. Démarrer **Apache** et **MySQL** depuis le panneau XAMPP.
2. Ouvrir **phpMyAdmin** (http://localhost/phpmyadmin).
3. Créer une base vide nommée `gestion_hopital` (encodage `utf8mb4_general_ci`).
4. Sélectionner cette base, puis cliquer l'onglet **Importer**.
5. Choisir le fichier `backend/gestion_hopital.sql` et cliquer **Exécuter**.

La base contient alors les cinq tables, dix patients de démonstration, cinq médecins, quinze consultations avec leurs prescriptions et trois comptes utilisateurs.

### 3. Configurer la connexion MySQL (facultatif)

Les paramètres par défaut conviennent à une installation XAMPP standard (`host = localhost`, `user = root`, `password = ""`). Si votre serveur MySQL utilise d'autres identifiants, copiez le fichier d'exemple et modifiez-le :

```bash
cd backend
cp .env.example .env
```

Puis éditez `.env` pour y mettre vos valeurs.

### 4. Installer les dépendances

```bash
cd backend
npm install
cd ../frontend
npm install
```

### 5. Démarrer les deux serveurs

Dans un **premier** terminal :

```bash
cd backend
npm start
```

Dans un **second** terminal :

```bash
cd frontend
npm run dev
```

Puis ouvrir **http://localhost:5173** dans un navigateur.

## Comptes de démonstration

| Nom d'utilisateur | Mot de passe     | Rôle            |
|-------------------|------------------|-----------------|
| `admin`           | `admin123`       | Administrateur  |
| `med`             | `medecin123`     | Medecin         |
| `secretaire`      | `secretaire123`  | Secretaire      |

Chaque rôle a des droits différents :

| Ressource     | Lecture                | Écriture / Suppression          |
|---------------|------------------------|---------------------------------|
| Patients      | Tous les connectés     | Administrateur, Medecin, Secretaire |
| Médecins      | Tous les connectés     | Administrateur                  |
| Consultations | Tous les connectés     | Administrateur, Medecin         |
| Prescriptions | Tous les connectés     | Administrateur, Medecin         |
| Utilisateurs  | Administrateur uniquement | Administrateur              |

Chaque utilisateur peut, depuis la page **Profil**, changer son propre mot de passe.

## Structure du projet

```
react_final/
├── backend/
│   ├── db.js                 # connexion MySQL (lit .env si présent)
│   ├── index.js              # point d'entrée Express
│   ├── gestion_hopital.sql   # schéma + données de démonstration
│   ├── middleware/
│   │   └── auth.js           # vérification JWT + contrôle de rôle
│   ├── validators.js         # validation serveur des entrées
│   ├── routes/
│   │   ├── patient.js
│   │   ├── medecin.js
│   │   ├── consultation.js
│   │   ├── prescription.js
│   │   └── utilisateur.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── App.jsx
        ├── api.js            # wrapper fetch (token + 401)
        ├── useTable.js       # hook recherche + tri + pagination
        ├── droits.js         # matrice de rôles
        ├── context/          # AuthProvider, useAuth
        └── components/       # pages et composants partagés
```

## Sécurité en production

Le fichier `backend/middleware/auth.js` utilise une valeur `JWT_SECRET` par défaut, acceptable en développement. **En production**, définissez une clé propre à votre déploiement :

```bash
JWT_SECRET=une-chaine-aleatoire-longue-et-secrete node index.js
```

ou via un fichier `.env` à la racine de `backend/` (voir `.env.example`).

## Points d'API

| Méthode | Route                                     | Description                                           |
|---------|-------------------------------------------|-------------------------------------------------------|
| POST    | `/api/utilisateurs/login`                 | Connexion ; retourne `{ utilisateur, token }`         |
| PUT     | `/api/utilisateurs/moi/motpasse`          | Changer son propre mot de passe (connecté)            |
| GET/POST/PUT/DELETE | `/api/patients[/:id]`        | CRUD patients                                         |
| GET/POST/PUT/DELETE | `/api/medecins[/:Code_Med]`  | CRUD médecins                                         |
| GET/POST/PUT/DELETE | `/api/consultations[/:id]`   | CRUD consultations                                    |
| GET/POST/PUT/DELETE | `/api/prescriptions`         | CRUD prescriptions (identifiant composite dans body)  |
| GET/POST/PUT/DELETE | `/api/utilisateurs[/:id]`    | CRUD utilisateurs (admin uniquement)                  |

Toutes les routes (hors `/login`) nécessitent l'en-tête `Authorization: Bearer <token>`.

## Dépannage

**Le serveur se ferme immédiatement avec « Cannot find module 'bcryptjs' »**
→ Vous avez oublié `npm install` dans `backend/`.

**Le frontend affiche « Le serveur ne répond pas. »**
→ Le backend n'est pas démarré. Lancez `npm start` dans un terminal séparé.

**La connexion refuse avec « Nom d'utilisateur ou mot de passe incorrect. »**
→ Vérifiez l'orthographe. Les mots de passe par défaut sont `admin123`, `medecin123` et `secretaire123`.

**L'importation du SQL échoue avec une erreur de clé étrangère**
→ La base contient déjà d'anciennes tables incompatibles. Supprimez-les d'abord (le script commence par `DROP TABLE IF EXISTS`), ou créez une base vide avant l'import.

**phpMyAdmin indique « #1005 — Foreign key constraint is incorrectly formed »**
→ Assurez-vous que la base est créée en `utf8mb4_general_ci`, pas en `latin1`.
