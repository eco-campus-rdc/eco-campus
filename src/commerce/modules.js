// ══════════════════ LES DOCUMENTS COMMERCIAUX : 6 MODULES ══════════════════
// Une vente racontée de bout en bout : Mama Nsimba (Nsimba Bureautique, Kinshasa) vend 50 cartons de papier A4 à la
// Librairie Kalala (gérant Papa Kalala, comptable stagiaire Tshala) ; Djo assure la livraison. Personnages imaginaires.
// Cas chiffré suivi d'un module à l'autre (francs congolais, TVA 16 %) :
//   50 cartons × 60 000 FC = 3 000 000 FC brut ; remise 5 % → net commercial 2 850 000 FC ; escompte 2 % (paiement sous
//   8 jours) → net financier 2 793 000 FC ; TVA 16 % : 446 880 FC ; net à payer 3 239 880 FC.
//   Facture d'avoir pour retard de livraison : rabais 100 000 FC HT, TVA 16 000 FC, total 116 000 FC ; virement 3 123 880 FC.
// Sources : Acte uniforme OHADA relatif au droit commercial général (15 décembre 2010, livre VIII : la vente commerciale) ;
// Acte uniforme relatif au droit comptable et à l'information financière (AUDCIF, 26 janvier 2017) et SYSCOHADA révisé ;
// Acte uniforme relatif aux contrats de transport de marchandises par route (22 mars 2003) ; Décret n° 23/010 du
// 3 mars 2023 portant réglementation de la facture normalisée (obligation effective depuis le 1er décembre 2025).
// Chaque module : l'essentiel, caricature animée (src/commerce/Scenes.jsx), schémas, cas pratique, pièges, références,
// narration audio et QCM de 15 questions. DC1 est en accès libre.

const AUDCG = "Acte uniforme OHADA relatif au droit commercial général du 15 décembre 2010, livre VIII « La vente commerciale » (articles 234 et suivants)";
const AUDCIF = "Acte uniforme relatif au droit comptable et à l'information financière (AUDCIF) du 26 janvier 2017 et SYSCOHADA révisé";
const FACNO = "Décret n° 23/010 du 3 mars 2023 portant réglementation de la facture normalisée (obligation effective depuis le 1er décembre 2025)";

const DC1 = {
  id: "DC1", titre: "La chaîne des documents commerciaux", court: "La chaîne", ico: "route", col: "#C2410C", duree: "25 min", libre: true,
  resume: "De la demande de prix au reçu : chaque étape d'une vente laisse un document, émis par le vendeur ou par l'acheteur, qui sert de preuve, de pièce comptable et d'outil de contrôle.",
  blocs: [
    { type: "essentiel", texte: "Une vente n'est pas un simple échange de marchandises contre de l'argent : **chaque étape laisse un document**. L'acheteur demande un prix, le vendeur répond par un **devis** (ou une **facture pro forma**), l'acheteur passe un **bon de commande**, le vendeur livre avec un **bon de livraison**, l'acheteur contrôle et établit un **bon de réception**, le vendeur émet la **facture**, puis le paiement est constaté par un **reçu** ou un relevé. Ces documents ont trois rôles : **prouver** (en cas de litige), **comptabiliser** (toute écriture s'appuie sur une pièce justificative) et **contrôler** (on rapproche les documents entre eux avant de payer)." },
    { type: "schema", kind: "animation", titre: "Caricature animée : une vente, sept documents", scene: "chaine", etapes: [
      { t: 0, texte: "Papa Kalala, gérant de la Librairie Kalala, a besoin de papier. Il demande un prix à Nsimba Bureautique." },
      { t: 3, texte: "Mama Nsimba répond par un devis : 50 cartons de papier A4 à 60 000 francs congolais le carton." },
      { t: 6, texte: "D'accord sur le prix, Papa Kalala envoie un bon de commande signé : c'est lui qui s'engage." },
      { t: 9, texte: "Djo livre les cartons avec un bon de livraison, que la librairie signe après avoir compté." },
      { t: 12, texte: "Puis vient la facture, et enfin le règlement, constaté par un reçu. Chaque papier a son rôle." },
    ] },
    { type: "schema", kind: "flux", titre: "La chaîne documentaire d'une vente", etapes: [
      { op: "1", l: "Demande de prix", d: "L'acheteur décrit son besoin (quantités, qualité, délai)." },
      { op: "2", l: "Devis ou facture pro forma", d: "Émis par le vendeur : offre chiffrée, valable pour une durée limitée." },
      { op: "3", l: "Bon de commande", d: "Émis par l'acheteur : il l'engage sur les quantités, les prix et les délais." },
      { op: "4", l: "Bon de livraison", d: "Émis par le vendeur, il accompagne la marchandise ; l'acheteur le signe à la réception." },
      { op: "5", l: "Bon de réception", d: "Établi par le magasin de l'acheteur après contrôle des quantités et de la qualité." },
      { op: "6", l: "Facture", d: "Émise par le vendeur : elle fait naître la créance et la dette, et porte la TVA." },
      { op: "7", l: "Règlement et reçu", d: "Paiement, preuve du paiement, puis relevé de compte : la dette est éteinte.", fort: true },
    ] },
    { type: "schema", kind: "tableau", titre: "Qui émet quoi, et quel effet en comptabilité ?", entetes: ["Document", "Émis par", "Écriture comptable ?"], lignes: [
      ["Devis, facture pro forma", "Vendeur", "Non : c'est une offre, pas une vente"],
      ["Bon de commande", "Acheteur", "Non : c'est un engagement, suivi hors comptabilité"],
      ["Bon de livraison, bon de réception", "Vendeur / acheteur", "Non, mais ils prouvent la livraison et servent à l'inventaire et à la clôture"],
      ["Facture, facture d'avoir, note de débit", "Vendeur", "Oui : vente chez le vendeur, achat chez l'acheteur"],
      ["Reçu, avis de virement, relevé bancaire", "Vendeur / banque", "Oui : le règlement"],
    ] },
    { type: "schema", kind: "cartes", titre: "Les trois rôles des documents commerciaux", cartes: [
      { ico: "scale", t: "Prouver", d: "En cas de désaccord sur le prix, les quantités ou la date, le document écrit et signé fait foi entre commerçants." },
      { ico: "notebook", t: "Comptabiliser", d: "Toute écriture comptable s'appuie sur une pièce justificative datée, conservée pendant dix ans." },
      { ico: "shield-check", t: "Contrôler", d: "Avant de payer, on rapproche le bon de commande, le bon de réception et la facture : on ne paie que ce qui a été commandé et reçu." },
    ] },
    { type: "schema", kind: "dilemme", titre: "Cas pratique : la commande passée de vive voix", situation: "Pressé, Papa Kalala commande le papier par un simple appel téléphonique. À la livraison, Mama Nsimba facture 60 000 FC le carton ; Papa Kalala affirme qu'on lui avait annoncé 55 000 FC.", options: [
      { l: "Continuer à commander oralement, « entre gens de confiance »", pour: "Rapide, pas de formalité.", contre: "Aucune preuve du prix convenu : le litige se règle à la parole de l'un contre celle de l'autre." },
      { l: "Exiger un devis écrit puis envoyer un bon de commande signé, même par WhatsApp ou par e-mail", pour: "Le prix, les quantités et le délai sont fixés par écrit : chacun sait à quoi il s'est engagé.", contre: "Quelques minutes de plus à chaque commande." },
    ], question: "Quel document aurait évité le litige ?", piste: "Le devis accepté, puis le bon de commande qui reprend son prix : écrits, datés et signés, ils prouvent l'accord sur le prix. Un message écrit (WhatsApp, e-mail) vaut mieux que rien, à condition d'être conservé." },
    { type: "pieges", puces: [
      "Croire que le bon de livraison est une facture : il prouve la livraison, il ne réclame pas le paiement.",
      "Comptabiliser un devis ou un bon de commande : tant que rien n'est livré et facturé, il n'y a ni vente ni achat.",
      "Jeter les documents une fois la facture payée : ils servent de preuve et de pièce justificative pendant dix ans.",
      "Payer une facture sans vérifier qu'elle correspond à une commande et à une réception réelles.",
    ] },
    { type: "articles", refs: [AUDCG + " : formation du contrat de vente, obligations du vendeur (livrer) et de l'acheteur (payer et prendre livraison).", AUDCIF + " : pièces justificatives et conservation pendant dix ans (article 24)."] },
  ],
  narration: [
    "Bienvenue dans ce parcours consacré aux documents commerciaux.",
    "Retenez une idée simple : chaque étape d'une vente laisse un document.",
    "L'acheteur demande un prix, le vendeur répond par un devis ou une facture pro forma, puis l'acheteur passe un bon de commande.",
    "Le vendeur livre avec un bon de livraison, l'acheteur contrôle et établit un bon de réception, puis le vendeur émet la facture.",
    "Enfin, le paiement est constaté par un reçu, un avis de virement ou un relevé de compte.",
    "Ces documents servent à prouver, à comptabiliser et à contrôler. Seuls la facture, les avoirs et les règlements donnent lieu à une écriture comptable.",
  ],
  qcm: [
    { q: "Quel document l'acheteur émet-il pour s'engager sur une commande ?", r: ["Le bon de commande", "Le devis", "Le bon de livraison", "La facture"], b: 0, e: "Le bon de commande est émis par l'acheteur ; le devis, le bon de livraison et la facture viennent du vendeur." },
    { q: "Quel document le vendeur remet-il en réponse à une demande de prix ?", r: ["Un devis ou une facture pro forma", "Un bon de réception", "Un reçu", "Un relevé bancaire"], b: 0, e: "Le devis est une offre chiffrée, valable pour une durée limitée." },
    { q: "Quel document accompagne la marchandise lors de la livraison ?", r: ["Le bon de livraison", "Le bon de commande", "La facture pro forma", "Le devis"], b: 0, e: "Établi par le vendeur, il est signé par l'acheteur à la réception." },
    { q: "Qui établit le bon de réception ?", r: ["Le magasin de l'acheteur, après contrôle", "Le transporteur", "Le vendeur, avant l'expédition", "La banque"], b: 0, e: "C'est un document interne de l'acheteur : il constate ce qui a été réellement reçu." },
    { q: "Quel document fait naître la créance du vendeur sur l'acheteur ?", r: ["La facture", "Le devis", "Le bon de commande", "La demande de prix"], b: 0, e: "La facture constate la vente et le montant dû ; elle est comptabilisée." },
    { q: "Lequel de ces documents donne lieu à une écriture comptable ?", r: ["La facture", "Le devis", "Le bon de commande", "Le bon de livraison"], b: 0, e: "Devis, commande et livraison ne sont pas comptabilisés ; la facture l'est." },
    { q: "Quel document prouve qu'un paiement en espèces a été fait ?", r: ["Le reçu (ou quittance)", "Le bon de commande", "Le devis", "Le bon de réception"], b: 0, e: "Le reçu, daté, numéroté et signé, constate le paiement." },
    { q: "Dans l'ordre logique, après le bon de commande vient :", r: ["La livraison avec le bon de livraison", "Le devis", "La demande de prix", "Le relevé de compte"], b: 0, e: "Demande de prix, devis, bon de commande, livraison, réception, facture, règlement." },
    { q: "Quels sont les trois rôles des documents commerciaux ?", r: ["Prouver, comptabiliser, contrôler", "Décorer, classer, détruire", "Vendre, acheter, emprunter", "Calculer l'impôt, payer, voter"], b: 0, e: "Preuve en cas de litige, pièce justificative comptable, outil de contrôle interne." },
    { q: "Pendant combien de temps les pièces justificatives doivent-elles être conservées selon l'AUDCIF ?", r: ["Dix ans", "Un an", "Trois mois", "Jusqu'au paiement de la facture"], b: 0, e: "L'AUDCIF (article 24) impose de conserver les livres et les pièces justificatives pendant dix ans." },
    { q: "Avant de payer une facture fournisseur, on la rapproche :", r: ["Du bon de commande et du bon de réception", "Du devis d'un concurrent", "De la facture d'un autre client", "Du budget de l'année suivante"], b: 0, e: "On ne paie que ce qui a été commandé et effectivement reçu." },
    { q: "Une commande passée seulement par téléphone pose surtout un problème de :", r: ["Preuve du prix et des quantités convenus", "TVA", "Change", "Assurance"], b: 0, e: "Sans écrit, chacun peut contester ce qui a été convenu." },
    { q: "Le bon de livraison signé par l'acheteur prouve :", r: ["Que la marchandise a été remise", "Que la facture est payée", "Que le prix est accepté", "Que la TVA est déductible"], b: 0, e: "Il prouve la remise de la marchandise, pas le paiement." },
    { q: "Le texte OHADA qui encadre la vente commerciale est :", r: ["L'Acte uniforme relatif au droit commercial général", "L'Acte uniforme portant organisation des sûretés", "Le Code du travail", "Le Code minier"], b: 0, e: "Livre VIII de l'AUDCG du 15 décembre 2010 : la vente commerciale." },
    { q: "Dans la vente commerciale, l'obligation principale de l'acheteur est :", r: ["Payer le prix et prendre livraison", "Fabriquer la marchandise", "Transporter lui-même la marchandise", "Fixer seul le prix"], b: 0, e: "Le vendeur livre et transfère la propriété ; l'acheteur paie et prend livraison." },
  ],
};

