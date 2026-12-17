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

## 14 décembre 2026 : bilan de la Semaine découverte et du boost
Sources : Graph API (`/insights`, jeton de Page dérivé de FB_PAGE_TOKEN, non affiché), reçus Meta (Gmail, 8–14 déc.).
Inscriptions et abonnements : Firestore non lisible depuis la session, chiffres à compléter par Gédéon (Pilotage › Statistiques).

**Publication boostée** (1396850606853991_122099930559575634, publiée le 8 déc. 15 h 51 UTC)

| Indicateur | Valeur |
|---|---|
| Vues (post_media_view) | 48 200 |
| Clics totaux | 211 |
| dont clics sur le lien (S'inscrire → ecocampus-rdc.com) | 164 |
| Réactions | 5 J'aime |

**Page, 7–13 déc.**

| | 7 | 8 | 9 | 10 | 11 | 12 | 13 | Total |
|---|---|---|---|---|---|---|---|---|
| Vues (page_media_view) | 6 778 | 11 368 | 13 787 | **27 380** | 8 089 | 6 242 | 6 003 | 79 647 |
| Interactions | 140 | 108 | 118 | 56 | 45 | 53 | 52 | 572 |
| Nouveaux abonnés | 1 | 5 | 0 | 0 | 0 | 1 | 0 | 7 |

Abonnés : 3 → **9**. Publications non boostées de la semaine : 9 à 32 vues chacune (calendrier fiscal 9, vidéo TVA 32).

**Dépense réelle (reçus Meta, solde prépayé de 15 $ ajouté le 8 déc. 19 h 30 UTC)**

| Reçu | Semaine découverte | Ancienne pub (post « en ligne ») | Total |
|---|---|---|---|
| 8 déc. 23 h 30 | 0,59 $ | 1,41 $ | 2,00 $ |
| 9 déc. 12 h 44 / 12 h 46 / 23 h 50 | 0,97 $ | 1,05 $ | 2,02 $ |
| 10 déc. 08 h 37 / 08 h 39 | 2,57 $ | 0,52 $ | 3,09 $ |
| 11 déc. (période 10 déc.) | 3,32 $ | — | 3,32 $ |
| 12 déc. (période 11 déc.) | 3,60 $ | — | 3,60 $ |
| 13 déc. (période 12 déc.) | 0,97 $ | — | 0,97 $ |
| **Total** | **12,02 $** | **2,98 $** | **15,00 $** |

- Aucun mail de refus ni de rejet ; pas encore de reçu pour le 13 déc. (dernier jour) au 14 déc. 08 h UTC.
- Le solde prépayé de 15 $ a été entièrement consommé, dont **≈ 3 $ par l'ancienne campagne** (post du 4 déc.),
  restée active jusqu'au 10 déc. La baisse du 12 déc. (0,97 $) correspond à l'épuisement du solde : le boost a
  probablement été bridé les deux derniers jours.

**Coûts unitaires (Semaine découverte)**
- Coût par clic sur le lien : 12,02 / 164 ≈ **0,073 $** (≈ 0,057 $ par clic, tous clics confondus).
- Coût pour 1 000 vues : 12,02 / 48,2 ≈ **0,25 $**.
- Coût par inscrit Facebook et conversions « 1 mois offert » : **à calculer** dès réception des chiffres
  (Pilotage › Statistiques › Nouveaux inscrits, origine Facebook, 8–13 déc. ; base : 159 inscrits le 9 déc. au matin).

**Recommandations pour le prochain boost**
1. Avant de lancer : vérifier dans l'Espace Pubs qu'**aucune autre campagne** n'est active (≈ 20 % du budget perdu cette fois).
2. Approvisionner le solde prépayé du **budget total + 1 $** pour éviter l'arrêt en fin de période.
3. Garder l'objectif « visites du site » + bouton S'inscrire : le coût au clic (0,07 $) est bon pour la RDC.
4. Lien suivi `https://ecocampus-rdc.com/?src=facebook` dans le bouton, pour mesurer l'origine des inscrits.
5. Cibler plus étroit (professionnels comptabilité/finance, 22–45 ans, Kinshasa + Lubumbashi + Goma) : le volume de clics
   est là, il faut maintenant améliorer la conversion en inscrits.
6. Le pic du 10 déc. (27 380 vues) montre que Meta concentre la diffusion en milieu de campagne : prévoir 5 jours minimum.
7. La portée organique reste quasi nulle (< 35 vues/post) : alterner une publication boostée par semaine avec les posts
   gratuits, qui servent surtout à nourrir la Page pour les visiteurs venus de la pub.

## 16 décembre 2026 : offre « 15 jours d'accès » et nouveau boost (en préparation)
Objectif de Gédéon : passer d'environ 170 inscrits à au moins 200.
- **Offre** : 15 jours d'accès complet (14 jours au départ, porté à 15 par Gédéon le 17 déc.) pour toute inscription du 17 au 31 décembre inclus, et pour les inscrits actuels non abonnés
  à partir du 17 décembre (choix de Gédéon le 16 déc.). Réglage : Administration › Essai et parrainage › Offre limitée, case
  « Ouvrir aussi l'offre aux inscrits actuels » cochée. Les comptes créés pendant l'offre gardent leurs 15 jours après le 31.
  L'offre s'affiche sur l'accueil et à l'inscription.
- **Publication** : visuel `eco-campus-post-offre-15-jours.png`, texte `post-offre-15-jours-texte.md` (17 parcours, nouveau : La paie en RDC).
  Rien n'est publié sans l'accord de Gédéon sur ce texte.
- **Boost** (budget fixé par Gédéon : 10 $, payé par lui dans Meta) : objectif « visites du site », bouton S'inscrire →
  `https://ecocampus-rdc.com/?src=facebook`, 2 $/jour × 5 jours (17–21 déc.), solde prépayé 11 $.
  Audience : RDC (Kinshasa + Lubumbashi + Goma), 20–45 ans, centres d'intérêt comptabilité, finance, banque, fiscalité, études supérieures.
  Placements : Facebook seulement (Instagram et Messenger décochés), choix de Gédéon le 16 déc.
  Avant de lancer : vérifier qu'aucune autre campagne n'est active.
- **Estimation** (base 8–13 déc. : 0,073 $ par clic sur le lien) : 120 à 140 clics ; avec 6 à 8 % de clics transformés en inscriptions,
  8 à 12 nouveaux inscrits. Le reste vers 200 dépend du partage (WhatsApp, parrainage). Estimation seulement : Meta ne garantit
  ni la portée ni les clics, surtout pendant les fêtes.
