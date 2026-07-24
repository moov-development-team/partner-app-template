# Moov Money Partner Mini-App Template

Ce template permet d'instancier rapidement un projet de **Mini-App partenaire** pour la plateforme **Moov Money Super App (CI)**. 

Il inclut l'intégration pré-configurée avec le SDK Moov Money, le système de routage Vue 3, la bibliothèque de composants UI mobile Vant 3, ainsi qu'un script d'empaquetage automatisé (`.zip`) pour le déploiement sur la console Moov Money (MACLE).

---

## 🚀 Technologies & Stack

- **Framework** : [Vue 3](https://vuejs.org/) (Script Setup / Composition API)
- **Tooling & Build** : [Vite 5](https://vitejs.dev/)
- **UI Component Library** : [Vant UI 3](https://vant-ui.github.io/vant/#/en-US)
- **Router** : [Vue Router 4](https://router.vuejs.org/)
- **Analytics & Telemetry** : [PostHog JS](https://posthog.com/)
- **Utility Libraries** : [Day.js](https://day.js.org/), [Core-JS](https://github.com/zloirock/core-js)

---

## 📁 Structure du Projet

```text
partner-app-template/
├── build-script/              # Scripts d'empaquetage automatique (.zip)
│   └── zip-build.js           # Script Node.js pour compresser le build dist + macle-config
├── macle-config/              # Configuration du conteneur Super App (MACLE)
│   ├── app-config.json
│   ├── project.config.json
│   └── .macle.config.json
├── public/                    # Assets statiques publics
├── src/
│   ├── assets/                # Images, icônes et styles
│   ├── components/            # Composants Vue réutilisables
│   ├── router/                # Router Vue Router 4
│   ├── sdk/                   # Intégration du SDK Moov Money Super App
│   │   ├── superApp.js        # Core SDK Super App (Auth, Payment, Navigation, Device)
│   │   ├── catalog.js         # Gestion des catalogues & produits
│   │   ├── claimService.js    # Service de réclamation & support
│   │   ├── logger.js          # Module de logs
│   │   └── analytics.js       # Télémétrie & Analytics (PostHog)
│   ├── services/              # Services API & appels réseau
│   ├── views/                 # Pages / Vues de l'application
│   ├── App.vue                # Composant Racine
│   └── main.js                # Point d'entrée JavaScript
├── .env.example               # Exemple de variables d'environnement (à dupliquer)
├── .env.development           # Variables d'environnement pour le développement / staging
├── .env.production            # Variables d'environnement pour la production
├── .gitignore                 # Exclusions Git (fichiers .env, node_modules, dist)
├── package.json
└── vite.config.js             # Configuration Vite
```

---

## ⚙️ Configuration & Installation

### 1. Prérequis
- **Node.js** `>= 18.x`
- **npm** `>= 9.x` ou **yarn** / **pnpm**

### 2. Installation des dépendances
```bash
npm install
```

### 3. Variables d'environnement
Dupliquez le fichier `.env.example` vers `.env.development` ou `.env.production` selon votre environnement :

```bash
cp .env.example .env.development
```

Remplissez les informations fournies par la console partenaire Moov Money :

```ini
# Identifiant de l'application enregistré sur la console Moov Money Super App
VITE_SUPER_APP_ID="VOTRE_SUPER_APP_ID"

# Clé de l'application côté Gateway de paiement
VITE_PAYMENT_APP_KEY="votre-cle-application-paiement"

# Identifiants de l'API Proxy Backend
VITE_API_KEY="votre-cle-api"
VITE_API_SECRET="votre-secret-api"

# URL du Proxy Backend Moov Money Super App
VITE_API_FABRIC_URL="https://votre-url-gateway.moovmoney.ci"

# Code marchand (Short Code de facturation)
VITE_PAYMENT_SHORT_CODE="0000000000"
```

---

## 🛠️ Commandes Utiles

| Commande | Description |
| :--- | :--- |
| `npm run dev` | Lance le serveur de développement local Vite (Port default: `8081`) |
| `npm run build:dev` | Génère le build de développement (`dist/`) et crée l'archive ZIP pour le staging |
| `npm run build:prod` | Génère le build optimisé de production et crée l'archive ZIP prête pour le déploiement |
| `npm run preview` | Prévisualise localement le build de production |

---

## 📦 Déploiement sur la Console Moov Money

Lors de l'exécution de `npm run build:dev` ou `npm run build:prod` :
1. Vite compile le projet dans le dossier `dist/`.
2. Le script `build-script/zip-build.js` copie les configurations `macle-config/` requises.
3. Une archive `.zip` est automatiquement générée à la racine du projet.
4. Téléversez cette archive `.zip` directement sur la console partenaire **Moov Money Super App**.

---

## 🔒 Sécurité & Bonnes Pratiques

- **Jamais de secrets dans Git** : Les fichiers `.env.development` et `.env.production` sont ignorés dans `.gitignore`. Publiez uniquement le fichier `.env.example`.
- **SDK Container** : Testez toujours les fonctionnalités liées au SDK (ex: SSO, Paiement Moov Money, Caméra/GPS) dans l'environnement du conteneur Super App ou via le Webview Moov Money.

---

## 📄 Licence

Propriété de l'équipe partenaire Moov Money. Référez-vous aux conditions d'utilisation de la plateforme Moov Money CI.