const DC2 = {
  id: "DC2", titre: "Avant la vente : devis, facture pro forma et bon de commande", court: "Avant la vente", ico: "file-pencil", col: "#B45309", duree: "30 min",
  resume: "Rédiger et lire un devis, comprendre la facture pro forma et ses usages, passer un bon de commande qui engage, et suivre les acomptes.",
  blocs: [
    { type: "essentiel", texte: "Le **devis** est une **offre** détaillée et chiffrée du vendeur, avec une **durée de validité**. Accepté par l'acheteur (signature « bon pour accord »), il forme le contrat. La **facture pro forma** a l'apparence d'une facture, mais elle est établie **avant** la vente : elle permet à l'acheteur d'obtenir un financement, une autorisation d'importation, l'accord d'un bailleur ou de son budget. Elle ne crée **aucune créance**, n'est **pas comptabilisée** et ne permet **pas de déduire la TVA**. Le **bon de commande**, émis par l'acheteur, l'**engage** : il est numéroté, signé par une personne habilitée et reprend les prix du devis. Un **acompte** versé avant la livraison se suit dans des comptes d'avances (4091 chez l'acheteur, 4191 chez le vendeur)." },
    { type: "schema", kind: "animation", titre: "Caricature animée : du devis au bon de commande", scene: "devis", etapes: [
      { t: 0, texte: "Papa Kalala demande trois devis pour comparer les prix du papier A4." },
      { t: 3.5, texte: "Le devis de Nsimba Bureautique : 60 000 francs le carton, remise de 5 %, valable 15 jours." },
      { t: 7, texte: "Papa Kalala signe « bon pour accord » : l'offre acceptée devient un contrat." },
      { t: 10, texte: "Il établit ensuite un bon de commande numéroté, avec une copie pour le magasin et une pour la comptabilité." },
    ] },
    { type: "schema", kind: "tableau", titre: "Devis, facture pro forma, bon de commande : ne pas confondre", entetes: ["", "Devis", "Facture pro forma", "Bon de commande"], lignes: [
      ["Émis par", "Vendeur", "Vendeur", "Acheteur"],
      ["Rôle", "Offre de prix détaillée", "Facture « à l'avance », pour obtenir un financement ou une autorisation", "Engagement d'achat"],
      ["Engage", "Le vendeur, pendant la durée de validité", "Personne : c'est un document d'information", "L'acheteur, dès sa signature"],
      ["Comptabilisé ?", "Non", "Non", "Non"],
      ["TVA déductible ?", "Non", "Non", "Non"],
    ] },
    { type: "schema", kind: "cartes", titre: "Ce que doit contenir un bon devis", cartes: [
      { ico: "id", t: "Les parties", d: "Identité complète du vendeur (dénomination, adresse, RCCM, numéro d'identification nationale, numéro impôt) et du client." },
      { ico: "list-details", t: "Le détail", d: "Désignation précise, quantités, prix unitaires hors taxe, réductions, TVA et total." },
      { ico: "calendar-time", t: "Les délais", d: "Date du devis, durée de validité, délai de livraison." },
      { ico: "cash", t: "Les conditions", d: "Modalités de paiement (acompte, échéance, escompte pour paiement anticipé), lieu de livraison, frais de transport." },
    ] },
    { type: "schema", kind: "flux", titre: "Le circuit d'achat chez la Librairie Kalala", etapes: [
      { op: "1", l: "Demande d'achat interne", d: "Le responsable du rayon exprime le besoin." },
      { op: "2", l: "Mise en concurrence", d: "Trois devis demandés et comparés (prix, qualité, délai, conditions de paiement)." },
      { op: "3", l: "Choix et accord", d: "Le gérant signe le devis retenu « bon pour accord »." },
      { op: "4", l: "Bon de commande numéroté", d: "Signé par une personne habilitée, il reprend les prix du devis." },
      { op: "5", l: "Diffusion", d: "Original au fournisseur, copies au magasin (pour la réception) et à la comptabilité (pour le contrôle de la facture).", fort: true },
    ] },
    { type: "schema", kind: "dilemme", titre: "Cas pratique : la pro forma « arrangée »", situation: "Une ONG cliente demande à Mama Nsimba une facture pro forma à 80 000 FC le carton au lieu de 60 000 FC : « Le bailleur financera plus, et nous partagerons la différence. »", options: [
      { l: "Accepter, puisque la pro forma « n'est pas une vraie facture »", pour: "Le client est content, la vente est assurée.", contre: "C'est un faux destiné à tromper le bailleur : complicité de fraude, risque pénal et perte de réputation." },
      { l: "Refuser et établir une pro forma au prix réel", pour: "Honnête et défendable ; l'ONG reste dans les règles de son bailleur.", contre: "Le client peut aller chez un concurrent moins scrupuleux." },
    ], question: "Pourquoi une facture pro forma doit-elle être aussi exacte qu'une facture ?", piste: "Parce que d'autres s'y fient pour décider : un bailleur, une banque, l'administration des importations. Une pro forma gonflée sert à obtenir indûment des fonds : c'est un faux, et celui qui l'établit en devient complice." },
    { type: "pieges", puces: [
      "Enregistrer une facture pro forma en comptabilité ou déduire sa TVA : elle ne constate aucune vente.",
      "Laisser un devis sans durée de validité : le vendeur pourrait être tenu par un prix devenu intenable.",
      "Accepter un bon de commande non signé ou signé par une personne non habilitée.",
      "Passer un acompte reçu en vente (701) : c'est une avance du client (4191), jusqu'à la livraison et la facture.",
    ] },
    { type: "articles", refs: [AUDCG + " : l'offre, son acceptation et la formation du contrat de vente.", AUDCIF + " : comptes 4091 Fournisseurs, avances et acomptes versés et 4191 Clients, avances et acomptes reçus."] },
  ],
  narration: [
    "Ce module se place avant la vente.",
    "Le devis est une offre détaillée et chiffrée du vendeur, valable pour une durée limitée. Accepté par l'acheteur, il forme le contrat.",
    "La facture pro forma ressemble à une facture, mais elle est établie avant la vente, pour obtenir un financement, une autorisation ou l'accord d'un bailleur.",
    "Elle ne crée aucune créance, n'est pas comptabilisée et ne permet pas de déduire la TVA. Elle doit pourtant être exacte, car d'autres s'y fient.",
    "Le bon de commande est émis par l'acheteur. Numéroté et signé par une personne habilitée, il l'engage.",
    "Enfin, un acompte versé avant la livraison se suit dans des comptes d'avances : 4091 chez l'acheteur, 4191 chez le vendeur.",
  ],
  qcm: [
    { q: "Le devis est :", r: ["Une offre chiffrée du vendeur, valable pour une durée limitée", "Un engagement d'achat du client", "Une preuve de paiement", "Une écriture comptable"], b: 0, e: "Accepté, il forme le contrat de vente." },
    { q: "Que signifie la mention « bon pour accord » signée sur un devis ?", r: ["Que le client accepte l'offre", "Que le vendeur a été payé", "Que la marchandise est livrée", "Que la TVA est récupérable"], b: 0, e: "La signature du client vaut acceptation : l'offre devient un contrat." },
    { q: "À quoi sert principalement une facture pro forma ?", r: ["À obtenir un financement, une autorisation ou l'accord d'un bailleur avant l'achat", "À réclamer le paiement après la livraison", "À constater un retour de marchandises", "À déclarer la TVA"], b: 0, e: "Elle présente à l'avance ce que sera la facture." },
    { q: "Une facture pro forma est-elle comptabilisée ?", r: ["Non, elle ne constate aucune vente", "Oui, en 701", "Oui, en 411", "Oui, en 4452"], b: 0, e: "Aucune créance ni dette n'existe tant que la vente n'est pas réalisée." },
    { q: "L'acheteur peut-il déduire la TVA figurant sur une facture pro forma ?", r: ["Non", "Oui, toujours", "Oui, si elle est signée", "Oui, si elle est en dollars"], b: 0, e: "La déduction exige une vraie facture (normalisée), pas un document préalable." },
    { q: "Qui émet le bon de commande ?", r: ["L'acheteur", "Le vendeur", "Le transporteur", "La banque"], b: 0, e: "Le bon de commande engage l'acheteur." },
    { q: "Pourquoi le bon de commande doit-il être numéroté ?", r: ["Pour le suivre et le rapprocher plus tard de la réception et de la facture", "Pour calculer la TVA", "Pour obtenir un escompte", "Parce que la loi interdit les commandes orales"], b: 0, e: "La numérotation permet le suivi et le contrôle des commandes." },
    { q: "Pourquoi envoie-t-on une copie du bon de commande au magasin ?", r: ["Pour qu'il contrôle la livraison à la réception", "Pour qu'il paie le fournisseur", "Pour qu'il établisse la facture", "Pour qu'il calcule la TVA"], b: 0, e: "Le magasin compare ce qui arrive à ce qui a été commandé." },
    { q: "Un devis sans durée de validité expose surtout le vendeur à :", r: ["Être tenu par un prix devenu trop bas", "Payer plus de TVA", "Perdre son RCCM", "Une amende douanière"], b: 0, e: "La durée de validité limite l'engagement du vendeur dans le temps." },
    { q: "Chez le vendeur, un acompte reçu avant la livraison s'enregistre au crédit du compte :", r: ["4191 Clients, avances et acomptes reçus", "701 Ventes de marchandises", "601 Achats de marchandises", "4452 TVA récupérable"], b: 0, e: "C'est une dette envers le client jusqu'à la livraison et la facture." },
    { q: "Chez l'acheteur, un acompte versé au fournisseur s'enregistre au débit du compte :", r: ["4091 Fournisseurs, avances et acomptes versés", "601 Achats de marchandises", "411 Clients", "773 Escomptes obtenus"], b: 0, e: "C'est une créance sur le fournisseur jusqu'à la réception de la facture." },
    { q: "Une pro forma gonflée pour obtenir davantage de financement d'un bailleur est :", r: ["Un faux qui rend son auteur complice de fraude", "Une pratique commerciale normale", "Un simple arrondi", "Une remise commerciale"], b: 0, e: "D'autres s'y fient pour décider : elle doit être exacte." },
    { q: "Pour comparer des fournisseurs, une bonne pratique d'achat consiste à :", r: ["Demander plusieurs devis et les comparer", "Commander chez le premier venu", "Payer d'avance sans devis", "Accepter une pro forma sans prix"], b: 0, e: "La mise en concurrence protège l'entreprise et limite les abus." },
    { q: "Qui doit signer le bon de commande ?", r: ["Une personne habilitée par l'entreprise acheteuse", "N'importe quel employé du vendeur", "Le transporteur", "Le client final du revendeur"], b: 0, e: "Une signature non habilitée peut rendre l'engagement contestable." },
    { q: "Le devis doit indiquer les prix :", r: ["Hors taxe, avec les réductions, la TVA et le total", "Uniquement toutes taxes comprises, sans détail", "Sans quantités", "En nombre de cartons seulement"], b: 0, e: "Le détail permet au client de vérifier et de comparer." },
  ],
};

