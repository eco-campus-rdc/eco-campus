// Vérification de l'adresse e-mail (vérification souple).
// L'apprenant inscrit par e-mail et mot de passe entre tout de suite (essai compris) ; la confirmation de son adresse
// est exigée seulement pour ce qui engage : la demande d'accès payant (le code d'accès part par e-mail) et la
// délivrance des attestations. Google et Facebook garantissent l'adresse du compte : elle est tenue pour vérifiée.
// Fichier partagé par l'application (src/App.jsx) et le serveur (api/verifmail.js, api/attestation.js).

const FOURNISSEURS_SURS = ["google.com", "facebook.com"];
const DELAI_RENVOI_MS = 60 * 1000;

// user : utilisateur Firebase (application) ou fiche renvoyée par admin.auth().getUser() (serveur) : mêmes champs
function mailVerifie(user) {
  if (!user) return false;
  if (user.emailVerified === true) return true;
  return (user.providerData || []).some(p => p && FOURNISSEURS_SURS.includes(p.providerId));
}

// Adresse de retour du lien de confirmation : l'application, qui reconnaît ?mailverifie=1
function lienRetour(siteUrl) {
  return `${String(siteUrl || "").replace(/\/+$/, "")}/?mailverifie=1`;
}

// Secondes avant de pouvoir renvoyer le lien (0 : renvoi possible)
function attenteRenvoi(dernierEnvoi, maintenant) {
  if (!dernierEnvoi) return 0;
  return Math.max(0, Math.ceil((dernierEnvoi + DELAI_RENVOI_MS - maintenant) / 1000));
}

function messageErreurEnvoi(code) {
  if (code === "auth/too-many-requests") return "Trop de demandes : patientez quelques minutes avant de renvoyer le lien.";
  if (code === "auth/network-request-failed") return "Pas de connexion internet : réessayez.";
  if (code === "auth/user-token-expired" || code === "auth/requires-recent-login") return "Session expirée : reconnectez-vous, puis renvoyez le lien.";
  return "Envoi impossible pour le moment. Réessayez dans quelques minutes.";
}

const RAISON_NON_VERIFIE = "Confirmez d'abord votre adresse e-mail : ouvrez le lien reçu à l'inscription (regardez aussi dans les spams) ou renvoyez-le depuis le bandeau de l'accueil.";

module.exports = { FOURNISSEURS_SURS, DELAI_RENVOI_MS, mailVerifie, lienRetour, attenteRenvoi, messageErreurEnvoi, RAISON_NON_VERIFIE };
