// ══════════════════ ANGLAIS : LES PHRASAL VERBS — CONTENU DES 6 MODULES ══════════════════
// Contenu original (situations de Kinshasa et du bureau). Chaque fiche : v (le phrasal verb), part (la particule),
// sens (en français), ex (exemple en anglais : les mots entre crochets sont mis en valeur), fr (traduction), scene (dessin,
// src/anglais/Dessins.jsx). Les QCM de l'examen final et les défis des jeux sont produits à partir des fiches (src/anglais/modules.js).

export const PARTICULES = ["in", "on", "off", "out", "out of", "up", "down", "at", "for", "after", "back", "over", "to", "forward to", "down on", "away"];

export const CONTENU = [
  { id: "PV1", titre: "Se déplacer : get in, get on, get off, get out of, get to", court: "Se déplacer", ico: "bus", col: "#EA580C", duree: "30 min", libre: true,
    resume: "Monter et descendre d'un taxi, d'un bus ou d'un avion, et arriver à destination : la règle du petit véhicule et du transport public.",
    essentiel: "Un **phrasal verb** est un verbe suivi d'une petite particule (**in, on, off, out, up…**) qui change son sens. Pour les transports, la règle est visuelle. Dans un **petit véhicule** où l'on est assis (voiture, taxi), on dit **get in** pour monter et **get out of** pour descendre. Dans un **transport public** ou un grand véhicule où l'on peut se tenir debout (bus, train, avion, bateau), et sur une moto ou un vélo, on dit **get on** et **get off**. Pour dire simplement « arriver quelque part », on emploie **get to** : I got to the office at eight.",
    fiches: [
      { v: "get in", part: "in", sens: "Monter dans un petit véhicule où l'on est assis (voiture, taxi).", ex: "She [got in] the taxi at Victoire.", fr: "Elle est montée dans le taxi à Victoire.", scene: "taxiIn" },
      { v: "get out of", part: "out of", sens: "Descendre d'un petit véhicule (voiture, taxi).", ex: "Papa Kalala [got out of] the car in front of the bank.", fr: "Papa Kalala est descendu de la voiture devant la banque.", scene: "taxiOut" },
      { v: "get on", part: "on", sens: "Monter dans un transport public ou un grand véhicule (bus, avion, bateau, moto).", ex: "We [got on] the bus to Gombe.", fr: "Nous sommes montés dans le bus pour la Gombe.", scene: "busOn" },
      { v: "get off", part: "off", sens: "Descendre d'un transport public ou d'une moto.", ex: "[Get off] the bus at the next stop.", fr: "Descends du bus au prochain arrêt.", scene: "busOff" },
      { v: "get to", part: "to", sens: "Arriver à un endroit (langage courant).", ex: "I [got to] the office at eight.", fr: "Je suis arrivé au bureau à huit heures.", scene: "arriver" },
    ],
    tableau: { titre: "In / out of ou on / off ?", entetes: ["Véhicule", "Monter", "Descendre"], lignes: [
      ["Voiture, taxi (on est assis dedans)", "get in", "get out of"], ["Bus, train, avion, bateau", "get on", "get off"],
      ["Moto, vélo (on est dessus)", "get on", "get off"], ["Arriver à destination", "get to + lieu", "—"]] },
    pieges: ["Dire « get in the bus » : pour un bus, un train ou un avion, on dit **get on the bus**.",
      "Oublier **of** : on dit **get out of the car**.",
      "Dire « get to home » : avec **home**, pas de préposition : **I got home late**."],
    narration: ["Ce module présente les phrasal verbs des transports.", "Dans une voiture ou un taxi, où l'on est assis, on dit get in pour monter et get out of pour descendre.",
      "Dans un bus, un train, un avion ou sur une moto, on dit get on et get off.", "Get to signifie arriver quelque part : I got to the office at eight.",
      "Retenez l'image : dans un petit véhicule, on entre dedans ; dans un transport public, on monte dessus."] },

  { id: "PV2", titre: "S'habiller : put on, take off, try on, dress up, pick out", court: "S'habiller", ico: "shirt", col: "#DB2777", duree: "30 min",
    resume: "Mettre, enlever, essayer, s'habiller pour une occasion et choisir un vêtement, sans confondre put on et wear.",
    essentiel: "Les vêtements ont leurs phrasal verbs. **Put on** : mettre un vêtement (l'action). **Take off** : l'enlever. **Try on** : l'essayer en boutique pour voir s'il va bien. **Dress up** : s'habiller élégamment pour une occasion. **Pick out** : choisir parmi plusieurs. Attention : **wear** (porter) n'est pas un phrasal verb, il décrit l'état : she **puts on** her pagne in the morning and **wears** it all day.",
    fiches: [
      { v: "put on", part: "on", sens: "Mettre un vêtement, des chaussures, un accessoire (l'action).", ex: "Mama Nsimba [put on] her jacket.", fr: "Mama Nsimba a mis sa veste.", scene: "veste" },
      { v: "take off", part: "off", sens: "Enlever un vêtement ou des chaussures.", ex: "He [took off] his shoes at the door.", fr: "Il a enlevé ses chaussures à la porte.", scene: "chaussures" },
      { v: "try on", part: "on", sens: "Essayer un vêtement pour voir s'il va bien.", ex: "She [tried on] the dress at the market.", fr: "Elle a essayé la robe au marché.", scene: "miroir" },
      { v: "dress up", part: "up", sens: "S'habiller élégamment pour une occasion.", ex: "They [dressed up] for the wedding.", fr: "Ils se sont mis sur leur trente et un pour le mariage.", scene: "mariage" },
      { v: "pick out", part: "out", sens: "Choisir parmi plusieurs.", ex: "Grace [picked out] a blue shirt.", fr: "Grace a choisi une chemise bleue.", scene: "choisir" },
    ],
    tableau: { titre: "Put on ou wear ?", entetes: ["Verbe", "Ce qu'il exprime", "Exemple"], lignes: [
      ["put on", "L'action de mettre", "I put on my tie at seven."], ["wear", "L'état : on l'a sur soi", "I wear a tie at work."],
      ["take off", "L'action d'enlever", "Take off your cap, please."], ["try on", "Essayer avant d'acheter", "Can I try on this suit?"]] },
    pieges: ["Dire « I put on a tie every day » pour l'habitude : on dit **I wear a tie every day**.",
      "Confondre **dress up** (s'habiller chic) et **get dressed** (s'habiller tout court).",
      "Oublier le passé irrégulier : put → **put**, take → **took**."],
    narration: ["Ce module présente les phrasal verbs des vêtements.", "Put on signifie mettre un vêtement, take off signifie l'enlever.",
      "Try on, c'est essayer un vêtement avant de l'acheter.", "Dress up, c'est s'habiller élégamment pour une fête ou un mariage, et pick out, c'est choisir.",
      "Attention : wear, porter, décrit l'état ; put on décrit l'action de mettre."] },

  { id: "PV3", titre: "Regarder et chercher : look at, look for, look after, look up, look forward to", court: "Regarder et chercher", ico: "eye", col: "#0891B2", duree: "30 min",
    resume: "Cinq sens de look selon la particule : regarder, chercher, s'occuper de, vérifier une information, attendre avec impatience.",
    essentiel: "Avec **look**, la particule fait tout le sens. **Look at** : diriger les yeux vers. **Look for** : chercher ce qu'on a perdu ou ce qu'on veut obtenir. **Look after** : prendre soin de quelqu'un ou de quelque chose. **Look up** : chercher une information (dictionnaire, internet). **Look forward to** : attendre avec impatience ; il est suivi d'un nom ou d'un verbe en **-ing** : I look forward to **meeting** you.",
    fiches: [
      { v: "look at", part: "at", sens: "Regarder, diriger les yeux vers quelque chose.", ex: "[Look at] this photo of the river.", fr: "Regarde cette photo du fleuve.", scene: "photo" },
      { v: "look for", part: "for", sens: "Chercher (un objet perdu, un emploi…).", ex: "He is [looking for] his keys.", fr: "Il cherche ses clés.", scene: "cles" },
      { v: "look after", part: "after", sens: "S'occuper de, prendre soin de.", ex: "She [looks after] her little brother.", fr: "Elle s'occupe de son petit frère.", scene: "soin" },
      { v: "look up", part: "up", sens: "Chercher une information (dictionnaire, internet).", ex: "I [looked up] the word online.", fr: "J'ai cherché le mot en ligne.", scene: "dico" },
      { v: "look forward to", part: "forward to", sens: "Attendre avec impatience (+ nom ou verbe en -ing).", ex: "We [look forward to] the holidays.", fr: "Nous attendons les vacances avec impatience.", scene: "vacances" },
    ],
    tableau: { titre: "Look + particule : la bonne question", entetes: ["Phrasal verb", "Question à se poser", "Exemple"], lignes: [
      ["look at", "Où sont mes yeux ?", "Look at the board."], ["look for", "Qu'est-ce que je n'ai pas encore ?", "I'm looking for a job."],
      ["look after", "De qui ou de quoi je m'occupe ?", "Who looks after the shop?"], ["look up", "Quelle information je vérifie ?", "Look up the exchange rate."]] },
    pieges: ["Dire « I look forward to meet you » : après **to**, il faut **-ing** : I look forward to **meeting** you.",
      "Confondre **look for** (chercher) et **look after** (garder, s'occuper de).",
      "Oublier **at** : on dit **look at the screen**."],
    narration: ["Ce module présente cinq sens du verbe look.", "Look at, c'est regarder ; look for, c'est chercher.",
      "Look after, c'est s'occuper de quelqu'un, par exemple d'un petit frère.", "Look up, c'est chercher une information dans un dictionnaire ou sur internet.",
      "Look forward to, c'est attendre avec impatience ; après to, le verbe prend la forme en -ing : looking forward to meeting you."] },

  { id: "PV4", titre: "Au bureau : fill in, hand in, set up, carry out, back up", court: "Au bureau", ico: "briefcase", col: "#4F46E5", duree: "30 min",
    resume: "Les phrasal verbs des e-mails et des réunions : remplir, remettre, organiser, réaliser une mission, sauvegarder.",
    essentiel: "Au travail, les phrasal verbs sont partout dans les e-mails et les réunions. **Fill in** : remplir un formulaire. **Hand in** : remettre un document à un responsable (rapport, devoir, lettre de démission). **Set up** : installer, organiser ou créer (une salle, une réunion, une entreprise). **Carry out** : réaliser, effectuer (une mission, un audit, une enquête). **Back up** : sauvegarder des fichiers, ou soutenir quelqu'un.",
    fiches: [
      { v: "fill in", part: "in", sens: "Remplir un formulaire, une fiche.", ex: "Please [fill in] this form.", fr: "Veuillez remplir ce formulaire.", scene: "formulaire" },
      { v: "hand in", part: "in", sens: "Remettre un document à un responsable.", ex: "Tshala [handed in] her report on Friday.", fr: "Tshala a remis son rapport vendredi.", scene: "remettre" },
      { v: "set up", part: "up", sens: "Installer, organiser, créer.", ex: "We [set up] the meeting room.", fr: "Nous avons installé la salle de réunion.", scene: "salle" },
      { v: "carry out", part: "out", sens: "Réaliser, effectuer (une mission, un audit).", ex: "The auditors [carried out] a stock count.", fr: "Les auditeurs ont effectué un inventaire du stock.", scene: "audit" },
      { v: "back up", part: "up", sens: "Sauvegarder des fichiers (ou soutenir quelqu'un).", ex: "[Back up] your files every evening.", fr: "Sauvegardez vos fichiers chaque soir.", scene: "sauvegarde" },
    ],
    tableau: { titre: "Dans un e-mail professionnel", entetes: ["Phrase", "Traduction"], lignes: [
      ["Could you fill in the attached form?", "Pourriez-vous remplir le formulaire joint ?"], ["Please hand in your reports by Friday.", "Merci de remettre vos rapports avant vendredi."],
      ["Let's set up a call next week.", "Organisons un appel la semaine prochaine."], ["The audit will be carried out in March.", "L'audit sera réalisé en mars."]] },
    pieges: ["Dire « fill » seul pour un formulaire : on dit **fill in** (ou **fill out** en anglais américain).",
      "Confondre **set up** (installer, créer) et **set off** (partir en voyage).",
      "Écrire « backup » (le nom : une sauvegarde) au lieu de **back up** (le verbe : sauvegarder)."],
    narration: ["Ce module présente les phrasal verbs du bureau.", "Fill in, c'est remplir un formulaire ; hand in, c'est remettre un document à un responsable.",
      "Set up, c'est installer ou organiser, par exemple une salle de réunion.", "Carry out, c'est réaliser une mission, comme un inventaire du stock.",
      "Back up, c'est sauvegarder ses fichiers : faites-le chaque soir."] },

  { id: "PV5", titre: "Au téléphone et en réunion : call back, hang up, hold on, point out, go over", court: "Communiquer", ico: "phone", col: "#16A34A", duree: "30 min",
    resume: "Rappeler, raccrocher, faire patienter, signaler une erreur et revoir un document : l'anglais du téléphone et des réunions.",
    essentiel: "Pour téléphoner et animer une réunion en anglais : **call back** : rappeler quelqu'un. **Hang up** : raccrocher. **Hold on** : patienter un instant (« ne quittez pas »). **Point out** : signaler, faire remarquer. **Go over** : revoir, examiner en détail (un document, des chiffres). Certains se séparent pour accueillir le pronom : I'll **call you back** ; d'autres non : let's **go over** the figures.",
    fiches: [
      { v: "call back", part: "back", sens: "Rappeler quelqu'un au téléphone.", ex: "I will [call] you [back] in ten minutes.", fr: "Je vous rappelle dans dix minutes.", scene: "rappeler" },
      { v: "hang up", part: "up", sens: "Raccrocher le téléphone.", ex: "He [hung up] before I could answer.", fr: "Il a raccroché avant que je puisse répondre.", scene: "raccrocher" },
      { v: "hold on", part: "on", sens: "Patienter un instant (au téléphone).", ex: "[Hold on], please. I will check.", fr: "Ne quittez pas, je vérifie.", scene: "patienter" },
      { v: "point out", part: "out", sens: "Signaler, faire remarquer (une erreur, un fait).", ex: "The accountant [pointed out] an error in the invoice.", fr: "Le comptable a signalé une erreur dans la facture.", scene: "signaler" },
      { v: "go over", part: "over", sens: "Revoir, examiner en détail.", ex: "Let's [go over] the budget together.", fr: "Revoyons le budget ensemble.", scene: "revoir" },
    ],
    tableau: { titre: "Phrases utiles", entetes: ["Situation", "Phrase"], lignes: [
      ["Faire patienter", "Hold on, please."], ["Promettre de rappeler", "I'll call you back this afternoon."], ["Ligne coupée", "Sorry, I think he hung up."],
      ["En réunion", "Let me point out one problem."], ["Avant de décider", "Let's go over the figures again."]] },
    pieges: ["Dire « recall » pour rappeler quelqu'un : en anglais courant, on dit **call back** (recall signifie surtout se souvenir).",
      "Placer le pronom après la particule : on dit **call me back**, pas « call back me ».",
      "Le passé de hang (raccrocher) est **hung up**."],
    narration: ["Ce module présente l'anglais du téléphone et des réunions.", "Call back, c'est rappeler ; hang up, c'est raccrocher.",
      "Hold on signifie patienter : hold on, please.", "Point out, c'est signaler, par exemple une erreur dans une facture.",
      "Go over, c'est revoir un document en détail, comme un budget."] },

  { id: "PV6", titre: "Argent et affaires : pay back, run out of, cut down on, take over, turn down", court: "Argent et affaires", ico: "coin", col: "#B45309", duree: "30 min",
    resume: "Rembourser, ne plus avoir de, réduire ses dépenses, reprendre une entreprise et refuser une offre.",
    essentiel: "Pour parler d'argent et d'entreprise : **pay back** : rembourser. **Run out of** : ne plus avoir de (stock, crédit téléphonique, carburant). **Cut down on** : réduire une consommation ou une dépense. **Take over** : reprendre, prendre le contrôle (d'une entreprise, d'une tâche). **Turn down** : refuser (une offre, une demande de prêt).",
    fiches: [
      { v: "pay back", part: "back", sens: "Rembourser de l'argent.", ex: "Junior [paid back] the loan in six months.", fr: "Junior a remboursé le prêt en six mois.", scene: "rembourser" },
      { v: "run out of", part: "out of", sens: "Ne plus avoir de, épuiser (stock, crédit, carburant).", ex: "We [ran out of] fuel near Kintambo.", fr: "Nous sommes tombés en panne de carburant près de Kintambo.", scene: "panne" },
      { v: "cut down on", part: "down on", sens: "Réduire (une dépense, une consommation).", ex: "The company [cut down on] travel costs.", fr: "L'entreprise a réduit ses frais de déplacement.", scene: "reduire" },
      { v: "take over", part: "over", sens: "Reprendre (une entreprise, une fonction).", ex: "A bigger bank [took over] the small one.", fr: "Une banque plus grande a repris la petite.", scene: "reprendre" },
      { v: "turn down", part: "down", sens: "Refuser une offre ou une demande.", ex: "She [turned down] the job offer.", fr: "Elle a refusé l'offre d'emploi.", scene: "refuser" },
    ],
    tableau: { titre: "L'argent au quotidien", entetes: ["Phrase", "Traduction"], lignes: [
      ["I'll pay you back on Friday.", "Je te rembourse vendredi."], ["We've run out of airtime.", "Nous n'avons plus de crédit téléphonique."],
      ["Let's cut down on expenses.", "Réduisons les dépenses."], ["The bank turned down my loan request.", "La banque a refusé ma demande de prêt."]] },
    pieges: ["Dire « reimburse » à l'oral : c'est correct mais formel ; dans la conversation, on dit **pay back**.",
      "Oublier **of** : **run out of money**, pas « run out money ».",
      "Confondre **turn down** (refuser) et **turn off** (éteindre)."],
    narration: ["Ce module présente les phrasal verbs de l'argent et des affaires.", "Pay back, c'est rembourser un prêt.",
      "Run out of, c'est ne plus avoir de quelque chose : we ran out of fuel.", "Cut down on, c'est réduire une dépense ; take over, c'est reprendre une entreprise.",
      "Turn down, c'est refuser une offre ou une demande."] },
];

