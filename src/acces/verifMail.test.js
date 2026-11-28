const V = require("./verifMail");

describe("vérification de l'adresse e-mail", () => {
  test("compte e-mail et mot de passe : vérifié seulement après le lien", () => {
    expect(V.mailVerifie({ emailVerified: false, providerData: [{ providerId: "password" }] })).toBe(false);
    expect(V.mailVerifie({ emailVerified: true, providerData: [{ providerId: "password" }] })).toBe(true);
  });
  test("Google et Facebook garantissent l'adresse", () => {
    expect(V.mailVerifie({ emailVerified: false, providerData: [{ providerId: "google.com" }] })).toBe(true);
    expect(V.mailVerifie({ emailVerified: false, providerData: [{ providerId: "facebook.com" }] })).toBe(true);
    expect(V.mailVerifie({ emailVerified: false, providerData: [{ providerId: "password" }, { providerId: "google.com" }] })).toBe(true);
  });
  test("absence d'utilisateur ou de données : non vérifié", () => {
    expect(V.mailVerifie(null)).toBe(false);
    expect(V.mailVerifie({})).toBe(false);
    expect(V.mailVerifie({ providerData: [null] })).toBe(false);
  });
  test("lien de retour vers l'application", () => {
    expect(V.lienRetour("https://ecocampus-rdc.com")).toBe("https://ecocampus-rdc.com/?mailverifie=1");
    expect(V.lienRetour("https://ecocampus-rdc.com/")).toBe("https://ecocampus-rdc.com/?mailverifie=1");
  });
  test("délai avant renvoi du lien", () => {
    expect(V.attenteRenvoi(null, 1000)).toBe(0);
    expect(V.attenteRenvoi(0, 1000)).toBe(0);
    expect(V.attenteRenvoi(1000, 1000)).toBe(60);
    expect(V.attenteRenvoi(1000, 31000)).toBe(30);
    expect(V.attenteRenvoi(1000, 61000)).toBe(0);
    expect(V.attenteRenvoi(1000, 90000)).toBe(0);
  });
  test("messages d'erreur compréhensibles", () => {
    expect(V.messageErreurEnvoi("auth/too-many-requests")).toMatch(/Trop de demandes/);
    expect(V.messageErreurEnvoi("auth/network-request-failed")).toMatch(/connexion/);
    expect(V.messageErreurEnvoi("autre")).toMatch(/Envoi impossible/);
  });
});
