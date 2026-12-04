# Page Facebook Éco-Campus RDC — état et suite

## En place (4 décembre 2026)
- Page **Éco-Campus RDC** (ID 1396850606853991) : catégories Education, Education website, Specialty School ;
  bio, lien ecocampus-rdc.com, photo de profil et couverture (dossier `reseaux/`).
- Post 1 publié (visuel `eco-campus-post1.png`, texte `post1-texte.md`).
- App Meta **Éco-Campus Publication** (ID 2920657465903571), cas d'utilisation « Tout gérer sur votre Page », publiée (Live).
  Autorisations accordées pour Éco-Campus RDC seulement : pages_show_list, pages_read_engagement,
  pages_manage_posts, read_insights (pages_manage_engagement retirée : elle exige pages_read_user_content).
- Jeton de **Page** (Type Page, Expiration Jamais) enregistré par Gédéon comme secret réseau de l'environnement
  « Finance Et Membre » : hôte graph.facebook.com, en-tête Authorization, préfixe Bearer. Jamais dans le chat ni le dépôt.
  Un premier jeton (utilisateur) exposé dans une capture a été révoqué (intégration supprimée puis recréée).

## Règle
Aucune publication sans l'accord explicite de Gédéon (post par post ou lot validé).

## À faire
1. Test en lecture seule : `curl -s "https://graph.facebook.com/v21.0/me?fields=id,name,followers_count,link"`
   (le proxy ajoute le jeton). Le 4 déc., la session en cours renvoyait encore l'erreur 2500 (« no token »).
   Les secrets ajoutés dans les réglages sont pris en compte par une nouvelle session.
   **4 déc., nouvelle session** : toujours l'erreur 2500 sur `/me` (et #200 sur `/{page-id}`), alors que le secret
   graph.facebook.com figure bien dans l'environnement. Le jeton n'arrive pas (ou arrive mal formé) : vérifier la valeur
   enregistrée (jeton seul, sans « Bearer » devant, puisque le préfixe est déjà ajouté), ou la ressaisir.
   **Diagnostic (4 déc., après ressaisie)** : un en-tête `Authorization` factice (Bearer ou OAuth) donne aussi 2500,
   alors que `?access_token=factice` donne 190 (« Cannot parse »). L'en-tête Authorization n'atteint donc pas l'API
   par ce chemin : le secret réseau par en-tête ne peut pas fonctionner tel quel. Pistes : variable d'environnement
   lue par un script qui passe `access_token` en paramètre (nouvelle session), ou programmation manuelle (Business Suite).
   **4 déc., session avec variable FB_PAGE_TOKEN** : la variable existe mais ne contient que 16 caractères
   (un jeton Meta en compte ~200 et commence par « EAA »). `/me` et `/1396850606853991` avec `access_token=`
   → erreur 190 « Cannot parse access token ». La valeur enregistrée est un texte de remplacement ou un jeton
   tronqué : coller le jeton de Page **complet** dans FB_PAGE_TOKEN (réglages de l'environnement), puis
   relancer dans une nouvelle session. Aucun post programmé, aucune statistique lue.
2. Série de la semaine du 7 déc. préparée : `semaine-2026-12-07.md` (textes, visuels, vidéo TVA). **Lot validé le 4 déc.** ; programmation bloquée tant que le jeton n'est pas reçu par l'API (2500).
   Préparer la série de la semaine (lundi comptabilité/finance, mercredi droit/fiscalité, vendredi extrait vidéo
   d'un diaporama, dimanche anglais/compétences), la faire valider, puis publier ou programmer
   (`POST /{page-id}/photos` avec `published=false` + `scheduled_publish_time`).
