import { CONTENU } from "./fiches";

// ══════════════════ ANGLAIS : VERSION « ENGLISH ONLY » DU DIAPORAMA ══════════════════
// Pour l'immersion : le diaporama commenté du parcours d'anglais peut être suivi entièrement en anglais (sélecteur FR / EN).
// Anglais simple (niveau A2-B1) : titres, résumé, essentiel, objectifs, définitions des 30 verbes, tableaux et pièges.
// Les exemples des fiches et leurs traductions françaises (affichées en aide) viennent de src/anglais/fiches.js.

export const ANGLAIS = {
  PV1: { titre: "Getting around: get in, get on, get off, get out of, get to",
    resume: "Getting in and out of a taxi, a bus or a plane, and arriving: the small-vehicle rule and the public-transport rule.",
    essentiel: "A **phrasal verb** is a verb plus a small word, a particle, like **in, on, off, out** or **up**. The particle changes the meaning. For transport, think of a picture. In a **small vehicle** where you sit, like a car or a taxi, you **get in** and you **get out of** it. On **public transport** or a big vehicle where you can stand, like a bus, a train, a plane or a boat, and on a motorbike or a bike, you **get on** and you **get off**. To say that you arrive somewhere, use **get to**: I got to the office at eight.",
    objectifs: ["Choose between get in and get on for a taxi or a bus.", "Say how you leave a taxi or a bus with get out of and get off.", "Use get to to say where and when you arrive."],
    defs: { "get in": "To enter a small vehicle where you sit, like a car or a taxi.", "get out of": "To leave a small vehicle, like a car or a taxi.",
      "get on": "To enter public transport or a big vehicle: a bus, a plane, a boat, a motorbike.", "get off": "To leave public transport or a motorbike.",
      "get to": "To arrive at a place (everyday English)." },
    tableau: { titre: "In / out of or on / off?", entetes: ["Vehicle", "Enter", "Leave"], lignes: [
      ["Car, taxi (you sit inside)", "get in", "get out of"], ["Bus, train, plane, boat", "get on", "get off"],
      ["Motorbike, bike (you sit on it)", "get on", "get off"], ["Arrive at a place", "get to + place", "—"]] },
    pieges: ["Don't say « get in the bus »: for a bus, a train or a plane, say **get on the bus**.", "Don't forget **of**: say **get out of the car**.",
      "With **home**, there is no preposition: **I got home late**, not « I got to home »."] },

  PV2: { titre: "Getting dressed: put on, take off, try on, dress up, pick out",
    resume: "Putting on, taking off, trying on, dressing up and choosing clothes, without mixing up put on and wear.",
    essentiel: "Clothes have their own phrasal verbs. **Put on**: you start wearing something; it is an action. **Take off**: you remove it. **Try on**: you put it on in a shop to see if it fits. **Dress up**: you wear smart clothes for a special event. **Pick out**: you choose one thing from many. Be careful: **wear** is not a phrasal verb; it describes a state. She **puts on** her pagne in the morning and **wears** it all day.",
    objectifs: ["Tell the difference between put on, the action, and wear, the state.", "Use take off, try on and pick out in a shop or at the market.", "Use dress up for a ceremony, also in the past tense."],
    defs: { "put on": "To start wearing clothes, shoes or an accessory.", "take off": "To remove clothes or shoes.",
      "try on": "To put on clothes to see if they fit or look good.", "dress up": "To wear smart clothes for a special event.", "pick out": "To choose one thing from a group." },
    tableau: { titre: "Put on or wear?", entetes: ["Verb", "Meaning", "Example"], lignes: [
      ["put on", "The action of dressing", "I put on my tie at seven."], ["wear", "The state: it is on you", "I wear a tie at work."],
      ["take off", "The action of removing", "Take off your cap, please."], ["try on", "Testing before buying", "Can I try on this suit?"]] },
    pieges: ["For a habit, say **I wear a tie every day**, not « I put on a tie every day ».", "Don't mix up **dress up**, smart clothes, and **get dressed**, putting your clothes on.",
      "Irregular past forms: put becomes **put**, take becomes **took**."] },

  PV3: { titre: "Looking and searching: look at, look for, look after, look up, look forward to",
    resume: "Five meanings of look, depending on the particle: watch, search, take care of, check information, wait with pleasure.",
    essentiel: "With **look**, the particle gives the meaning. **Look at**: turn your eyes towards something. **Look for**: try to find something you lost or want. **Look after**: take care of someone or something. **Look up**: search for information in a dictionary or online. **Look forward to**: feel happy about something in the future. After it, use a noun or a verb in **-ing**: I look forward to **meeting** you.",
    objectifs: ["Choose the right particle after look: at, for, after or up.", "Build look forward to with a noun or a verb in -ing.", "Understand these verbs in a conversation and in an e-mail."],
    defs: { "look at": "To turn your eyes towards something.", "look for": "To try to find something, like a lost object or a job.",
      "look after": "To take care of someone or something.", "look up": "To search for information in a dictionary or online.",
      "look forward to": "To feel happy about something that will happen (+ noun or -ing)." },
    tableau: { titre: "Look + particle: ask the right question", entetes: ["Phrasal verb", "Question to ask", "Example"], lignes: [
      ["look at", "Where are my eyes?", "Look at the board."], ["look for", "What don't I have yet?", "I'm looking for a job."],
      ["look after", "Who or what do I take care of?", "Who looks after the shop?"], ["look up", "What information do I check?", "Look up the exchange rate."]] },
    pieges: ["After **look forward to**, use **-ing**: I look forward to **meeting** you, not « to meet you ».", "Don't mix up **look for**, to search, and **look after**, to take care of.",
      "Don't forget **at**: say **look at the screen**."] },

  PV4: { titre: "At the office: fill in, hand in, set up, carry out, back up",
    resume: "Phrasal verbs for e-mails and meetings: complete a form, give a document, organise, do a task, save files.",
    essentiel: "At work, phrasal verbs are everywhere in e-mails and meetings. **Fill in**: complete a form. **Hand in**: give a document to a manager or a teacher, like a report or a resignation letter. **Set up**: prepare, organise or create, like a room, a meeting or a company. **Carry out**: do a task or a mission, like an audit or a survey. **Back up**: save a copy of your files, or support someone.",
    objectifs: ["Write a request with fill in, hand in and set up.", "Announce a task with carry out and remind colleagues to back up.", "Understand the most common phrasal verbs in work e-mails."],
    defs: { "fill in": "To complete a form with information.", "hand in": "To give a document to a manager or a teacher.",
      "set up": "To prepare, organise or create something.", "carry out": "To do a task, a mission or an audit.", "back up": "To save a copy of your files (or to support someone)." },
    tableau: { titre: "In a work e-mail", entetes: ["Sentence", "Meaning"], lignes: [
      ["Could you fill in the attached form?", "Please complete the attached form."], ["Please hand in your reports by Friday.", "Give your reports before Friday."],
      ["Let's set up a call next week.", "Let's organise a call next week."], ["The audit will be carried out in March.", "The audit will be done in March."]] },
    pieges: ["Say **fill in** a form, or **fill out** in American English, not just « fill ».", "Don't mix up **set up**, to create or prepare, and **set off**, to start a journey.",
      "**Backup** is a noun, a copy; **back up** is the verb, to save."] },

  PV5: { titre: "On the phone and in meetings: call back, hang up, hold on, point out, go over",
    resume: "Calling back, hanging up, asking someone to wait, pointing out a mistake and checking a document: English for calls and meetings.",
    essentiel: "For phone calls and meetings: **call back**: phone someone again. **Hang up**: end a phone call. **Hold on**: wait a moment. **Point out**: show or mention a fact or a mistake. **Go over**: check something carefully, like a document or numbers. Some of these verbs can take a pronoun in the middle: I'll **call you back**. Others cannot: let's **go over** the figures.",
    objectifs: ["Handle a phone call with hold on, call back and hang up.", "Point out a problem in a meeting.", "Put the pronoun in the right place in a separable phrasal verb."],
    defs: { "call back": "To phone someone again.", "hang up": "To end a phone call.", "hold on": "To wait for a short time, on the phone.",
      "point out": "To show or mention a fact or a mistake.", "go over": "To check something carefully." },
    tableau: { titre: "Useful sentences", entetes: ["Situation", "Sentence"], lignes: [
      ["Ask someone to wait", "Hold on, please."], ["Promise to call again", "I'll call you back this afternoon."], ["The line is cut", "Sorry, I think he hung up."],
      ["In a meeting", "Let me point out one problem."], ["Before deciding", "Let's go over the figures again."]] },
    pieges: ["To phone someone again, say **call back**; recall usually means remember.", "Put the pronoun in the middle: **call me back**, not « call back me ».",
      "The past of hang, for a phone, is **hung up**."] },

  PV6: { titre: "Money and business: pay back, run out of, cut down on, take over, turn down",
    resume: "Paying back a loan, running out of something, spending less, taking over a company and refusing an offer.",
    essentiel: "To talk about money and business: **pay back**: return money that you borrowed. **Run out of**: have no more of something, like stock, phone credit or fuel. **Cut down on**: use or spend less of something. **Take over**: take control of a company or a job. **Turn down**: say no to an offer or a request.",
    objectifs: ["Talk about a loan with pay back and refuse an offer with turn down.", "Describe a shortage with run out of and a saving with cut down on.", "Understand take over in business news."],
    defs: { "pay back": "To return money that you borrowed.", "run out of": "To have no more of something, like stock, credit or fuel.",
      "cut down on": "To use or spend less of something.", "take over": "To take control of a company or a job.", "turn down": "To say no to an offer or a request." },
    tableau: { titre: "Money every day", entetes: ["Sentence", "Meaning"], lignes: [
      ["I'll pay you back on Friday.", "I'll return your money on Friday."], ["We've run out of airtime.", "We have no more phone credit."],
      ["Let's cut down on expenses.", "Let's spend less."], ["The bank turned down my loan request.", "The bank said no to my loan request."]] },
    pieges: ["In conversation, say **pay back**; « reimburse » is correct but formal.", "Don't forget **of**: **run out of money**.",
      "Don't mix up **turn down**, to refuse, and **turn off**, to switch off."] },
};

