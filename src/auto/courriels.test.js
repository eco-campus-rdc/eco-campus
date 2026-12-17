const { relancesEmail, messageDuJour, htmlRelance, MESSAGES, PLAFOND } = require("./courriels");

const JOUR = 86400000;
const MAINTENANT = Date.UTC(2026, 11, 10, 7, 0); // 10 décembre 2026, 8 h à Kinshasa
const DEPUIS = Date.UTC(2026, 11, 3, 9, 0);      // mise en route le 3 décembre
const jj = n => { const d = new Date(MAINTENANT - n * JOUR); return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`; };
const ESSAI_OFF = { actif: false };
const u = (x = {}) => ({ uid: "u1", nom: "Grace Ilunga", mail: "grace@example.com", createdAt: jj(40), lastLogin: MAINTENANT - 2 * JOUR, abonnement: "aucun", ...x });
const envois = (users, opt = {}) => relancesEmail(users, ESSAI_OFF, MAINTENANT, { depuis: DEPUIS, ...opt });

test("J+1 et J+3 après l'inscription, seulement si aucun module n'est commencé", () => {
  expect(envois([u({ createdAt: jj(1), lastLogin: MAINTENANT - JOUR })])[0]).toMatchObject({ type: "j1", cle: "mail-j1" });
  expect(envois([u({ createdAt: jj(4), lastLogin: MAINTENANT - 4 * JOUR })])[0]).toMatchObject({ type: "j3", cle: "mail-j3" });
  expect(envois([u({ createdAt: jj(4), scores: { "DC-DC1": { pct: 80 } } })])).toHaveLength(0);
  // déjà reçu : pas deux fois
  expect(envois([u({ createdAt: jj(1), relances: { "mail-j1": "x" } })])).toHaveLength(0);
});

test("10 jours sans connexion : une fois par période d'inactivité, pas au-delà de 45 jours", () => {
  const vu = MAINTENANT - 11 * JOUR;
  expect(envois([u({ lastLogin: vu })])[0]).toMatchObject({ type: "j10", cle: `mail-j10-${vu}` });
  expect(envois([u({ lastLogin: vu, relances: { [`mail-j10-${vu}`]: "x" } })])).toHaveLength(0);
  expect(envois([u({ lastLogin: MAINTENANT - 60 * JOUR })])).toHaveLength(0);
});

test("pas d'envoi en rafale : rien pour ce qui est arrivé avant la mise en route", () => {
  // 10 jours d'inactivité atteints le 1er décembre, avant la mise en route du 3 : pas d'e-mail
  expect(envois([u({ lastLogin: MAINTENANT - 19 * JOUR })])).toHaveLength(0);
  // le même apprenant relancé si la mise en route est plus ancienne
  expect(envois([u({ lastLogin: MAINTENANT - 19 * JOUR })], { depuis: MAINTENANT - 30 * JOUR })).toHaveLength(1);
});

test("abonnements : expiré récemment, ou qui expire dans 7 jours ; aucun e-mail d'activité aux abonnés", () => {
  const exp = MAINTENANT - 2 * JOUR;
  expect(envois([u({ abonnement: "expiré", dateExpiration: new Date(exp).toISOString(), lastLogin: MAINTENANT - 11 * JOUR })])[0]).toMatchObject({ type: "expire" });
  const exp7 = MAINTENANT + 6.5 * JOUR;
  expect(envois([u({ abonnement: "actif", dateExpiration: new Date(exp7).toISOString() })])[0]).toMatchObject({ type: "exp7" });
  expect(envois([u({ abonnement: "actif", dateExpiration: new Date(MAINTENANT + 40 * JOUR).toISOString(), lastLogin: MAINTENANT - 11 * JOUR })])).toHaveLength(0);
  expect(envois([u({ abonnement: "demande", lastLogin: MAINTENANT - 11 * JOUR })])).toHaveLength(0);
});

test("garde-fous : un e-mail par semaine, désabonnés, formateurs et administrateur exclus, plafond, urgences d'abord", () => {
  const vu = MAINTENANT - 11 * JOUR;
  expect(envois([u({ lastLogin: vu, relances: { dernierMail: new Date(MAINTENANT - 3 * JOUR).toISOString() } })])).toHaveLength(0);
  expect(envois([u({ lastLogin: vu, relances: { dernierMail: new Date(MAINTENANT - 8 * JOUR).toISOString() } })])).toHaveLength(1);
  expect(envois([u({ lastLogin: vu, preferences: { notifEmails: false } })])).toHaveLength(0);
  expect(envois([u({ lastLogin: vu, role: "formateur" })])).toHaveLength(0);
  expect(envois([u({ lastLogin: vu, mail: "admin@accessplus.com" })])).toHaveLength(0);
  expect(envois([u({ lastLogin: vu, mail: "" })])).toHaveLength(0);
  const beaucoup = Array.from({ length: PLAFOND + 20 }, (_, i) => u({ uid: `u${i}`, mail: `a${i}@example.com`, lastLogin: vu }));
  expect(envois(beaucoup)).toHaveLength(PLAFOND);
  const L = envois([u({ uid: "a", lastLogin: vu }), u({ uid: "b", mail: "b@example.com", abonnement: "expiré", dateExpiration: new Date(MAINTENANT - JOUR).toISOString() })]);
  expect(L.map(m => m.type)).toEqual(["expire", "j10"]);
});

test("message : prénom, bouton vers la bonne page, lien de désabonnement, texte brut", () => {
  const [m] = envois([u({ createdAt: jj(1), lastLogin: MAINTENANT - JOUR })]);
  expect(m.sujet).toBe("Grace, votre 1er module en 20 minutes, sur téléphone");
  expect(m.html.indexOf("display:none")).toBeLessThan(m.html.indexOf("<table")); // texte d'aperçu en tête du message
  expect(m.html).toContain("le premier module de chaque parcours est ouvert");
  expect(m.html).toContain("Bonjour Grace,");
  expect(m.html).toContain("https://ecocampus-rdc.com/?vue=form");
  expect(m.html).toContain("Ne plus recevoir ces e-mails");
  expect(m.texte).toContain("https://ecocampus-rdc.com/?vue=param");
  // échappement HTML du nom
  expect(htmlRelance(MESSAGES.j10("<b>"))).not.toContain("<b>,");
  Object.keys(MESSAGES).forEach(k => ["", "Bénédicte"].forEach(p => {
    const c = MESSAGES[k](p, { exp: MAINTENANT, fin: MAINTENANT });
    expect(c.sujet.length).toBeLessThanOrEqual(60); // lisible en entier sur téléphone
    expect(c.apercu.length).toBeGreaterThan(40);
    expect(c.paragraphes.length).toBeGreaterThan(0);
    if (p) expect(c.sujet).toContain(p);
  }));
});

test("messageDuJour ne propose rien sans raison", () => {
  expect(messageDuJour(u(), { actif: false }, MAINTENANT, DEPUIS)).toBeNull();
});

test("prénom en casse normale dans l'objet, date précise pour la fin d'essai", () => {
  const vu = MAINTENANT - JOUR;
  const [m] = relancesEmail([{ uid: "g", mail: "g@example.com", nom: "GRACE MBUYI", createdAt: new Date(MAINTENANT - 1.5 * JOUR).toISOString(), lastLogin: vu }], null, MAINTENANT, { depuis: 0 });
  expect(m.sujet.startsWith("Grace, ")).toBe(true);
  expect(MESSAGES.essai2("Grace", { fin: Date.parse("2026-12-19T10:00:00Z") }).sujet).toBe("⏳ Grace, votre essai complet finit le 19 décembre");
});