const DC3 = {
  id: "DC3", titre: "La livraison : bon de livraison, bon de réception et lettre de voiture", court: "La livraison", ico: "truck-delivery", col: "#0E7490", duree: "25 min",
  resume: "Livrer, contrôler, émettre des réserves, établir le bon de réception, faire appel à un transporteur, et traiter les livraisons non encore facturées à la clôture.",
  blocs: [
    { type: "essentiel", texte: "Le **bon de livraison** (BL), établi par le vendeur, accompagne la marchandise : il liste les articles et les quantités livrées. L'acheteur le **signe à la réception**, après avoir **compté et contrôlé**. S'il constate un manquant ou une avarie, il l'écrit **sur le bon de livraison** : ce sont les **réserves**, précises, datées et signées. Le magasin de l'acheteur établit ensuite le **bon de réception** (BR), document interne qui constate ce qui est réellement entré en stock. Si un **transporteur** intervient, une **lettre de voiture** constate le contrat de transport. À la clôture de l'exercice, une marchandise **reçue mais pas encore facturée** se constate en **408 Fournisseurs, factures non parvenues** chez l'acheteur, et en **418 Clients, produits à recevoir** chez le vendeur." },
    { type: "schema", kind: "animation", titre: "Caricature animée : le jour de la livraison", scene: "livraison", etapes: [
      { t: 0, texte: "Djo arrive avec le camion : 50 cartons de papier et le bon de livraison de Nsimba Bureautique." },
      { t: 3.5, texte: "Tshala, la comptable stagiaire, compte les cartons au lieu de signer les yeux fermés." },
      { t: 7, texte: "Deux cartons sont mouillés : elle l'écrit sur le bon de livraison avant de signer. Ce sont les réserves." },
      { t: 10.5, texte: "Le magasin établit le bon de réception : 48 cartons en bon état, 2 à remplacer. Djo les rapporte le lendemain." },
    ] },
    { type: "schema", kind: "tableau", titre: "Bon de livraison, bon de réception, lettre de voiture", entetes: ["", "Bon de livraison", "Bon de réception", "Lettre de voiture"], lignes: [
      ["Établi par", "Le vendeur", "Le magasin de l'acheteur", "L'expéditeur et le transporteur"],
      ["Contenu", "Articles et quantités livrés, référence de la commande", "Quantités reçues, état, écarts avec la commande", "Marchandise, expéditeur, destinataire, lieu de livraison"],
      ["Prouve", "La remise de la marchandise (signature du client)", "Ce qui est réellement entré en stock", "Le contrat de transport et la prise en charge par le transporteur"],
      ["Exemplaires", "Un pour le client, un signé pour le vendeur", "Magasin, comptabilité", "Expéditeur, transporteur, destinataire"],
    ] },
    { type: "schema", kind: "flux", titre: "Réceptionner correctement une livraison", etapes: [
      { op: "1", l: "Comparer au bon de commande", d: "Bons articles, bonnes références, bonnes quantités ?" },
      { op: "2", l: "Compter et inspecter", d: "Colis abîmés, mouillés, ouverts ? Dates de péremption ?" },
      { op: "3", l: "Écrire les réserves sur le bon de livraison", d: "Précises (« 2 cartons mouillés »), datées et signées ; pas de formule vague." },
      { op: "4", l: "Signer et garder un exemplaire", d: "La signature reconnaît ce qui a été reçu, avec les réserves." },
      { op: "5", l: "Établir le bon de réception", d: "Il alimente le stock et sera rapproché de la facture.", fort: true },
    ] },
    { type: "schema", kind: "cartes", titre: "Situations fréquentes", cartes: [
      { ico: "package", t: "Livraison partielle", d: "Le bon de livraison n'indique que ce qui est livré ; le reliquat fera l'objet d'une autre livraison et d'un autre bon." },
      { ico: "alert-triangle", t: "Marchandise abîmée", d: "Réserves écrites à la réception, puis remplacement, retour ou facture d'avoir." },
      { ico: "truck", t: "Transporteur indépendant", d: "Les réserves sont aussi adressées au transporteur, sur la lettre de voiture, le plus vite possible." },
      { ico: "calendar-due", t: "Clôture de l'exercice", d: "Reçu mais non facturé : 408 chez l'acheteur ; livré mais non facturé : 418 chez le vendeur." },
    ] },
    { type: "schema", kind: "dilemme", titre: "Cas pratique : le livreur pressé", situation: "Djo a encore cinq livraisons. Il tend le bon de livraison à Tshala : « Signe vite, tout est là, je suis en retard ! »", options: [
      { l: "Signer sans compter, pour ne pas le retarder", pour: "Rapide et aimable.", contre: "La signature reconnaît la livraison complète et en bon état : un manquant découvert plus tard sera difficile à prouver." },
      { l: "Compter, inspecter, puis signer avec des réserves s'il le faut", pour: "La librairie ne paie que ce qu'elle a reçu ; le vendeur sait tout de suite ce qu'il doit remplacer.", contre: "Quelques minutes de plus pour Djo." },
    ], question: "Que vaut une réserve écrite « sous réserve de vérification » ?", piste: "Presque rien : une réserve doit être précise (nombre de colis manquants ou abîmés, nature du dommage). Mieux vaut compter tout de suite et écrire exactement ce qui ne va pas." },
    { type: "pieges", puces: [
      "Signer le bon de livraison sans compter ni inspecter la marchandise.",
      "Écrire des réserves vagues (« sous réserve de contrôle ») au lieu de décrire précisément le problème.",
      "Confondre le bon de livraison, émis par le vendeur, et le bon de réception, établi par l'acheteur.",
      "À la clôture, oublier une marchandise reçue dont la facture n'est pas arrivée : charge et dette sont alors sous-évaluées (408).",
    ] },
    { type: "articles", refs: [AUDCG + " : obligation de livraison du vendeur, prise de livraison et contrôle de la marchandise par l'acheteur.", "Acte uniforme OHADA relatif aux contrats de transport de marchandises par route du 22 mars 2003 : la lettre de voiture et les réserves au transporteur.", AUDCIF + " : comptes 408 Fournisseurs, factures non parvenues et 418 Clients, produits à recevoir."] },
  ],
  narration: [
    "Ce module suit le jour de la livraison.",
    "Le bon de livraison, établi par le vendeur, accompagne la marchandise. L'acheteur le signe à la réception, après avoir compté et contrôlé.",
    "S'il manque des colis ou si certains sont abîmés, il l'écrit sur le bon de livraison, de façon précise, datée et signée : ce sont les réserves.",
    "Le magasin de l'acheteur établit ensuite le bon de réception, qui constate ce qui est réellement entré en stock.",
    "Si un transporteur intervient, la lettre de voiture constate le contrat de transport, et les réserves lui sont aussi adressées.",
    "À la clôture, une marchandise reçue mais pas encore facturée se constate en 408 chez l'acheteur, et en 418 chez le vendeur.",
  ],
  qcm: [
    { q: "Qui établit le bon de livraison ?", r: ["Le vendeur", "L'acheteur", "La banque", "L'administration des impôts"], b: 0, e: "Il accompagne la marchandise et est signé par l'acheteur." },
    { q: "Que fait l'acheteur avant de signer le bon de livraison ?", r: ["Il compte et inspecte la marchandise", "Il paie la facture", "Il établit un devis", "Il calcule l'escompte"], b: 0, e: "La signature reconnaît ce qui a été reçu." },
    { q: "Les réserves à la livraison doivent être :", r: ["Précises, datées et signées, écrites sur le bon de livraison", "Orales, pour ne pas vexer le livreur", "Vagues, du type « sous réserve de contrôle »", "Envoyées six mois plus tard"], b: 0, e: "Une réserve vague n'a presque aucune valeur de preuve." },
    { q: "Le bon de réception est :", r: ["Un document interne de l'acheteur qui constate ce qui est entré en stock", "Une facture du transporteur", "Un devis du vendeur", "Un relevé bancaire"], b: 0, e: "Il sera rapproché du bon de commande et de la facture." },
    { q: "Quel document constate le contrat de transport par route ?", r: ["La lettre de voiture", "Le bon de commande", "La facture pro forma", "Le reçu"], b: 0, e: "Acte uniforme OHADA relatif aux contrats de transport de marchandises par route (2003)." },
    { q: "En cas de livraison partielle, le bon de livraison indique :", r: ["Uniquement les quantités réellement livrées", "Les quantités commandées, même non livrées", "Le prix total de la commande", "Rien de particulier"], b: 0, e: "Le reliquat fera l'objet d'une autre livraison." },
    { q: "Deux cartons arrivent mouillés. La bonne réaction est :", r: ["Écrire « 2 cartons mouillés » sur le bon de livraison avant de signer", "Signer sans rien dire et téléphoner plus tard", "Refuser toute la livraison sans explication", "Jeter les cartons"], b: 0, e: "La réserve précise permet d'obtenir le remplacement ou un avoir." },
    { q: "Signer le bon de livraison sans réserve revient à reconnaître :", r: ["Une livraison complète et en bon état", "Le paiement de la facture", "L'acceptation du devis", "La déduction de la TVA"], b: 0, e: "Un manquant découvert plus tard sera difficile à prouver." },
    { q: "Le bon de livraison comporte-t-il obligatoirement les prix ?", r: ["Non, il liste surtout les articles et les quantités livrés", "Oui, toujours toutes taxes comprises", "Oui, avec la TVA déductible", "Oui, avec l'escompte"], b: 0, e: "Le prix figure sur la facture ; le bon de livraison prouve la remise." },
    { q: "À la clôture, une marchandise reçue dont la facture n'est pas arrivée se constate chez l'acheteur en :", r: ["408 Fournisseurs, factures non parvenues", "418 Clients, produits à recevoir", "4191 Clients, avances reçues", "521 Banques"], b: 0, e: "La charge et la dette de l'exercice sont ainsi complètes." },
    { q: "À la clôture, une marchandise livrée mais pas encore facturée se constate chez le vendeur en :", r: ["418 Clients, produits à recevoir", "408 Fournisseurs, factures non parvenues", "4091 Fournisseurs, avances versées", "601 Achats"], b: 0, e: "Le produit de l'exercice et la créance sont ainsi constatés." },
    { q: "Lorsqu'un transporteur indépendant livre une marchandise abîmée, les réserves sont aussi adressées :", r: ["Au transporteur", "À la banque", "Au percepteur", "À un concurrent"], b: 0, e: "Le transporteur peut être responsable des dommages survenus pendant le transport." },
    { q: "Le bon de réception sert notamment à :", r: ["Mettre à jour le stock et contrôler la facture", "Calculer l'impôt sur les bénéfices", "Obtenir un crédit bancaire", "Fixer le prix de vente"], b: 0, e: "Il constate les entrées réelles en stock." },
    { q: "Combien d'exemplaires du bon de livraison faut-il au minimum ?", r: ["Deux : un pour le client, un signé qui revient au vendeur", "Un seul, gardé par le livreur", "Aucun, la facture suffit", "Dix"], b: 0, e: "L'exemplaire signé est la preuve de livraison du vendeur." },
    { q: "Le document établi par l'acheteur et celui établi par le vendeur lors de la livraison sont respectivement :", r: ["Le bon de réception et le bon de livraison", "Le devis et le bon de commande", "La facture et le reçu", "La lettre de change et le chèque"], b: 0, e: "Le vendeur livre (BL), l'acheteur réceptionne (BR)." },
  ],
};

