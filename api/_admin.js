// Initialisation commune de firebase-admin pour les fonctions serveur (fichier ignoré par le routage Vercel : préfixe « _ »).
// - Sur Vercel : clé de compte de service dans la variable d'environnement FIREBASE_SERVICE_ACCOUNT.
// - Sur Firebase (Cloud Functions, via functions/index.js) : identifiants par défaut du projet, aucune clé à fournir.
const admin = require("firebase-admin");

// Stockage du projet : le nom « firebasestorage.app » (celui de l'application, src/App.jsx). Le nom par défaut que
// Firebase donne aux fonctions (« …appspot.com ») n'existe pas dans ce projet : voix HD et sauvegardes y échouaient.
const BUCKET = process.env.FIREBASE_STORAGE_BUCKET || "access-plus-consulting.firebasestorage.app";

const surGoogleCloud = () => !!(process.env.K_SERVICE || process.env.FUNCTION_TARGET || process.env.FIREBASE_CONFIG);
const configure = () => !!process.env.FIREBASE_SERVICE_ACCOUNT || surGoogleCloud();

function init() {
  if (admin.apps.length) return true;
  const brut = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (brut) { admin.initializeApp({ credential: admin.credential.cert(JSON.parse(brut)), storageBucket: BUCKET }); return true; }
  if (surGoogleCloud()) { admin.initializeApp({ storageBucket: BUCKET }); return true; }
  return false;
}

module.exports = { admin, init, configure, BUCKET };
