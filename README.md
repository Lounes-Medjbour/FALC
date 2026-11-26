# ClairFALC — Traducteur de textes en Facile À Lire et à Comprendre (FALC)

Application web accessible conçue pour aider les personnes ayant des troubles cognitifs (dyslexie, TDAH, troubles de l'attention ou difficultés de lecture) à comprendre des textes complexes (courriers administratifs, notices médicales, contrats).

## Fonctionnalités principales

- **Simplification automatique selon les règles FALC :** découpage en phrases courtes (10 à 15 mots), une seule idée par phrase, vocabulaire courant, extraction des actions concrètes à réaliser et lexique des mots difficiles.
- **Confort de lecture personnalisable (persistant en base) :**
  - Trois tailles de police (`Normale`, `Grande`, `Très grande`).
  - Police adaptée à la dyslexie avec espacement élargi des lettres et des mots.
  - Mode contraste élevé (fond noir / texte jaune) pour limiter la fatigue visuelle.
- **Synthèse vocale intégrée (0 €) :** lecture audio du texte simplifié via l'API native du navigateur (`Web Speech API`).
- **Authentification sécurisée & Historique :** création de compte, connexion par token JWT et sauvegarde des documents simplifiés dans MongoDB.

## Stack technique

- **Backend :** Node.js, Express.js
- **Base de données :** MongoDB & Mongoose
- **Sécurité :** JSON Web Token (`jsonwebtoken`), hachage des mots de passe (`bcryptjs`)
- **Intelligence Artificielle :** API Groq (`openai/gpt-oss-120b` avec sortie JSON structurée)
- **Frontend :** HTML5 sémantique, CSS3 (variables dynamiques d'accessibilité), JavaScript Vanilla + Web Speech API

## Architecture du projet

```text
traducteur-falc/
├── middleware/
│   └── authMiddleware.js   # Vérification du token JWT sur les routes privées
├── models/
│   ├── Document.js         # Schéma MongoDB des textes simplifiés, actions et lexique
│   └── User.js             # Schéma utilisateur + préférences d'accessibilité
├── public/
│   ├── app.js              # Logique frontend, appels API et synthèse vocale
│   ├── index.html          # Interface accessible (ARIA, balises sémantiques)
│   └── style.css           # Thèmes visuels (taille, dyslexie, contraste élevé)
├── routes/
│   ├── authRoutes.js       # Inscription, connexion et mise à jour des préférences
│   └── falcRoutes.js       # Traduction FALC, consultation et suppression d'historique
├── services/
│   └── falcService.js      # Prompt système FALC et communication avec l'API Groq
├── .env.example            # Modèle des variables d'environnement requises
├── .gitignore
├── package.json
└── server.js               # Point d'entrée du serveur Express
```

## Installation et lancement en local

### 1. Prérequis
- **Node.js** (v18 ou supérieur)
- **MongoDB** installé en local (ou un cluster MongoDB Atlas)
- Une clé API gratuite **Groq** (`console.groq.com`)

### 2. Installation des dépendances
```bash
npm install
```

### 3. Configuration de l'environnement
Copiez le fichier `.env.example` en `.env` et renseignez vos propres clés :
```bash
cp .env.example .env
```

Contenu attendu dans `.env` :
```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/falc_app
JWT_SECRET=votre_phrase_secrete_jwt
GROQ_API_KEY=gsk_votre_cle_api_groq
```

### 4. Démarrer l'application
```bash
node server.js
```
Ouvrez ensuite votre navigateur à l'adresse : **`http://localhost:3000`**

## Endpoints de l'API REST

| Méthode | Route | Accès | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Création d'un compte utilisateur |
| `POST` | `/api/auth/login` | Public | Connexion et récupération du token JWT |
| `PUT` | `/api/auth/preferences` | Privé (JWT) | Sauvegarde des réglages visuels (police, taille, contraste) |
| `POST` | `/api/falc/translate` | Privé (JWT) | Traduit un texte en FALC et l'enregistre dans l'historique |
| `GET` | `/api/falc/history` | Privé (JWT) | Récupère tous les documents simplifiés de l'utilisateur |
| `DELETE` | `/api/falc/:id` | Privé (JWT) | Supprime un document de l'historique |