// Texte d'un exemple : sans crochets / en segments [{ t, fort }] / avec la particule remplacée par un trou
export const exempleSimple = ex => ex.replace(/[[\]]/g, "");
export const segmentsExemple = ex => ex.split(/(\[[^\]]+\])/).filter(Boolean).map(t => (t[0] === "[" ? { t: t.slice(1, -1), fort: true } : { t, fort: false }));
export function exempleATrou(f, trou = "___") {
  const segs = segmentsExemple(f.ex);
  const i = segs.map((s, k) => (s.fort && new RegExp(`\\b${f.part}$`, "i").test(s.t) ? k : -1)).filter(k => k >= 0).pop();
  if (i == null) return null;
  return segs.map((s, k) => (k === i ? s.t.replace(new RegExp(`\\b${f.part}$`, "i"), trou) : s.t)).join("");
}
// Même phrase avec une autre particule (choix faux plausibles)
export function exempleAvec(f, autre) {
  const segs = segmentsExemple(f.ex);
  const i = segs.map((s, k) => (s.fort && new RegExp(`\\b${f.part}$`, "i").test(s.t) ? k : -1)).filter(k => k >= 0).pop();
  return segs.map((s, k) => (k === i ? s.t.replace(new RegExp(`\\b${f.part}$`, "i"), autre) : s.t)).join("");
}