const DC4 = {
  id: "DC4", titre: "La facture : mentions obligatoires et calcul", court: "La facture", ico: "file-invoice", col: "#A3122A", duree: "35 min",
  resume: "Les mentions d'une facture, la facture normalisée, les réductions commerciales et financières, la TVA à 16 % et le net à payer, sur l'exemple de Nsimba Bureautique.",
  blocs: [
    { type: "essentiel", texte: "La **facture** est le document central : elle constate la vente, fait naître la **créance** du vendeur et la **dette** de l'acheteur, et sert de pièce comptable et fiscale. Elle est **numérotée sans rupture**, datée, et comporte notamment l'identité complète du vendeur (dénomination, adresse, **RCCM**, **numéro d'identification nationale**, **numéro impôt**) et du client, la désignation et les quantités, les **prix unitaires hors taxe**, les **réductions**, le **montant HT**, le **taux et le montant de la TVA**, le **total TTC** et les **conditions de paiement**. Depuis le **1er décembre 2025**, la facture des opérations concernées doit être une **facture normalisée**, émise par un **dispositif électronique fiscal (DEF)** reconnu par la DGI. Le calcul se fait **en cascade** : prix brut, moins les **réductions commerciales** (rabais, remise, ristourne), moins l'**escompte** (réduction financière), puis la **TVA à 16 %** sur le net." },
    { type: "schema", kind: "animation", titre: "Caricature animée : la facture en cascade", scene: "facture", etapes: [
      { t: 0, texte: "Mama Nsimba prépare la facture : 50 cartons à 60 000 francs, soit 3 000 000 francs bruts." },
      { t: 3.5, texte: "Remise de 5 % pour la quantité : moins 150 000 francs, le net commercial est de 2 850 000 francs." },
      { t: 7, texte: "Escompte de 2 % pour un paiement sous huit jours : moins 57 000 francs, le net financier est de 2 793 000 francs." },
      { t: 10.5, texte: "TVA à 16 % : 446 880 francs. Le net à payer est de 3 239 880 francs, et la facture est émise par le DEF, avec son code QR." },
    ] },
    { type: "schema", kind: "tableau", titre: "Facture n° NB-2026-0412 : Nsimba Bureautique → Librairie Kalala", entetes: ["Élément", "Calcul", "Montant (FC)"], lignes: [
      ["Prix brut", "50 cartons × 60 000", "3 000 000"],
      ["Remise 5 %", "3 000 000 × 5 %", "− 150 000"],
      ["Net commercial", "", "2 850 000"],
      ["Escompte 2 % (paiement sous 8 jours)", "2 850 000 × 2 %", "− 57 000"],
      ["Net financier = base HT", "", "2 793 000"],
      ["TVA 16 %", "2 793 000 × 16 %", "+ 446 880"],
      ["Net à payer TTC", "", "3 239 880"],
    ] },
    { type: "schema", kind: "cartes", titre: "Les réductions : commerciales ou financières ?", cartes: [
      { ico: "alert-circle", t: "Rabais (commerciale)", d: "Pour un défaut de qualité, de conformité ou un retard de livraison." },
      { ico: "stack-2", t: "Remise (commerciale)", d: "Pour l'importance de la commande ou la qualité du client (grossiste, client fidèle)." },
      { ico: "calendar-stats", t: "Ristourne (commerciale)", d: "Sur le chiffre d'affaires réalisé avec le client pendant une période (trimestre, année)." },
      { ico: "clock-dollar", t: "Escompte (financière)", d: "Pour un paiement avant l'échéance prévue ; chez le vendeur, c'est une charge financière (673)." },
    ] },
    { type: "schema", kind: "cartes", titre: "La facture normalisée en bref", cartes: [
      { ico: "device-desktop", t: "Émise par un DEF", d: "Dispositif électronique fiscal reconnu par la DGI (ou la plateforme en ligne e-DEF)." },
      { ico: "qrcode", t: "Authentifiable", d: "Identifiant du DEF, code d'authentification et code QR permettent de vérifier la facture." },
      { ico: "receipt-tax", t: "Condition de déduction", d: "L'acheteur doit l'exiger : elle justifie la TVA qu'il déduit. Détails dans le module F13 du parcours Fiscalité." },
    ] },
    { type: "schema", kind: "dilemme", titre: "Cas pratique : « pas de facture, c'est moins cher »", situation: "Un client propose à Mama Nsimba : « Vends-moi en espèces, sans facture et sans TVA, je paie tout de suite et on partage l'économie. »", options: [
      { l: "Accepter la vente sans facture", pour: "Encaissement immédiat, prix plus attractif pour le client.", contre: "Vente cachée : TVA éludée, chiffre d'affaires dissimulé, sanctions fiscales ; et aucune preuve en cas de litige." },
      { l: "Refuser et émettre une facture normalisée", pour: "Vente prouvée, TVA collectée et reversée, client professionnel qui peut déduire sa TVA.", contre: "Le client peut négocier ou aller ailleurs." },
    ], question: "Qui perd quand une vente se fait sans facture ?", piste: "L'État (TVA et impôts éludés), le vendeur (exposé aux redressements et sans preuve), et l'acheteur professionnel, qui ne peut ni déduire la TVA ni prouver son achat." },
    { type: "pieges", puces: [
      "Calculer la TVA sur le prix brut : elle se calcule sur le net, après les réductions commerciales et l'escompte.",
      "Additionner les pourcentages de réduction (5 % + 2 % = 7 % du brut) : chaque réduction s'applique au net précédent.",
      "Classer l'escompte parmi les réductions commerciales : c'est une réduction financière (673 chez le vendeur, 773 chez l'acheteur).",
      "Laisser un « trou » dans la numérotation des factures, ou détruire une facture erronée au lieu d'émettre un avoir.",
      "Accepter une facture d'achat sans les mentions d'identification du fournisseur ou non normalisée : la TVA n'est pas déductible.",
    ] },
    { type: "articles", refs: [FACNO + " : dispositifs électroniques fiscaux, caractéristiques et mentions de la facture, déductibilité de la TVA.", "Ordonnance-loi n° 10/001 du 20 août 2010 portant institution de la TVA, telle que modifiée : taux de 16 % et obligation de facturer.", AUDCIF + " : la facture, pièce justificative des ventes et des achats."] },
  ],
  narration: [
    "Ce module est consacré à la facture, le document central de la vente.",
    "Elle constate la vente, fait naître la créance du vendeur et la dette de l'acheteur, et sert de pièce comptable et fiscale.",
    "Elle est numérotée sans rupture et porte l'identité complète du vendeur et du client, le détail des articles, les prix hors taxe, les réductions, la TVA et le total.",
    "Depuis le premier décembre 2025, les factures concernées doivent être normalisées, c'est-à-dire émises par un dispositif électronique fiscal reconnu par la DGI.",
    "Le calcul se fait en cascade : du prix brut, on retire les réductions commerciales, puis l'escompte, et l'on applique la TVA de 16 pour cent sur le net.",
    "Dans notre exemple, 3 000 000 de francs bruts donnent un net à payer de 3 239 880 francs.",
  ],
  qcm: [
    { q: "Quel est le taux normal de la TVA en RDC ?", r: ["16 %", "18 %", "20 %", "10 %"], b: 0, e: "Le taux général de la TVA est de 16 %." },
    { q: "Brut 3 000 000 FC, remise 5 % : quel est le net commercial ?", r: ["2 850 000 FC", "2 940 000 FC", "2 790 000 FC", "3 150 000 FC"], b: 0, e: "3 000 000 − 150 000 = 2 850 000 FC." },
    { q: "Net commercial 2 850 000 FC, escompte 2 % : quel est le net financier ?", r: ["2 793 000 FC", "2 790 000 FC", "2 850 000 FC", "2 907 000 FC"], b: 0, e: "2 850 000 − 57 000 = 2 793 000 FC." },
    { q: "Sur un net financier de 2 793 000 FC, la TVA à 16 % est de :", r: ["446 880 FC", "480 000 FC", "456 000 FC", "279 300 FC"], b: 0, e: "2 793 000 × 16 % = 446 880 FC." },
    { q: "Dans l'exemple de la Librairie Kalala, le net à payer TTC est de :", r: ["3 239 880 FC", "3 480 000 FC", "3 306 000 FC", "2 793 000 FC"], b: 0, e: "2 793 000 + 446 880 = 3 239 880 FC." },
    { q: "Sur quelle base se calcule la TVA de la facture ?", r: ["Sur le net, après réductions commerciales et escompte", "Sur le prix brut", "Sur le net commercial seulement", "Sur le prix TTC"], b: 0, e: "La TVA porte sur le prix réellement facturé." },
    { q: "Une réduction accordée pour un défaut de qualité s'appelle :", r: ["Un rabais", "Une remise", "Une ristourne", "Un escompte"], b: 0, e: "Rabais : défaut de qualité ou de conformité, retard." },
    { q: "Une réduction accordée en fonction de l'importance de la commande s'appelle :", r: ["Une remise", "Un rabais", "Un escompte", "Une note de débit"], b: 0, e: "Remise : quantité ou qualité du client." },
    { q: "Une réduction calculée sur le chiffre d'affaires d'une période s'appelle :", r: ["Une ristourne", "Un rabais", "Un escompte", "Un acompte"], b: 0, e: "Ristourne : sur le chiffre d'affaires réalisé pendant une période." },
    { q: "L'escompte est une réduction :", r: ["Financière, pour paiement anticipé", "Commerciale, pour défaut de qualité", "Fiscale, accordée par l'État", "Douanière"], b: 0, e: "Chez le vendeur, l'escompte accordé est une charge financière (673)." },
    { q: "Remise 5 % puis escompte 2 % sur 3 000 000 FC bruts : la réduction totale est de :", r: ["207 000 FC", "210 000 FC", "200 000 FC", "150 000 FC"], b: 0, e: "150 000 + 57 000 = 207 000 FC : les pourcentages ne s'additionnent pas sur le brut (7 % donneraient 210 000)." },
    { q: "Depuis quand la facture normalisée est-elle obligatoire pour les opérations concernées ?", r: ["Le 1er décembre 2025", "Le 1er janvier 2018", "Le 3 mars 2023", "Le 1er janvier 2030"], b: 0, e: "Le Décret n° 23/010 date du 3 mars 2023 ; l'obligation est effective depuis le 1er décembre 2025." },
    { q: "Une facture normalisée est émise par :", r: ["Un dispositif électronique fiscal (DEF) reconnu par la DGI", "N'importe quel traitement de texte", "La banque du client", "Le transporteur"], b: 0, e: "Identifiant du DEF, code d'authentification et code QR la rendent vérifiable." },
    { q: "Une facture erronée déjà émise doit être :", r: ["Corrigée par une facture d'avoir, jamais détruite", "Déchirée et refaite avec le même numéro", "Modifiée au stylo", "Simplement ignorée"], b: 0, e: "La numérotation doit rester continue : on corrige par un nouveau document." },
    { q: "Laquelle de ces mentions doit figurer sur la facture du vendeur ?", r: ["Son RCCM et son numéro impôt", "Le salaire de ses employés", "Son mot de passe bancaire", "Le prix d'achat de la marchandise"], b: 0, e: "L'identification complète du vendeur fait partie des mentions de la facture." },
  ],
};

