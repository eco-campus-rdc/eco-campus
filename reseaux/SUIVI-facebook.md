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
   **4 déc., FB_PAGE_TOKEN corrigé : test OK.** La variable contient un jeton **utilisateur** (210 car., préfixe « EAG »),
   `/me` → Gedeon Nkuli. Jeton de Page obtenu via `/me/accounts` (en mémoire seulement). Page : Éco-Campus RDC,
   **1 abonné** (followers_count = fan_count = 1). Statistiques : read_insights fonctionne (page_post_engagements et
   page_daily_follows_unique = 0 les 2 et 3 déc.) ; page_impressions_unique est refusée (« not a valid insights metric », v21).
2. Série de la semaine du 7 déc. (`semaine-2026-12-07.md`) : lot validé par Gédéon le 4 déc. ; **programmée le 4 déc.** (published=false) :

   | Post | Heure de Kinshasa | ID |
   |---|---|---|
   | 2 — clôture SYSCOHADA (photo) | lun. 7 déc., 18 h 30 | 1396850606853991_122096744931575634 |
   | 3 — calendrier fiscal 2027 (photo) | mer. 9 déc., 18 h 30 | 1396850606853991_122096744973575634 |
   | 4 — vidéo TVA + miniature | ven. 11 déc., 18 h 30 | vidéo 1674633687546857 (traitement en cours à l'envoi) |
   | 5 — phrasal verbs (photo) | dim. 13 déc., 17 h 00 | 1396850606853991_122096745087575634 |

   Post 5 : la ligne « (Réponse attendue : back up…) » n'a pas été publiée (note interne) ; épingler la réponse
   en commentaire le lundi 14 déc. Vérifiés via `/scheduled_posts` (photos) et `GET /{video-id}`.
   À faire : révoquer le jeton exposé et remplacer/supprimer FB_PAGE_TOKEN.
   Préparer la série de la semaine (lundi comptabilité/finance, mercredi droit/fiscalité, vendredi extrait vidéo
   d'un diaporama, dimanche anglais/compétences), la faire valider, puis publier ou programmer
   (`POST /{page-id}/photos` avec `published=false` + `scheduled_publish_time`).

## 8 décembre 2026 : publication « Semaine découverte » (visuel)
- Accord explicite de Gédéon le 8 déc. Publiée à 15 h 51 UTC (16 h 51 à Kinshasa), photo + texte (`post-decouverte-texte.md`).
- ID 1396850606853991_122099930559575634 — https://www.facebook.com/122098883799575634/posts/122099930559575634
- À booster par Gédéon : bouton S'inscrire, RDC 18–45 ans, 5 jours à 3 $/jour, catégorie Emploi désactivée.
- Ancien boost de la publication du 4 déc. : inactif depuis le 8 déc. 05 h 41 UTC (≈ 6 $, > 14 700 impressions).
- **Boost créé par Gédéon le 8 déc. (≈ 16 h 49 UTC)** : objectif « visites du site », bouton S'inscrire → ecocampus-rdc.com,
  RDC 18 ans et +, 3 $/jour × 5 jours = 15 USD, fin le 13 déc., Visa ···· 4582. Campagne 120252656907210561.
- **Approuvé par Meta le 8 déc. à 17 h 08 UTC** (mail « Votre publicité a été approuvée »).
  Remarque : `promotion_status` de l'API Page restait « inactive » à 17 h 32 UTC ; ce champ ne reflète pas fiablement la diffusion,
  se fier aux mails Meta et à l'Espace Pubs (l'app n'a pas ads_read).
- 8 déc. 19 h 30 UTC : portée affichée encore 0 mais solde dû qui monte (0,66 → 0,69 $) : le boost dépense, statistiques en retard.
  Gédéon a ajouté **15 $ de fonds prépayés** (Visa ···· 4582, accepté) pour éviter les refus de carte au seuil de 2 $.
- **9 déc. 08 h UTC — le boost diffuse** : publication boostée 4 597 vues, 16 clics dont 11 clics sur le lien (0 la veille à 19 h UTC).
  Page : 11 368 vues le 8 déc. (6 778 le 7), 108 interactions, 5 nouveaux abonnés le 8 déc. Aucun refus de paiement ni rejet depuis l'approbation.
