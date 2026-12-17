const { bilanJournal, bilanEvenements, nature, periode } = require("./suiviCourriels");

const midi = Date.parse("2026-12-17T11:00:00Z"); // 12 h à Kinshasa

test("journal : un total par jour à l'heure de Kinshasa, jours sans passage signalés", () => {
  const e = [
    { tache: "quotidienne", ts: Date.parse("2026-12-17T07:00:05Z"), mails: 4, echecsMails: 1 },
    { tache: "horaire", ts: Date.parse("2026-12-17T08:15:00Z"), recompenses: 0 },
    { tache: "quotidienne", ts: Date.parse("2026-12-15T07:00:03Z"), mails: 2, echecsMails: 0 },
    { tache: "quotidienne", ts: Date.parse("2026-12-14T23:30:00Z"), mails: 1 }, // 0 h 30 le 15 à Kinshasa
  ];
  const j = bilanJournal(e, midi, 4);
  expect(j.map(x => x.jour)).toEqual(["2026-12-17", "2026-12-16", "2026-12-15", "2026-12-14"]);
  expect(j[0]).toMatchObject({ mails: 4, echecs: 1, passages: 1 });
  expect(j[1]).toMatchObject({ mails: 0, passages: 0 });
  expect(j[2]).toMatchObject({ mails: 3, echecs: 0, passages: 2 });
  expect(j[3].passages).toBe(0);
});

test("événements Brevo : un statut par e-mail, tests écartés, raison du rejet gardée", () => {
  const ev = [
    { messageId: "a", email: "grace@example.com", subject: "Votre essai se termine", event: "requests", date: "2026-12-16T09:00:01+01:00", tag: '["relance-auto","essai2"]' },
    { messageId: "z", email: "bijou@example.com", subject: "Votre code d'accès", event: "delivered", date: "2026-12-16T10:00:00+01:00" },
    { messageId: "a", email: "grace@example.com", subject: "Votre essai se termine", event: "delivered", date: "2026-12-16T09:00:04+01:00" },
    { messageId: "a", email: "grace@example.com", subject: "Votre essai se termine", event: "opened", date: "2026-12-16T12:10:00+01:00" },
    { messageId: "b", email: "jonas@exemple.cd", subject: "Vous nous manquez", event: "requests", date: "2026-12-17T09:00:01+01:00", tag: "relance-auto" },
    { messageId: "b", email: "jonas@exemple.cd", subject: "Vous nous manquez", event: "hardBounces", reason: "550 mailbox unavailable", date: "2026-12-17T09:00:03+01:00" },
    { messageId: "c", email: "paul@example.com", subject: "J+1", event: "requests", date: "2026-12-17T09:00:02+01:00", tags: ["relance-auto", "j1"] },
    { messageId: "d", email: "contact@ecocampus-rdc.com", subject: "[Test] J+1", event: "delivered", date: "2026-12-17T10:00:00+01:00", tag: '["relance-auto","test"]' },
    { messageId: "e", email: "lea@example.com", subject: "J+3", event: "loadedByProxy", date: "2026-12-17T10:00:00+01:00" },
  ];
  const { relances: { totaux, messages }, autres } = bilanEvenements(ev);
  expect(autres.totaux).toMatchObject({ envoyes: 1, delivres: 1 }); // code d'accès : relais SMTP, sans étiquette
  expect(autres.messages.map(m => m.mail)).toContain("bijou@example.com");
  expect(totaux).toEqual({ envoyes: 3, delivres: 1, ouverts: 1, cliques: 0, rejetes: 1, enAttente: 1 });
  expect(messages.map(m => [m.mail, m.statut])).toEqual([["paul@example.com", "envoye"], ["jonas@exemple.cd", "rejete"], ["grace@example.com", "ouvert"]]);
  expect(messages[1].raison).toBe("550 mailbox unavailable");
  expect(messages[2].date).toBe(Date.parse("2026-12-16T09:00:01+01:00"));
});

test("noms d'événements Brevo et période", () => {
  expect(["hardBounces", "soft_bounce", "invalid_email", "blocked", "clicks", "deferred", "loadedByProxy"].map(nature))
    .toEqual(["rejete", "rejete", "rejete", "bloque", "clique", "differe", null]);
  expect(periode(midi, 7)).toEqual({ debut: "2026-12-11", fin: "2026-12-17" });
});