const DC5 = {
  id: "DC5", titre: "Après la facture : avoirs, notes de débit, règlement et relevé", court: "Après la facture", ico: "receipt-refund", col: "#7C3AED", duree: "30 min",
  resume: "Corriger une facture par un avoir ou une note de débit, choisir et prouver le mode de règlement (espèces, chèque, virement, Mobile Money, effet), suivre le compte client.",
  blocs: [
    { type: "essentiel", texte: "Une facture émise **ne se modifie pas et ne se détruit pas** : on la corrige par un **nouveau document**. La **facture d'avoir** (ou note de crédit) **réduit** la dette du client : retour de marchandises, rabais, remise ou ristourne accordés après coup, erreur de facturation en trop. Elle cite la facture d'origine et corrige aussi la **TVA**. La **note de débit** fait l'inverse : elle **augmente** la dette du client (frais oubliés, erreur en moins). Le **règlement** se prouve selon son mode : **reçu** numéroté et signé pour les espèces, **avis de virement** et relevé bancaire, **référence de transaction** pour le Mobile Money, chèque ou effet de commerce. Enfin, le **relevé de compte** récapitule pour le client les factures, avoirs et paiements, et son **solde**." },
    { type: "schema", kind: "animation", titre: "Caricature animée : l'avoir, le virement et le reçu", scene: "avoir", etapes: [
      { t: 0, texte: "La livraison avait deux jours de retard. Mama Nsimba accorde un rabais de 100 000 francs hors taxe." },
      { t: 3.5, texte: "Elle n'efface pas la facture : elle émet une facture d'avoir de 116 000 francs, TVA comprise, qui cite la facture d'origine." },
      { t: 7, texte: "Papa Kalala paie dans les huit jours par virement : 3 239 880 moins 116 000, soit 3 123 880 francs." },
      { t: 10.5, texte: "Le relevé de compte de la librairie affiche un solde nul : la dette est éteinte." },
    ] },
    { type: "schema", kind: "tableau", titre: "Corriger une facture", entetes: ["Document", "Effet sur la dette du client", "Exemples"], lignes: [
      ["Facture d'avoir (note de crédit)", "Diminue", "Retour de marchandises, rabais pour retard, ristourne de fin d'année, erreur de prix en trop"],
      ["Note de débit", "Augmente", "Frais de transport oubliés, erreur de quantité en moins, complément de prix convenu"],
    ] },
    { type: "schema", kind: "tableau", titre: "Le compte de la Librairie Kalala chez Nsimba Bureautique", entetes: ["Date", "Document", "Débit (FC)", "Crédit (FC)", "Solde (FC)"], lignes: [
      ["12/11", "Facture NB-2026-0412", "3 239 880", "", "3 239 880"],
      ["14/11", "Facture d'avoir AV-2026-0031 (rabais pour retard)", "", "116 000", "3 123 880"],
      ["19/11", "Virement reçu", "", "3 123 880", "0"],
    ] },
    { type: "schema", kind: "cartes", titre: "Les modes de règlement et leur preuve", cartes: [
      { ico: "cash", t: "Espèces", d: "Reçu (quittance) numéroté, daté et signé par celui qui encaisse ; à éviter pour les gros montants." },
      { ico: "building-bank", t: "Virement", d: "Avis de virement de la banque et ligne du relevé bancaire : traçable et sûr." },
      { ico: "device-mobile", t: "Mobile Money", d: "Référence de la transaction (SMS de confirmation), à reporter sur le reçu ou la facture réglée." },
      { ico: "writing", t: "Chèque", d: "Il n'éteint la dette qu'une fois encaissé : vérifier la provision et le crédit en banque." },
      { ico: "file-dollar", t: "Effet de commerce", d: "Lettre de change ou billet à ordre : paiement à une échéance, négociable (voir le module S7 du SYSCOHADA Niveau 1)." },
    ] },
    { type: "schema", kind: "dilemme", titre: "Cas pratique : le client qui veut une nouvelle facture", situation: "Après le rabais, Papa Kalala demande à Mama Nsimba : « Déchire la première facture et refais-en une à 3 123 880 francs, c'est plus simple. »", options: [
      { l: "Détruire la facture et en refaire une avec le même numéro", pour: "Un seul document, apparemment plus simple.", contre: "Rupture de la numérotation, facture normalisée déjà transmise par le DEF : l'opération est irrégulière et suspecte en cas de contrôle." },
      { l: "Garder la facture et émettre une facture d'avoir", pour: "Traçabilité complète, TVA corrigée proprement, numérotation continue.", contre: "Deux documents à classer au lieu d'un." },
    ], question: "Pourquoi l'avoir doit-il citer la facture d'origine ?", piste: "Pour relier la correction à la vente qu'elle modifie : le client, le vendeur, le comptable et le contrôleur fiscal peuvent reconstituer l'opération et vérifier la TVA corrigée." },
    { type: "pieges", puces: [
      "Supprimer ou refaire une facture au lieu d'émettre une facture d'avoir.",
      "Oublier de corriger la TVA dans l'avoir : la TVA collectée et la TVA déduite restent fausses.",
      "Considérer un chèque comme encaissé dès sa réception : il peut être sans provision.",
      "Accepter un paiement en espèces sans remettre de reçu numéroté.",
      "Ne jamais envoyer de relevé de compte : les écarts entre client et fournisseur s'accumulent sans être vus.",
    ] },
    { type: "articles", refs: [FACNO + " : correction des factures normalisées par facture d'avoir.", AUDCIF + " : comptes 7019 et 6019 (rabais, remises et ristournes accordés et obtenus), 521 Banques, 571 Caisse.", "Module S7 du parcours SYSCOHADA Niveau 1 : règlements et effets de commerce."] },
  ],
  narration: [
    "Ce module commence après l'envoi de la facture.",
    "Une facture émise ne se modifie pas et ne se détruit pas : on la corrige par un nouveau document.",
    "La facture d'avoir réduit la dette du client, par exemple pour un retour ou un rabais accordé après coup. Elle cite la facture d'origine et corrige la TVA.",
    "La note de débit fait l'inverse : elle augmente la dette du client, par exemple pour des frais de transport oubliés.",
    "Chaque mode de règlement a sa preuve : reçu pour les espèces, avis de virement, référence de transaction pour le Mobile Money.",
    "Enfin, le relevé de compte récapitule factures, avoirs et paiements. Pour la Librairie Kalala, le solde est nul après le virement de 3 123 880 francs.",
  ],
  qcm: [
    { q: "Une facture déjà émise contient une erreur de prix en trop. Que fait le vendeur ?", r: ["Il émet une facture d'avoir", "Il la déchire", "Il la corrige au stylo", "Il émet une note de débit"], b: 0, e: "L'avoir diminue la dette du client et garde la trace de la correction." },
    { q: "La facture d'avoir :", r: ["Diminue la dette du client", "Augmente la dette du client", "Remplace le bon de commande", "Prouve la livraison"], b: 0, e: "On l'appelle aussi note de crédit." },
    { q: "La note de débit :", r: ["Augmente la dette du client", "Diminue la dette du client", "Prouve un paiement", "Annule une commande"], b: 0, e: "Par exemple pour des frais oubliés sur la facture." },
    { q: "Rabais de 100 000 FC HT après facturation : quel est le montant TTC de l'avoir ?", r: ["116 000 FC", "100 000 FC", "84 000 FC", "160 000 FC"], b: 0, e: "100 000 + 16 % de TVA (16 000) = 116 000 FC." },
    { q: "Facture de 3 239 880 FC et avoir de 116 000 FC : combien le client doit-il payer ?", r: ["3 123 880 FC", "3 355 880 FC", "3 239 880 FC", "3 000 000 FC"], b: 0, e: "3 239 880 − 116 000 = 3 123 880 FC." },
    { q: "Pourquoi l'avoir doit-il mentionner la facture d'origine ?", r: ["Pour relier la correction à la vente qu'elle modifie", "Pour augmenter la TVA", "Pour obtenir un escompte", "Ce n'est pas utile"], b: 0, e: "La traçabilité permet de vérifier l'opération et la TVA corrigée." },
    { q: "Un paiement en espèces se prouve par :", r: ["Un reçu numéroté, daté et signé", "Un bon de livraison", "Une facture pro forma", "Un devis signé"], b: 0, e: "Le reçu (quittance) constate le paiement." },
    { q: "Un paiement par Mobile Money se prouve notamment par :", r: ["La référence de la transaction (SMS de confirmation)", "Le numéro du bon de commande", "Le RCCM du client", "La lettre de voiture"], b: 0, e: "La référence est reportée sur le reçu ou la facture réglée." },
    { q: "Un chèque reçu éteint-il la dette dès sa réception ?", r: ["Non, seulement une fois encaissé", "Oui, toujours", "Oui, s'il est en dollars", "Oui, s'il est signé au stylo bleu"], b: 0, e: "Un chèque peut être sans provision : on vérifie le crédit en banque." },
    { q: "Le relevé de compte client sert à :", r: ["Récapituler factures, avoirs et paiements et indiquer le solde dû", "Commander de la marchandise", "Fixer les prix", "Calculer la paie"], b: 0, e: "Il permet au client et au fournisseur de rapprocher leurs comptes." },
    { q: "Une ristourne de fin d'année accordée à un client fidèle se matérialise par :", r: ["Une facture d'avoir", "Une note de débit", "Un bon de livraison", "Une lettre de voiture"], b: 0, e: "Accordée après les factures de la période, elle diminue la dette du client." },
    { q: "Des frais de transport oubliés sur la facture se réclament par :", r: ["Une note de débit", "Une facture d'avoir", "Un devis", "Un reçu"], b: 0, e: "La note de débit augmente la dette du client." },
    { q: "La facture d'avoir doit-elle corriger la TVA ?", r: ["Oui, la TVA suit le montant hors taxe corrigé", "Non, la TVA reste inchangée", "Seulement si le client le demande", "Seulement en dollars"], b: 0, e: "Sinon, la TVA collectée et la TVA déduite restent fausses." },
    { q: "Quel mode de règlement est le plus traçable pour un gros montant ?", r: ["Le virement bancaire", "Les espèces sans reçu", "Une promesse orale", "Un échange de marchandises sans document"], b: 0, e: "Le virement laisse une trace dans les deux banques." },
    { q: "La lettre de change et le billet à ordre sont :", r: ["Des effets de commerce", "Des factures d'avoir", "Des bons de réception", "Des devis"], b: 0, e: "Ils permettent un paiement à une échéance et sont négociables." },
  ],
};

