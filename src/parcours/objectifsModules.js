// ══════════════════ OBJECTIFS DE CHAQUE MODULE ══════════════════
// Trois objectifs par module, chacun commençant par un verbe d'action à l'infinitif, alignés sur le contenu
// de la leçon (sections, schémas, exemples) et vérifiés par son QCM. Affichés en tête de la leçon.
// Clés : identifiant du module (F1, FE1, SB1, B1, EF1, DT1…) ; pour SYSCOHADA Niveau 1, dont les modules sont
// gérés en ligne, le code du module (M01 à M10). Un module en ligne peut aussi porter son propre champ objectifs.

export const INTRO_MODULE = "À la fin de ce module, vous saurez :";

export const OBJECTIFS_MODULES = {
  // ── SYSCOHADA révisé, niveau 1 (modules en ligne, par code) ──
  M01: [
    "Situer l'OHADA, ses États membres et la place de l'Acte uniforme relatif au droit comptable.",
    "Expliquer les principes comptables du SYSCOHADA révisé de 2017 et repérer leur violation.",
    "Identifier les obligations comptables d'une entreprise de l'espace OHADA.",
  ],
  M02: [
    "Appliquer la partie double : débiter et créditer les bons comptes.",
    "Passer les écritures au journal et les reporter au grand livre.",
    "Établir une balance et vérifier son équilibre.",
  ],
  M03: [
    "Classer un compte dans l'une des neuf classes du plan SYSCOHADA.",
    "Distinguer actif et passif, ressources stables, actif immobilisé et circulant.",
    "Établir un bilan à partir d'une liste de soldes.",
  ],
  M04: [
    "Distinguer charges et produits des activités ordinaires et hors activités ordinaires.",
    "Calculer les soldes intermédiaires de gestion, de la marge brute au résultat net.",
    "Présenter le compte de résultat et commenter la rentabilité.",
  ],
  M05: [
    "Expliquer le mécanisme de la TVA collectée et de la TVA récupérable.",
    "Comptabiliser la TVA sur les achats et les ventes avec les comptes 443 et 445.",
    "Liquider la TVA du mois : TVA due ou crédit de TVA.",
  ],
  M06: [
    "Comptabiliser une facture d'achat ou de vente avec rabais, remises, ristournes et escomptes.",
    "Enregistrer les règlements par caisse, banque et Mobile Money.",
    "Traiter les effets de commerce : création, escompte, encaissement et impayé.",
  ],
  M07: [
    "Établir un bulletin de paie : salaire brut, retenues et net à payer.",
    "Calculer les charges patronales et le coût total d'un salarié.",
    "Passer les écritures de paie et de règlement des salaires et des cotisations.",
  ],
  M08: [
    "Déterminer le coût d'entrée d'une immobilisation.",
    "Calculer un plan d'amortissement linéaire ou dégressif et comptabiliser la dotation.",
    "Comptabiliser la cession d'une immobilisation et calculer la plus- ou moins-value.",
  ],
  M09: [
    "Distinguer provisions pour risques et charges et dépréciations d'actifs.",
    "Calculer et comptabiliser la dépréciation d'une créance douteuse ou d'un stock.",
    "Ajuster, reprendre ou solder une provision à la clôture suivante.",
  ],
  M10: [
    "Passer les écritures de régularisation : charges et produits constatés d'avance, à payer et à recevoir.",
    "Établir les états financiers de fin d'exercice du système normal.",
    "Proposer et comptabiliser l'affectation du résultat.",
  ],

  // ── Fiscalité congolaise ──
  F1: [
    "Décrire la fiscalité congolaise depuis la réforme de 2026 : IS, IRPP, TVA et impôts provinciaux.",
    "Identifier les services fiscaux compétents, le NIF et le numéro TVA.",
    "Retenir le calendrier fiscal annuel d'une entreprise.",
  ],
  F2: [
    "Passer du résultat comptable au bénéfice imposable à l'IBP par réintégrations et déductions.",
    "Appliquer le report des pertes, l'impôt minimum de 1 % et les acomptes.",
    "Traiter un dossier IBP d'un exercice antérieur à 2026 lors d'un contrôle ou d'une réclamation.",
  ],
  F3: [
    "Déterminer la base imposable d'une rémunération après immunités et déductions.",
    "Calculer l'IPR au barème progressif avec le plafond de 30 % et les charges de famille.",
    "Retenir, déclarer et verser l'IPR, et appliquer l'IERE aux expatriés.",
  ],
  F4: [
    "Identifier les revenus soumis à l'impôt mobilier (dividendes, intérêts) et à l'impôt sur les revenus locatifs.",
    "Calculer la retenue à la source au bon taux.",
    "Reverser l'IM et l'IRL dans les délais.",
  ],
  F5: [
    "Classer une entreprise en micro-entreprise ou petite entreprise selon son chiffre d'affaires.",
    "Calculer l'impôt dû : forfait ou pourcentage du chiffre d'affaires.",
    "Gérer l'option, la sortie du régime et les conséquences sur la TVA.",
  ],
  F6: [
    "Déterminer si une entreprise est assujettie à la TVA et si une opération est exonérée.",
    "Calculer la TVA collectée et la TVA déductible au taux de 16 %.",
    "Liquider la TVA du mois, gérer un crédit de TVA et éviter les sanctions.",
  ],
  F7: [
    "Respecter les obligations d'identification et de déclaration de l'IS et de l'IRPP depuis 2026.",
    "Expliquer les formes du contrôle fiscal et le déroulement d'une vérification sur place.",
    "Faire valoir ses garanties : procédure contradictoire et prescription.",
  ],
  F8: [
    "Calculer les pénalités d'un retard ou d'une insuffisance de déclaration.",
    "Décrire les étapes du recouvrement, de l'AMR aux poursuites.",
    "Rédiger une réclamation dans les délais et choisir le bon recours.",
  ],
  F9: [
    "Calculer l'impôt foncier et l'impôt sur les véhicules.",
    "Expliquer la TSCR, les impôts miniers spéciaux et l'IPM.",
    "Appliquer les taux de retenue prévus par les conventions fiscales.",
  ],
  F10: [
    "Décrire les étapes d'une importation et d'une exportation en RDC.",
    "Réunir la liasse documentaire et calculer la TVA à l'importation.",
    "Contrôler le dossier de change avec la banque avant de donner le feu vert.",
  ],
  F11: [
    "Établir un bulletin de paie congolais du brut au net.",
    "Calculer les cotisations CNSS, INPP et ONEM et l'IPR du mois.",
    "Comptabiliser les salaires et les charges patronales selon le SYSCOHADA révisé.",
  ],
  F12: [
    "Recenser la TVA collectée et trier les factures d'achat ouvrant droit à déduction.",
    "Remplir la déclaration mensuelle de TVA.",
    "Comptabiliser la liquidation de la TVA du mois.",
  ],
  F13: [
    "Expliquer la facture normalisée, le DEF et l'e-DEF, et qui doit les utiliser.",
    "Émettre une facture normalisée avec les mentions et groupes de taxation exigés.",
    "Contrôler une facture reçue avant de déduire sa TVA.",
  ],
  F14: [
    "Identifier les personnes soumises à l'IRPP et les six catégories de revenus.",
    "Calculer l'IRPP au barème progressif avec les charges de famille et l'impôt minimum.",
    "Appliquer retenues, acomptes et quotités, et remplir la déclaration.",
  ],
  F15: [
    "Identifier les sociétés soumises à l'IS et les règles de territorialité.",
    "Passer du résultat comptable au bénéfice imposable en appliquant les règles de déductibilité.",
    "Calculer l'IS à 30 %, l'impôt minimum et les acomptes, puis le comptabiliser.",
  ],

  // ── Finance d'entreprise ──
  FE1: [
    "Calculer le coût des capitaux propres avec le MEDAF et la prime de risque pays.",
    "Estimer le bêta d'une société non cotée à partir de comparables.",
    "Calculer le coût moyen pondéré du capital (CMPC).",
  ],
  FE2: [
    "Distinguer la rentabilité économique et la rentabilité financière.",
    "Mesurer l'effet de levier de la dette et repérer l'effet massue.",
    "Calculer l'EVA pour savoir si l'entreprise crée de la valeur.",
  ],
  FE3: [
    "Construire les flux nets de trésorerie d'un projet d'investissement.",
    "Calculer la VAN, le TRI, l'indice de profitabilité et le délai de récupération.",
    "Comparer des projets de durées différentes ou en avenir incertain.",
  ],
  FE4: [
    "Comparer les sources de financement : emprunt, crédit-bail, fonds propres.",
    "Calculer le coût actuariel d'un financement après impôt et frais.",
    "Retenir le financement le moins coûteux pour un projet donné.",
  ],
  FE5: [
    "Choisir une méthode d'évaluation adaptée à l'entreprise.",
    "Calculer l'actif net comptable corrigé et le goodwill.",
    "Évaluer une entreprise par les flux actualisés (DCF) et par les multiples.",
  ],
  FE6: [
    "Mesurer la position de change d'un importateur ou d'un exportateur.",
    "Couvrir un risque de change par un contrat à terme.",
    "Comparer couverture à terme et option de change.",
  ],
  FE7: [
    "Appliquer l'ordre d'affectation du résultat prévu par l'Acte uniforme OHADA.",
    "Calculer la réserve légale, le bénéfice distribuable et les dividendes.",
    "Comptabiliser l'affectation et le paiement des dividendes avec la retenue à la source.",
  ],

  // ── SYCEBNL ──
  SB1: [
    "Définir une entité à but non lucratif et reconnaître les familles d'entités concernées.",
    "Situer le SYCEBNL et ses dates d'application.",
    "Appliquer les principes comptables aux situations propres aux EBNL.",
  ],
  SB2: [
    "Distinguer charge, décaissement et investissement.",
    "Organiser le circuit d'une dépense et la séparation des fonctions.",
    "Tenir journaux, grand livre et balance, avec un axe analytique par projet.",
  ],
  SB3: [
    "Se repérer dans les neuf classes du plan de comptes SYCEBNL.",
    "Utiliser les comptes propres aux EBNL : dotations, fonds affectés, bailleurs, contributions en nature.",
    "Choisir le bon compte pour une somme reçue à l'aide d'une méthode de décision.",
  ],
  SB4: [
    "Suivre une dépense de l'engagement au paiement et passer les écritures types.",
    "Rattacher les charges au bon exercice.",
    "Juger l'éligibilité d'une dépense et comptabiliser salaires et avances de mission.",
  ],
  SB5: [
    "Comptabiliser cotisations et droits d'entrée.",
    "Enregistrer les dons en numéraire et en nature, et tenir le registre des donateurs.",
    "Traiter legs, donations et dotations consomptibles ou non.",
  ],
  SB6: [
    "Qualifier une subvention à partir de la convention et choisir son compte.",
    "Suivre une ressource affectée jusqu'à la clôture, reliquats compris.",
    "Mesurer l'exécution budgétaire d'un projet et répartir les frais indirects.",
  ],
  SB7: [
    "Tenir la fiche d'une immobilisation et calculer son amortissement.",
    "Gérer stocks, dons à distribuer et inventaire physique.",
    "Contrôler caisse, banque et Mobile Money, et comptabiliser le bénévolat.",
  ],
  SB8: [
    "Respecter le calendrier de clôture et passer les écritures d'inventaire.",
    "Calculer les indicateurs budgétaires et le taux d'exécution.",
    "Analyser la situation financière d'une EBNL à l'aide de ses ratios propres.",
  ],

  // ── Comptabilité bancaire ──
  B1: [
    "Situer les textes qui fondent la comptabilité bancaire en RDC.",
    "Expliquer les obligations comptables d'une banque et ses principes propres.",
    "Appliquer les critères de classement des comptes.",
  ],
  B2: [
    "Se repérer dans les classes du GCEC et le hors-bilan (classe 0).",
    "Classer une opération bancaire dans la bonne classe.",
    "Utiliser les attributs d'identification pour ventiler chaque opération.",
  ],
  B3: [
    "Comptabiliser dépôts à vue, dépôts à terme et bons de caisse.",
    "Classer un crédit selon sa durée initiale.",
    "Enregistrer les intérêts courus en créances et dettes rattachées.",
  ],
  B4: [
    "Suivre le parcours d'un chèque ou d'un effet remis à l'encaissement.",
    "Comptabiliser les opérations de compensation à la BCC.",
    "Utiliser les comptes de liaison siège-agences et apurer les suspens.",
  ],
  B5: [
    "Comptabiliser le refinancement auprès de la BCC et la réserve obligatoire.",
    "Distinguer comptes Nostri et Lori chez les correspondants.",
    "Enregistrer pensions, prêts interbancaires et mouvements de caisse.",
  ],
  B6: [
    "Classer et évaluer les titres dans leurs quatre portefeuilles.",
    "Suivre une opération de change à terme et convertir au cours moyen BCC.",
    "Enregistrer les engagements de financement et de garantie au hors-bilan.",
  ],
  B7: [
    "Déclasser une créance en souffrance et l'étendre à l'ensemble du client.",
    "Réserver les intérêts impayés vers le hors-bilan.",
    "Constituer les provisions et comptabiliser pertes et récupérations.",
  ],
  B8: [
    "Calculer le produit net bancaire et la cascade des soldes de gestion.",
    "Présenter les comptes annuels publiables d'une banque.",
    "Préparer les états périodiques remis à la BCC.",
  ],
  B9: [
    "Passer de la balance GCEC aux postes du bilan publiable.",
    "Présenter le hors-bilan, le compte de résultat et les flux de trésorerie d'une banque.",
    "Rédiger les informations attendues dans l'annexe.",
  ],
  B10: [
    "Calculer la marge d'intérêt, le coefficient d'exploitation, le coût du risque, le ROA et le ROE.",
    "Analyser la qualité du portefeuille de crédits et sa couverture.",
    "Évaluer la liquidité, la dollarisation et la solvabilité d'une banque.",
  ],
  B11: [
    "Décomposer les agios et les comptabiliser côté banque.",
    "Appliquer les dates de valeur et construire une échelle d'intérêts.",
    "Calculer l'escompte d'un effet, traiter un impayé et calculer le taux effectif.",
  ],
  B12: [
    "Expliquer affacturage, crédit-bail et crédit documentaire.",
    "Comptabiliser cautions, avals et garanties à première demande.",
    "Appliquer les obligations de connaissance du client et de lutte contre le blanchiment.",
  ],

  // ── Recouvrement des créances et sûretés OHADA (après la Banque) ──
  RC1: [
    "Lire une balance âgée pour repérer les créances prioritaires.",
    "Organiser un calendrier de relances écrites et obtenir un engagement de paiement daté.",
    "Rédiger une mise en demeure qui prépare la procédure judiciaire.",
  ],
  RC2: [
    "Expliquer ce qu'est un titre exécutoire et pourquoi une facture n'en est pas un.",
    "Situer l'Acte uniforme révisé le 17 octobre 2023 et ses principaux apports.",
    "Distinguer les procédures simplifiées de recouvrement et les voies d'exécution.",
  ],
  RC3: [
    "Vérifier les conditions de l'injonction de payer : créance certaine, liquide et exigible.",
    "Rédiger la requête et réunir les pièces à joindre.",
    "Suivre les délais de signification, d'opposition et de demande de formule exécutoire.",
  ],
  RC4: [
    "Choisir entre saisie-attribution, saisie de mobile money et saisie-vente selon les biens du débiteur.",
    "Suivre les étapes d'une saisie, de l'acte de l'huissier au paiement du créancier.",
    "Repérer les biens et les sommes insaisissables et les délais de contestation.",
  ],
  RC5: [
    "Distinguer les sûretés personnelles des sûretés réelles de l'Acte uniforme de 2010.",
    "Vérifier la validité d'un cautionnement et l'information due à la caution.",
    "Choisir la sûreté adaptée à une vente à crédit et la rendre opposable.",
  ],
  RC6: [
    "Conduire un dossier complet, de la relance à l'encaissement final.",
    "Passer les écritures SYSCOHADA de chaque étape : créance douteuse, dépréciation, frais, encaissement et perte.",
    "Établir le bilan chiffré d'un recouvrement et en tirer des règles pour la suite.",
  ],

  // ── Éducation financière ──
  EF1: [
    "Recenser ses revenus et ses dépenses du mois.",
    "Bâtir un budget mensuel réaliste, même avec des revenus irréguliers.",
    "Tenir son budget au quotidien et l'ajuster.",
  ],
  EF2: [
    "Fixer le montant de son fonds d'urgence.",
    "Choisir où garder son épargne : compte, coopérative, likelemba ou Mobile Money.",
    "Épargner régulièrement et tenir dans la durée.",
  ],
  EF3: [
    "Choisir le service financier adapté à chaque besoin.",
    "Comparer les frais d'un compte bancaire et du Mobile Money.",
    "Utiliser le Mobile Money en sécurité et garder la trace de ses opérations.",
  ],
  EF4: [
    "Calculer le coût total d'un crédit et lire un échéancier.",
    "Décider s'il faut emprunter et combien.",
    "Vérifier un contrat avant de signer et éviter les prêts trop chers.",
  ],
  EF5: [
    "Expliquer comment la baisse du franc fait monter les prix.",
    "Choisir la monnaie de son épargne et de ses dettes.",
    "Protéger son pouvoir d'achat face à l'inflation.",
  ],
  EF6: [
    "Reconnaître les trois signaux d'une arnaque financière.",
    "Choisir les assurances utiles à sa situation.",
    "Savoir à qui s'adresser pour faire valoir ses droits.",
  ],
  EF7: [
    "Classer les placements du plus prudent au plus risqué.",
    "Appliquer les règles de l'investisseur prudent et diversifier.",
    "Vérifier un projet ou un placement avant d'investir.",
  ],
  EF8: [
    "Établir son plan financier personnel en cinq étapes.",
    "Préparer sa retraite et connaître ses droits auprès de la CNSS.",
    "Organiser ses papiers pour protéger sa famille.",
  ],

  // ── Éthique ──
  ET1: [
    "Distinguer éthique, morale, déontologie et droit.",
    "Identifier les valeurs qui entrent en jeu dans une décision.",
    "Appliquer les tests du journal, du miroir et de la règle générale.",
  ],
  ET2: [
    "Distinguer un vrai dilemme d'une simple tentation.",
    "Repérer les parties prenantes et les valeurs en conflit.",
    "Résoudre un dilemme avec la méthode en sept étapes, en cherchant une troisième voie.",
  ],
  ET3: [
    "Expliquer le conséquentialisme, la déontologie de Kant, l'éthique des vertus, le care et l'Ubuntu.",
    "Analyser le dilemme du tramway et le dilemme de Heinz avec plusieurs grilles.",
    "Situer un raisonnement dans les niveaux du développement moral de Kohlberg.",
  ],
  ET4: [
    "Reconnaître la corruption, le détournement, le favoritisme et la concussion.",
    "Décider s'il faut accepter ou refuser un cadeau.",
    "Déclarer un conflit d'intérêts et se retirer de la décision.",
  ],
  ET5: [
    "Appliquer les cinq principes fondamentaux du code de l'IESBA.",
    "Identifier les cinq menaces et choisir les sauvegardes adaptées.",
    "Résister à une pression pour « arranger » les comptes, en gardant une trace écrite.",
  ],
  ET6: [
    "Respecter le secret professionnel et en connaître les limites.",
    "Suivre l'escalier de l'alerte : faits, canal interne, autorité, public.",
    "Distinguer l'alerte de bonne foi de la délation et des rumeurs.",
  ],
  ET7: [
    "Expliquer la redevabilité : transparence, justification, contrôle et sanction.",
    "Refuser un ordre manifestement illégal et demander un ordre écrit en cas de doute.",
    "Faire passer le bien commun avant la famille, le clan ou la région dans une décision publique.",
  ],
  ET8: [
    "Protéger les données personnelles : finalité, consentement et sécurité.",
    "Vérifier une information avant de la partager et garder un humain responsable des décisions de l'IA.",
    "Raisonner sur le consentement éclairé, le travail des enfants et les générations futures.",
  ],

  // ── Fraude et corruption (après l'Éthique) ──
  FC1: [
    "Distinguer la fraude, qui trompe, de la corruption, qui échange un avantage contre l'usage d'une fonction.",
    "Nommer six pratiques punies par le Code pénal : corruption active et passive, sollicitation, concussion, détournement, trafic d'influence.",
    "Décrire la mécanique commune : un pouvoir, une demande ou une offre, un avantage indu, un acte et une victime.",
  ],
  FC2: [
    "Situer les infractions de probité dans le Code pénal congolais, articles 145 à 150 g.",
    "Citer les sept actes de l'article 147 bis et les peines de la corruption simple et aggravée.",
    "Expliquer la confiscation, la protection des témoins et les engagements internationaux de la RDC.",
  ],
  FC3: [
    "Reconnaître la mendicité corruptive : une demande d'argent pour un service déjà dû.",
    "Qualifier la demande selon son auteur : sollicitation de l'agent public ou corruption dans le secteur privé.",
    "Répondre poliment, sans payer ni se mettre en danger, et signaler au bon endroit.",
  ],
  FC4: [
    "Identifier les postes et les processus les plus exposés à la corruption.",
    "Repérer les signaux d'alerte chez une personne, un fournisseur ou un dossier.",
    "Construire une cartographie simple des risques avec une matrice probabilité et impact.",
  ],
  FC5: [
    "Expliquer le triangle de la fraude : pression, opportunité et rationalisation.",
    "Reconnaître les grands schémas de fraude en entreprise et les contrôles qui les arrêtent.",
    "Citer les infractions des dirigeants en droit OHADA : comptes inexacts, dividendes fictifs, abus de biens sociaux.",
  ],
  FC6: [
    "Décrire les trois étapes du blanchiment : placement, empilement et intégration.",
    "Présenter les points clés de la loi n° 22/068 de 2022 et le rôle de la CENAREF.",
    "Repérer une opération suspecte et savoir quand une déclaration de soupçon s'impose.",
  ],
  FC7: [
    "Proposer des contrôles internes qui ferment les occasions de fraude et de corruption.",
    "Situer les institutions congolaises de contrôle et de lutte contre la corruption.",
    "Signaler un fait avec méthode : des faits datés, le bon canal et sa propre protection.",
  ],

  // ── SYSCOHADA révisé · Niveau 1 ──
  S1: [
    "Situer l'OHADA, l'AUDCIF de 2017 et les deux systèmes comptables (normal et minimal de trésorerie).",
    "Appliquer les principes comptables et repérer leur violation.",
    "Lister les obligations d'une entreprise : livres, pièces, inventaire, états financiers, dépôt et conservation.",
  ],
  S2: [
    "Décider du côté débit ou crédit d'une opération avec la règle emploi-ressource.",
    "Passer une écriture équilibrée au journal, TVA comprise.",
    "Reporter au grand livre, établir la balance et rechercher une erreur.",
  ],
  S3: [
    "Situer un compte dans les neuf classes et lire son numéro.",
    "Classer les postes à l'actif ou au passif d'un bilan.",
    "Présenter un bilan équilibré sans compenser avoirs et découverts.",
  ],
  S4: [
    "Distinguer les activités ordinaires et les opérations HAO.",
    "Calculer la marge commerciale, la valeur ajoutée, l'EBE et les résultats successifs.",
    "Constater l'impôt sur le résultat et en déduire le résultat net.",
  ],
  S5: [
    "Calculer le net commercial, le net financier et la TVA d'une facture.",
    "Enregistrer une facture et un avoir chez l'acheteur et chez le vendeur.",
    "Traiter l'escompte, les frais accessoires et les avances.",
  ],
  S6: [
    "Utiliser les comptes de TVA facturée, récupérable, due et de crédit.",
    "Liquider la TVA du mois et passer son paiement avant le 15 du mois suivant.",
    "Reconnaître une facture qui ne permet pas de déduire la TVA.",
  ],
  S7: [
    "Enregistrer les règlements par banque, caisse et virement de fonds.",
    "Comptabiliser une lettre de change ou un billet à ordre chez les deux parties.",
    "Calculer et comptabiliser l'escompte d'un effet jusqu'à l'échéance.",
  ],
  S8: [
    "Passer les écritures de stock initial et de stock final en inventaire intermittent.",
    "Calculer le coût d'achat des marchandises vendues.",
    "Valoriser les sorties au CUMP et en PEPS, et déprécier un stock.",
  ],
  S9: [
    "Passer du salaire brut au net à payer (CNSS, IPR).",
    "Calculer les charges patronales (CNSS, INPP, ONEM) et le coût employeur.",
    "Enregistrer la paie, une avance sur salaire et le paiement du net.",
  ],
  S10: [
    "Déterminer le coût d'entrée d'une immobilisation.",
    "Établir un plan d'amortissement linéaire au prorata temporis.",
    "Comptabiliser la cession d'une immobilisation et sa plus ou moins-value.",
  ],
  S11: [
    "Distinguer provision pour risques et dépréciation d'actif.",
    "Traiter un client douteux, puis sa perte définitive.",
    "Constituer et reprendre une provision pour litige.",
  ],
  S12: [
    "Passer les charges et produits constatés d'avance, à payer et à recevoir.",
    "Enchaîner les travaux de clôture jusqu'aux états financiers.",
    "Affecter le bénéfice : réserve légale, dividendes et report à nouveau.",
  ],

  // ── Code minier ──
  MI1: [
    "Expliquer pourquoi le sous-sol appartient à l'État et ce que cela implique pour le propriétaire du sol.",
    "Distinguer mines, carrières et substances stratégiques.",
    "Situer le rôle du ministre, du Cadastre minier, des provinces et du SAEMAPE.",
  ],
  MI2: [
    "Décrire les durées du Permis de recherches et du Permis d'exploitation.",
    "Lister les conditions d'octroi : EIES, PGES, cahier des charges, 10 % à l'État et 10 % de Congolais.",
    "Calculer la part minimale de l'État après un ou plusieurs renouvellements.",
  ],
  MI3: [
    "Identifier qui peut exploiter dans une zone d'exploitation artisanale.",
    "Suivre le circuit légal du minerai, de la coopérative au comptoir agréé.",
    "Refuser un minerai sans traçabilité et connaître les sanctions liées au travail des enfants.",
  ],
  MI4: [
    "Déterminer le taux de redevance applicable à une substance.",
    "Calculer la redevance sur la valeur commerciale brute et sa répartition 50 / 25 / 15 / 10.",
    "Expliquer l'impôt sur les bénéfices, l'impôt sur les superprofits et la stabilité de 5 ans.",
  ],
  MI5: [
    "Vérifier les obligations environnementales : EIES, PGES, certificat et réhabilitation.",
    "Calculer la dotation communautaire minimale de 0,3 % du chiffre d'affaires.",
    "Faire valoir le droit à indemnisation et à réparation des riverains.",
  ],
  MI6: [
    "Dire ce que la transparence oblige à publier : contrats, paiements, statistiques, propriétaires réels.",
    "Expliquer le rôle de l'ITIE et du FOMIN.",
    "Appliquer les règles de contenu local et repérer un montage de prête-nom.",
  ],

  // ── IFRS ──
  IF1: [
    "Expliquer en quoi la logique des IFRS (substance, contrôle, pertes attendues) diffère du SYSCOHADA.",
    "Situer une question dans la carte des normes et citer les normes du socle (cadre conceptuel, IFRS 18, IAS 7, 8 et 10).",
    "Distinguer une correction d'erreur (rétrospective) d'un changement d'estimation (prospectif).",
  ],
  IF2: [
    "Appliquer le test SPPI et le modèle de gestion pour classer un actif financier selon IFRS 9.",
    "Classer une juste valeur dans les niveaux 1, 2 ou 3 d'IFRS 13.",
    "Distinguer une dette d'un instrument de capitaux propres selon IAS 32.",
  ],
  IF3: [
    "Calculer la valeur initiale d'un crédit et son taux d'intérêt effectif.",
    "Établir le tableau du coût amorti et passer les écritures d'intérêts.",
    "Expliquer pourquoi les frais de dossier sont étalés dans la marge d'intérêt.",
  ],
  IF4: [
    "Classer un crédit en stade 1, 2 ou 3 selon les jours de retard et la dégradation du risque.",
    "Calculer une perte attendue avec EAD, PD et LGD et l'effet falaise du stade 2.",
    "Citer les informations sur les risques exigées par IFRS 7.",
  ],
  IF5: [
    "Appliquer les 5 étapes d'IFRS 15 à un forfait bancaire et calculer le passif sur contrat.",
    "Calculer la dette locative et le droit d'utilisation d'un bail selon IFRS 16.",
    "Comparer la charge IFRS 16 et la charge de loyer du SYSCOHADA.",
  ],
  IF6: [
    "Déterminer un impôt différé actif ou passif à partir de la valeur comptable et de la base fiscale.",
    "Appliquer le cours de clôture ou le cours historique selon la nature monétaire d'un élément en USD.",
    "Expliquer la monnaie fonctionnelle et le retraitement en cas d'hyperinflation.",
  ],
  IF7: [
    "Calculer un amortissement par composants et réaliser le test de dépréciation d'une UGT.",
    "Décider entre provision, passif éventuel ou rien selon IAS 37, et mesurer la provision.",
    "Reconnaître les actifs relevant d'IAS 38, d'IAS 40, d'IFRS 5 et les engagements d'IAS 19.",
  ],
  IF8: [
    "Analyser le contrôle d'une entité avec les trois critères d'IFRS 10.",
    "Calculer un goodwill et choisir entre intégration globale, mise en équivalence et juste valeur.",
    "Identifier les informations sur les parties liées, les secteurs et le résultat par action.",
  ],

  // ── Documents commerciaux ──
  DC1: [
    "Ordonner les documents d'une vente, de la demande de prix au reçu.",
    "Identifier l'émetteur de chaque document et ce qu'il prouve.",
    "Distinguer les documents qui se comptabilisent de ceux qui ne se comptabilisent pas.",
  ],
  DC2: [
    "Rédiger ou contrôler un devis complet, avec sa durée de validité.",
    "Expliquer à quoi sert une facture pro forma et pourquoi elle doit rester exacte.",
    "Passer un bon de commande qui engage et suivre un acompte en 4091 ou 4191.",
  ],
  DC3: [
    "Réceptionner une livraison et formuler des réserves précises sur le bon de livraison.",
    "Distinguer le bon de livraison, le bon de réception et la lettre de voiture.",
    "Constater à la clôture une livraison non facturée en 408 ou en 418.",
  ],
  DC4: [
    "Vérifier les mentions d'une facture et reconnaître une facture normalisée.",
    "Distinguer rabais, remise, ristourne et escompte.",
    "Calculer en cascade le net commercial, le net financier, la TVA à 16 % et le net à payer.",
  ],
  DC5: [
    "Corriger une facture par une facture d'avoir ou par une note de débit.",
    "Choisir un mode de règlement et en conserver la preuve.",
    "Établir et lire un relevé de compte client.",
  ],
  DC6: [
    "Comptabiliser la facture, l'avoir et le règlement chez le vendeur et chez l'acheteur.",
    "Appliquer le rapprochement à trois voies avant tout paiement.",
    "Numéroter, classer et conserver les pièces pendant dix ans.",
  ],

  // ── Administration des entreprises ──
  AE1: [
    "Identifier les parties prenantes d'une entreprise et leurs attentes.",
    "Analyser l'environnement avec la méthode PESTEL.",
    "Comparer les formes juridiques OHADA et les organes de gouvernance.",
  ],
  AE2: [
    "Dessiner un organigramme et choisir une structure adaptée.",
    "Rédiger une fiche de poste et déléguer avec contrôle.",
    "Cartographier les processus de pilotage, de réalisation et de support.",
  ],
  AE3: [
    "Adapter son style de leadership à la compétence et à la motivation de chacun.",
    "Prendre une décision avec méthode et en assurer le suivi.",
    "Motiver une équipe et animer une réunion qui débouche sur des décisions.",
  ],
  AE4: [
    "Conduire un recrutement, de la fiche de poste à l'intégration.",
    "Fixer des objectifs SMART lors de l'entretien annuel.",
    "Construire un plan de formation et préserver le climat social.",
  ],
  AE5: [
    "Segmenter un marché et définir un positionnement.",
    "Construire un marketing mix et fixer un prix au-dessus du coût de revient.",
    "Traiter une réclamation et fidéliser la clientèle.",
  ],
  AE6: [
    "Appliquer la roue de Deming (PDCA) à un problème de qualité.",
    "Analyser les causes avec Ishikawa et les priorités avec Pareto.",
    "Mettre en place et faire durer les 5S.",
  ],
  AE7: [
    "Traduire des objectifs en budget mensuel.",
    "Calculer et analyser les écarts entre le budget et le réalisé.",
    "Construire un tableau de bord de cinq à sept indicateurs avec cibles et voyants.",
  ],

  // ── Droit du travail ──
  DT1: [
    "Définir le travailleur, l'employeur et le contrat de travail au sens du Code.",
    "Appliquer les règles d'âge pour travailler.",
    "Hiérarchiser les textes : Code du travail, loi de 2016, arrêtés et conventions.",
  ],
  DT2: [
    "Choisir entre CDD et CDI et en connaître les limites.",
    "Embaucher dans les règles : contrat écrit, mentions, visite médicale, déclaration.",
    "Appliquer la durée et la fin de la période d'essai.",
  ],
  DT3: [
    "Énumérer les obligations du travailleur et de l'employeur.",
    "Appliquer les sanctions disciplinaires autorisées et leur procédure.",
    "Gérer la suspension du contrat (maladie, maternité) et protéger la femme enceinte.",
  ],
  DT4: [
    "Contrôler la durée du travail et calculer les heures supplémentaires majorées.",
    "Payer le salaire dans les règles et respecter le SMIG.",
    "Calculer le congé annuel et accorder les congés de circonstance.",
  ],
  DT5: [
    "Distinguer rupture d'un commun accord, licenciement pour motif valable et faute lourde.",
    "Calculer la durée du préavis et l'indemnité compensatoire avec le simulateur.",
    "Établir le décompte final et le certificat de travail, et repérer un licenciement abusif.",
  ],
  DT6: [
    "Suivre le parcours d'un litige : inspection, conciliation, tribunal du travail.",
    "Respecter les délais de prescription.",
    "Expliquer le rôle des syndicats, de la délégation syndicale et les sanctions du Code.",
  ],

  // ── La paie en RDC (après le Droit du travail) ──
  PA1: [
    "Lire les quatre blocs d'un bulletin de paie : gains, éléments immunisés, retenues et net.",
    "Expliquer le passage du brut au net, puis au coût total pour l'employeur.",
    "Citer les obligations de l'employeur à chaque paie : délai, bulletin écrit et SMIG.",
  ],
  PA2: [
    "Calculer des heures supplémentaires majorées de 30 %, 60 % ou 100 %.",
    "Trier les gains entre assiette et éléments immunisés, logement au-delà de 30 % compris.",
    "Établir un bulletin complet avec le simulateur de paie.",
  ],
  PA3: [
    "Appliquer le barème mensuel de la retenue d'impôt sur les salaires, tranche par tranche.",
    "Calculer la réduction pour charges de famille et sa limite au-delà de la 3e tranche.",
    "Convertir en francs un salaire convenu en dollars avant de calculer la retenue.",
  ],
  PA4: [
    "Préparer l'état récapitulatif des montants à reverser à la CNSS, à la DGI, à l'INPP et à l'ONEM.",
    "Respecter le calendrier du 15 du mois suivant et les priorités quand la trésorerie est tendue.",
    "Contrôler les déclarations avant envoi et archiver les preuves de paiement.",
  ],
  PA5: [
    "Passer les écritures des salaires, des retenues, des avances et des charges patronales.",
    "Enregistrer les règlements et vérifier que les comptes de paie sont soldés.",
    "Constater à la clôture les congés acquis non pris et les charges qui s'y rattachent.",
  ],
  PA6: [
    "Organiser le contrôle interne de la paie et la séparation des tâches.",
    "Réaliser les rapprochements mensuels et la revue analytique de la masse salariale.",
    "Détecter les fraudes de paie et établir le décompte final d'un départ.",
  ],
  // Anglais : les phrasal verbs (src/anglais)
  PV1: [
    "Choisir entre get in et get on selon le véhicule (taxi ou bus).",
    "Dire descendre d'un taxi ou d'un bus avec get out of et get off.",
    "Employer get to pour dire où et quand on arrive.",
  ],
  PV2: [
    "Distinguer put on (l'action de mettre) et wear (l'état de porter).",
    "Employer take off, try on et pick out dans une boutique ou au marché.",
    "Utiliser dress up pour une cérémonie, au bon temps du passé.",
  ],
  PV3: [
    "Choisir la bonne particule après look : at, for, after ou up.",
    "Construire look forward to avec un nom ou un verbe en -ing.",
    "Comprendre ces verbes dans une conversation et un e-mail.",
  ],
  PV4: [
    "Rédiger une demande avec fill in, hand in et set up.",
    "Annoncer une mission avec carry out et rappeler de faire un back up.",
    "Comprendre les phrasal verbs courants des e-mails professionnels.",
  ],
  PV5: [
    "Mener un appel avec hold on, call back et hang up.",
    "Signaler un problème en réunion avec point out.",
    "Placer correctement le pronom dans un phrasal verb séparable.",
  ],
  PV6: [
    "Parler d'un prêt avec pay back et refuser une offre avec turn down.",
    "Décrire un manque avec run out of et une économie avec cut down on.",
    "Comprendre take over dans une actualité économique.",
  ],
};

// Objectifs d'un module : son champ propre (tableau, ou texte d'une ligne par objectif), sinon la table ci-dessus
export function objectifsModule(m) {
  if (!m) return [];
  const propres = Array.isArray(m.objectifs) ? m.objectifs : typeof m.objectifs === "string" ? m.objectifs.split("\n") : [];
  const nets = propres.map(s => String(s).trim()).filter(Boolean);
  if (nets.length) return nets;
  return OBJECTIFS_MODULES[m.id] || OBJECTIFS_MODULES[m.code] || [];
}