// Libellés des diapositives en anglais (src/parcours/diapos.js)
export const TEXTES_EN = { module: "Module", essentiel: "Key points", retenir: "Remember", pieges: "Common mistakes", objectifs: "By the end of this module, you will be able to",
  finTitre: "Well done!", finTexte: "You have finished this module. Now play the games to check what you remember.",
  finDit: "Well done! You have finished this module. Now play the games to check what you remember.", traduction: false, deuxPoints: ": ",
  debit: "Debit", credit: "Credit", liste: "; ", milliers: ",", si: "If", alors: "Then", option: "Option", pour: "For", contre: "Against",
  situation: "Situation.", interactif: "This is an interactive activity: try it, then press Next to continue.", badgeInteractif: "Interactive: try it, then press Next" };

// Le module, réécrit en anglais pour le diaporama : mêmes fiches (exemples, dessins), définitions anglaises
export function moduleEnAnglais(mod) {
  const a = ANGLAIS[mod.id], c = CONTENU.find(x => x.id === mod.id);
  if (!a || !c) return mod;
  const fiches = c.fiches.map(f => ({ ...f, sens: a.defs[f.v] }));
  return { ...mod, titre: a.titre, resume: a.resume, fiches,
    blocs: [
      { type: "essentiel", texte: a.essentiel },
      { type: "schema", kind: "fiches", titre: `The ${fiches.length} phrasal verbs of this module`, fiches },
      { type: "schema", kind: "tableau", ...a.tableau },
      { type: "schema", kind: "memoire", titre: "Practice: the memory game", paires: fiches.map(f => [f.v, f.sens]) },
      { type: "pieges", puces: a.pieges },
    ] };
}

// Version anglaise du parcours, pour le bouton FR | EN du diaporama (src/parcours/Diaporama.jsx) et la liste des voix HD
export const VERSION_PV_EN = { module: moduleEnAnglais, parcours: "English · phrasal verbs", objectifs: id => (ANGLAIS[id] || {}).objectifs || [], textes: TEXTES_EN, voix: "en" };