const DC6 = {
  id: "DC6", titre: "Comptabiliser, classer et contrôler les documents commerciaux", court: "Comptabiliser et contrôler", ico: "notebook", col: "#0A2A5C", duree: "35 min",
  resume: "Passer les écritures de la facture, de l'avoir et du règlement chez le vendeur et chez l'acheteur (SYSCOHADA révisé), puis numéroter, classer, conserver et contrôler.",
  blocs: [
    { type: "essentiel", texte: "Seuls la **facture**, l'**avoir**, la **note de débit** et le **règlement** se comptabilisent. Chez le **vendeur**, la vente se crédite en **701 Ventes de marchandises** pour le **net commercial** (la remise n'apparaît pas), l'escompte accordé se débite en **673**, la TVA se crédite en **4431** et le client se débite en **411**. Chez l'**acheteur**, l'achat se débite en **601** (net commercial), la TVA déductible en **4452**, l'escompte obtenu se crédite en **773** et le fournisseur en **401**. Un rabais accordé **après** la facture passe en **7019** chez le vendeur et **6019** chez l'acheteur. Les documents sont **numérotés**, **classés** et **conservés dix ans** ; avant tout paiement, on fait le **rapprochement à trois voies** : bon de commande, bon de réception, facture." },
    { type: "schema", kind: "animation", titre: "Caricature animée : de la pièce au journal", scene: "comptabiliser", etapes: [
      { t: 0, texte: "Tshala reçoit la facture de Nsimba Bureautique et la rapproche du bon de commande et du bon de réception." },
      { t: 3.5, texte: "Tout concorde : elle passe l'écriture d'achat. Au débit, les achats pour 2 850 000 francs et la TVA récupérable pour 446 880 ; au crédit, le fournisseur et l'escompte obtenu." },
      { t: 7, texte: "Puis l'avoir et le virement : le compte fournisseur revient à zéro." },
      { t: 10.5, texte: "Enfin, elle classe les pièces dans le dossier de l'exercice : elles seront conservées dix ans." },
    ] },
    { type: "schema", kind: "journal", titre: "Chez le vendeur, Nsimba Bureautique", ecritures: [
      { date: "12/11", libelle: "Facture NB-2026-0412 à la Librairie Kalala (remise 5 %, escompte 2 %)", lignes: [
        { c: "411", l: "Clients", d: 3239880 }, { c: "673", l: "Escomptes accordés", d: 57000 }, { c: "701", l: "Ventes de marchandises", cr: 2850000 }, { c: "4431", l: "TVA facturée sur ventes", cr: 446880 }] },
      { date: "14/11", libelle: "Facture d'avoir AV-2026-0031 : rabais pour retard de livraison", lignes: [
        { c: "7019", l: "Rabais, remises et ristournes accordés", d: 100000 }, { c: "4431", l: "TVA facturée sur ventes", d: 16000 }, { c: "411", l: "Clients", cr: 116000 }] },
      { date: "19/11", libelle: "Virement reçu de la Librairie Kalala", lignes: [
        { c: "521", l: "Banques", d: 3123880 }, { c: "411", l: "Clients", cr: 3123880 }] },
    ] },
    { type: "schema", kind: "journal", titre: "Chez l'acheteur, la Librairie Kalala", ecritures: [
      { date: "12/11", libelle: "Facture NB-2026-0412 de Nsimba Bureautique", lignes: [
        { c: "601", l: "Achats de marchandises", d: 2850000 }, { c: "4452", l: "TVA récupérable sur achats", d: 446880 }, { c: "401", l: "Fournisseurs", cr: 3239880 }, { c: "773", l: "Escomptes obtenus", cr: 57000 }] },
      { date: "14/11", libelle: "Facture d'avoir AV-2026-0031 reçue", lignes: [
        { c: "401", l: "Fournisseurs", d: 116000 }, { c: "6019", l: "Rabais, remises et ristournes obtenus", cr: 100000 }, { c: "4452", l: "TVA récupérable sur achats", cr: 16000 }] },
      { date: "19/11", libelle: "Virement au fournisseur", lignes: [
        { c: "401", l: "Fournisseurs", d: 3123880 }, { c: "521", l: "Banques", cr: 3123880 }] },
    ] },
    { type: "schema", kind: "flux", titre: "Le rapprochement à trois voies, avant de payer", etapes: [
      { op: "1", l: "Bon de commande", d: "A-t-on commandé cet article, à ce prix ?" },
      { op: "2", l: "Bon de réception", d: "A-t-on reçu cette quantité, en bon état ?" },
      { op: "3", l: "Facture", d: "Le fournisseur facture-t-il ce qui a été commandé et reçu, au prix convenu ? La facture est-elle normalisée et authentifiable ?" },
      { op: "✓", l: "Bon à payer", d: "Signé par une personne différente de celle qui a commandé ou réceptionné (séparation des tâches).", fort: true },
    ] },
    { type: "schema", kind: "cartes", titre: "Classer et conserver", cartes: [
      { ico: "list-numbers", t: "Numérotation continue", d: "Factures, avoirs et reçus suivent une numérotation chronologique sans trou ; un numéro manquant doit s'expliquer." },
      { ico: "folders", t: "Classement", d: "Par exercice et par journal (ventes, achats, banque), avec la référence de la pièce reportée sur chaque écriture." },
      { ico: "archive", t: "Conservation dix ans", d: "Livres et pièces justificatives sont conservés dix ans (AUDCIF) ; la numérisation aide, sans dispenser de garder les originaux exigés." },
    ] },
    { type: "schema", kind: "dilemme", titre: "Cas pratique : la facture sans bon de réception", situation: "Tshala reçoit une facture de 1 500 000 FC d'un fournisseur de cartouches d'encre. Aucun bon de commande, aucun bon de réception. Le fournisseur insiste : « Votre ancien gérant avait commandé, payez vite. »", options: [
      { l: "Payer pour éviter les ennuis", pour: "Le fournisseur est satisfait.", contre: "On paie peut-être une marchandise jamais commandée ni reçue : c'est la porte ouverte aux fausses factures." },
      { l: "Bloquer le paiement et enquêter", pour: "On vérifie auprès de l'ancien gérant, du magasin et des stocks ; on ne paie que ce qui est prouvé.", contre: "Le fournisseur peut protester, la relation se tend." },
    ], question: "Quelle règle de contrôle interne Tshala applique-t-elle ?", piste: "Le rapprochement à trois voies : pas de bon à payer sans bon de commande et bon de réception correspondants. Les fausses factures sont l'une des fraudes les plus courantes." },
    { type: "pieges", puces: [
      "Comptabiliser la vente au prix brut puis la remise en charge : la remise sur facture ne s'enregistre pas, on part du net commercial.",
      "Enregistrer l'escompte parmi les réductions commerciales (7019, 6019) : c'est une réduction financière (673, 773).",
      "Débiter le compte 601 du montant TTC : la TVA déductible va en 4452.",
      "Payer une facture qui n'a pas été rapprochée d'une commande et d'une réception.",
      "Ne pas reporter la référence de la pièce sur l'écriture : la piste d'audit est rompue.",
    ] },
    { type: "articles", refs: [AUDCIF + " : comptes 401, 411, 4431, 4452, 521, 601, 6019, 673, 701, 7019 et 773 ; pièces justificatives et conservation pendant dix ans (article 24).", "Modules S5 (achats, ventes, réductions et factures d'avoir) et S6 (TVA) du parcours SYSCOHADA Niveau 1.", FACNO + " : authentification de la facture avant la déduction de la TVA."] },
  ],
  narration: [
    "Dernier module : comptabiliser, classer et contrôler.",
    "Seuls la facture, l'avoir, la note de débit et le règlement se comptabilisent.",
    "Chez le vendeur, la vente se crédite en 701 pour le net commercial, l'escompte accordé se débite en 673, la TVA se crédite en 4431 et le client se débite en 411.",
    "Chez l'acheteur, l'achat se débite en 601, la TVA déductible en 4452, l'escompte obtenu se crédite en 773 et le fournisseur en 401.",
    "Un rabais accordé après la facture passe en 7019 chez le vendeur et en 6019 chez l'acheteur.",
    "Enfin, les pièces sont numérotées, classées et conservées dix ans, et l'on ne paie qu'après le rapprochement du bon de commande, du bon de réception et de la facture.",
  ],
  qcm: [
    { q: "Chez le vendeur, une vente de marchandises se crédite au compte :", r: ["701 Ventes de marchandises", "601 Achats de marchandises", "401 Fournisseurs", "4452 TVA récupérable"], b: 0, e: "Pour le net commercial, après les remises figurant sur la facture." },
    { q: "Chez le vendeur, la TVA facturée se crédite au compte :", r: ["4431", "4452", "4091", "773"], b: 0, e: "4431 TVA facturée sur ventes." },
    { q: "Chez l'acheteur, la TVA déductible sur achats de marchandises se débite au compte :", r: ["4452", "4431", "701", "673"], b: 0, e: "4452 TVA récupérable sur achats." },
    { q: "Chez le vendeur, l'escompte accordé au client se débite au compte :", r: ["673 Escomptes accordés", "773 Escomptes obtenus", "7019 Rabais accordés", "601 Achats"], b: 0, e: "C'est une charge financière." },
    { q: "Chez l'acheteur, l'escompte obtenu se crédite au compte :", r: ["773 Escomptes obtenus", "673 Escomptes accordés", "6019 Rabais obtenus", "4452 TVA récupérable"], b: 0, e: "C'est un produit financier." },
    { q: "Une remise accordée directement sur la facture s'enregistre :", r: ["Elle ne s'enregistre pas : on comptabilise le net commercial", "En 673", "En 7019", "En 773"], b: 0, e: "Seules les réductions accordées après la facture passent en 7019 ou 6019." },
    { q: "Un rabais accordé après la facture se débite chez le vendeur au compte :", r: ["7019 Rabais, remises et ristournes accordés", "673 Escomptes accordés", "601 Achats", "411 Clients"], b: 0, e: "Il réduit les ventes de façon distincte." },
    { q: "Le même rabais se crédite chez l'acheteur au compte :", r: ["6019 Rabais, remises et ristournes obtenus", "773 Escomptes obtenus", "701 Ventes", "4431 TVA facturée"], b: 0, e: "Il réduit les achats de façon distincte." },
    { q: "Dans l'écriture de vente de Nsimba Bureautique, le compte 411 est débité de :", r: ["3 239 880 FC", "2 850 000 FC", "3 000 000 FC", "446 880 FC"], b: 0, e: "Le client doit le net à payer TTC." },
    { q: "Dans l'écriture d'achat de la Librairie Kalala, le compte 601 est débité de :", r: ["2 850 000 FC", "3 239 880 FC", "2 793 000 FC", "3 000 000 FC"], b: 0, e: "Le net commercial ; l'escompte obtenu est crédité à part en 773." },
    { q: "Le rapprochement à trois voies compare :", r: ["Le bon de commande, le bon de réception et la facture", "Le devis, la pro forma et le reçu", "Le bilan, le compte de résultat et le TFT", "Trois factures de fournisseurs différents"], b: 0, e: "On ne paie que ce qui a été commandé et reçu, au prix convenu." },
    { q: "Pourquoi le bon à payer doit-il être signé par une autre personne que celle qui a commandé ?", r: ["Pour séparer les tâches et limiter les fraudes", "Pour aller plus vite", "Pour réduire la TVA", "Parce que le fournisseur l'exige"], b: 0, e: "La séparation des tâches est un principe de base du contrôle interne." },
    { q: "Une facture d'achat sans bon de commande ni bon de réception doit être :", r: ["Bloquée jusqu'à vérification", "Payée immédiatement", "Détruite", "Comptabilisée deux fois"], b: 0, e: "Les fausses factures sont une fraude courante." },
    { q: "Pourquoi reporte-t-on la référence de la pièce sur chaque écriture ?", r: ["Pour garder la piste d'audit, de l'écriture au document", "Pour calculer l'escompte", "Pour remplacer la facture", "Ce n'est pas nécessaire"], b: 0, e: "On doit pouvoir retrouver la pièce justificative de chaque écriture." },
    { q: "Lequel de ces documents se comptabilise ?", r: ["La facture d'avoir", "Le bon de commande", "Le devis", "Le bon de livraison"], b: 0, e: "L'avoir corrige la vente et l'achat : il s'enregistre." },
  ],
};

export const MODULES_COMMERCE = [DC1, DC2, DC3, DC4, DC5, DC6];
export const NB_Q_FINAL_COMMERCE = 30;
