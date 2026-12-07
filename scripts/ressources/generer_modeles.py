# -*- coding: utf-8 -*-
"""Modèles Excel téléchargeables des modules (public/ressources/*.xlsx).

Chaque classeur : onglet « Mode d'emploi », cellules à saisir en jaune (texte bleu), cellules calculées protégées,
exemple rempli repris du module (mêmes chiffres que la leçon). Taux et règles : ceux des modules du site
(src/fiscal/paie.js et F11 pour la paie, F12 pour la TVA, S2 et S10 pour la comptabilité, AE7 pour la trésorerie).

    python3 scripts/ressources/generer_modeles.py
    python3 <skill xlsx>/scripts/recalc.py public/ressources/<fichier>.xlsx   (contrôle des formules)
"""
import datetime as dt
import os

from openpyxl import Workbook
from openpyxl.comments import Comment
from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Protection, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

SORTIE = os.path.join(os.path.dirname(__file__), "..", "..", "public", "ressources")
MARINE, OR, GRIS = "0A2A5C", "FBBF24", "F1F5F9"
F = "Arial"
FC = '#,##0;(#,##0);"-"'          # montants en francs congolais
PCT = '0.0%;(0.0%);"-"'
DATE = "dd/mm/yyyy"

titre_f = Font(name=F, size=15, bold=True, color=MARINE)
sous_f = Font(name=F, size=10, italic=True, color="475569")
ent_f = Font(name=F, size=10, bold=True, color=MARINE)
ent_fill = PatternFill("solid", fgColor="E3EBF6")
saisie_fill = PatternFill("solid", fgColor="FFF59D")
saisie_f = Font(name=F, size=10, color="1F4E9A")
calc_f = Font(name=F, size=10, color="000000")
gras_f = Font(name=F, size=10, bold=True)
total_fill = PatternFill("solid", fgColor=GRIS)
res_fill = PatternFill("solid", fgColor=OR)
fin = Side(style="thin", color="CBD5E1")
cadre = Border(left=fin, right=fin, top=fin, bottom=fin)


def classeur():
    wb = Workbook()
    wb.remove(wb.active)
    return wb


def entete(ws, titre, sous_titre, largeur=8):
    ws["A1"] = titre
    ws["A1"].font = titre_f
    ws["A2"] = sous_titre
    ws["A2"].font = sous_f
    ws["A3"] = "Éco-Campus RDC · ecocampus-rdc.com · modèle pédagogique, à adapter à votre entité"
    ws["A3"].font = Font(name=F, size=8, color="94A3B8")
    ws.sheet_view.showGridLines = False
    for c in range(1, largeur + 1):
        ws.column_dimensions[get_column_letter(c)].width = 14


def ligne_entetes(ws, ligne, noms, col0=1):
    for i, n in enumerate(noms):
        c = ws.cell(ligne, col0 + i, n)
        c.font, c.fill, c.border = ent_f, ent_fill, cadre
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    ws.row_dimensions[ligne].height = 30


def saisie(c, v=None, fmt=None):
    if v is not None:
        c.value = v
    c.fill, c.font, c.border = saisie_fill, saisie_f, cadre
    c.protection = Protection(locked=False)
    if fmt:
        c.number_format = fmt


def calcul(c, f, fmt=None, gras=False, fond=None):
    c.value = f
    c.font = gras_f if gras else calc_f
    c.border = cadre
    if fmt:
        c.number_format = fmt
    if fond:
        c.fill = fond


def libelle(c, t, gras=False, fond=None):
    c.value = t
    c.font = gras_f if gras else Font(name=F, size=10)
    c.border = cadre
    c.alignment = Alignment(vertical="center", wrap_text=True)
    if fond:
        c.fill = fond


def mode_emploi(wb, titre, module, etapes, sources):
    ws = wb.create_sheet("Mode d'emploi", 0)
    entete(ws, titre, f"Ressource du module {module} · Éco-Campus RDC", 2)
    ws.column_dimensions["A"].width = 4
    ws.column_dimensions["B"].width = 110
    r = 5
    ws.cell(r, 2, "Comment l'utiliser").font = Font(name=F, size=12, bold=True, color=MARINE)
    for i, e in enumerate(etapes, 1):
        r += 1
        ws.cell(r, 1, i).font = gras_f
        c = ws.cell(r, 2, e)
        c.font = Font(name=F, size=10)
        c.alignment = Alignment(wrap_text=True, vertical="top")
    r += 2
    ws.cell(r, 2, "Légende").font = Font(name=F, size=12, bold=True, color=MARINE)
    r += 1
    saisie(ws.cell(r, 1), "")
    ws.cell(r, 2, "Cellule à saisir (fond jaune, texte bleu) : remplacez l'exemple par vos données.").font = Font(name=F, size=10)
    r += 1
    ws.cell(r, 1).border = cadre
    ws.cell(r, 2, "Cellule calculée (texte noir) : formule protégée, ne pas modifier. Onglets protégés sans mot de passe "
                  "(Révision › Ôter la protection si vous devez adapter le modèle).").font = Font(name=F, size=10)
    r += 2
    ws.cell(r, 2, "Sources et hypothèses").font = Font(name=F, size=12, bold=True, color=MARINE)
    for s in sources:
        r += 1
        c = ws.cell(r, 2, "• " + s)
        c.font = Font(name=F, size=10)
        c.alignment = Alignment(wrap_text=True, vertical="top")
    r += 2
    c = ws.cell(r, 2, "Modèle pédagogique : il ne remplace ni les textes officiels ni l'avis d'un professionnel. "
                      "Vérifiez les taux en vigueur avant toute déclaration.")
    c.font = Font(name=F, size=9, italic=True, color="64748B")
    return ws


def proteger(ws):
    ws.protection.sheet = True
    ws.protection.formatCells = False
    ws.protection.formatColumns = False
    ws.protection.formatRows = False


def liste(ws, plage, valeurs):
    dv = DataValidation(type="list", formula1='"' + ",".join(valeurs) + '"', allow_blank=True)
    ws.add_data_validation(dv)
    dv.add(plage)


# ══════════════════ 1. S2 — Journal, grand livre et balance ══════════════════
PLAN = [
    ("101", "Capital social"), ("1111", "Réserve légale"), ("121", "Report à nouveau créditeur"), ("131", "Résultat net : bénéfice"),
    ("162", "Emprunts auprès des établissements de crédit"), ("2441", "Matériel de bureau"), ("2442", "Matériel informatique"),
    ("2451", "Matériel automobile"), ("2845", "Amortissements du matériel de transport"), ("311", "Marchandises"),
    ("401", "Fournisseurs"), ("411", "Clients"), ("421", "Personnel, avances et acomptes"), ("422", "Personnel, rémunérations dues"),
    ("431", "Sécurité sociale (CNSS)"), ("4431", "TVA facturée sur ventes"), ("4441", "État, TVA due"),
    ("4452", "TVA récupérable sur achats"), ("4454", "TVA récupérable sur services extérieurs"), ("4472", "Impôts retenus (IPR)"),
    ("481", "Fournisseurs d'investissements"), ("521", "Banques"), ("571", "Caisse"), ("585", "Virements de fonds"),
    ("601", "Achats de marchandises"), ("6031", "Variation des stocks de marchandises"), ("605", "Autres achats (eau, électricité, fournitures)"),
    ("622", "Locations et charges locatives"), ("6241", "Entretien et réparations"), ("625", "Primes d'assurance"),
    ("6611", "Appointements, salaires et commissions"), ("6641", "Charges sociales"), ("671", "Intérêts des emprunts"),
    ("681", "Dotations aux amortissements"), ("701", "Ventes de marchandises"), ("706", "Services vendus"),
]
JOURNAL_EX = [  # date, pièce, compte, libellé, débit, crédit
    ("02/01", "BQ-01", "521", "Apport en capital, versé en banque", 50000000, 0),
    ("02/01", "BQ-01", "101", "Apport en capital, versé en banque", 0, 50000000),
    ("05/01", "FA-120", "601", "Achat de marchandises, facture 120", 20000000, 0),
    ("05/01", "FA-120", "4452", "Achat de marchandises, facture 120", 3200000, 0),
    ("05/01", "FA-120", "401", "Achat de marchandises, facture 120", 0, 23200000),
    ("10/01", "VT-001", "411", "Vente de marchandises, facture 001", 34800000, 0),
    ("10/01", "VT-001", "701", "Vente de marchandises, facture 001", 0, 30000000),
    ("10/01", "VT-001", "4431", "Vente de marchandises, facture 001", 0, 4800000),
    ("15/01", "BQ-02", "401", "Règlement du fournisseur par virement", 23200000, 0),
    ("15/01", "BQ-02", "521", "Règlement du fournisseur par virement", 0, 23200000),
    ("20/01", "BQ-03", "521", "Encaissement du client, chèque remis en banque", 20000000, 0),
    ("20/01", "BQ-03", "411", "Encaissement du client, chèque remis en banque", 0, 20000000),
    ("25/01", "CA-01", "605", "Électricité SNEL de janvier, payée en espèces", 400000, 0),
    ("25/01", "CA-01", "571", "Électricité SNEL de janvier, payée en espèces", 0, 400000),
    ("28/01", "BQ-04", "571", "Retrait de la banque pour alimenter la caisse", 1000000, 0),
    ("28/01", "BQ-04", "521", "Retrait de la banque pour alimenter la caisse", 0, 1000000),
]


def modele_journal():
    wb = classeur()
    N = 300
    # Plan de comptes
    pl = wb.create_sheet("Plan de comptes")
    entete(pl, "Plan de comptes de l'entité", "Ajoutez vos comptes en bas de la liste (numéro SYSCOHADA révisé et intitulé).", 3)
    pl.column_dimensions["A"].width, pl.column_dimensions["B"].width = 12, 52
    ligne_entetes(pl, 5, ["Compte", "Intitulé"])
    for i in range(120):
        r = 6 + i
        c, l = PLAN[i] if i < len(PLAN) else (None, None)
        saisie(pl.cell(r, 1), c)
        pl.cell(r, 1).number_format = "@"
        saisie(pl.cell(r, 2), l)
    # Journal
    j = wb.create_sheet("Journal")
    entete(j, "Journal général", "Une ligne par compte mouvementé. Chaque écriture doit être équilibrée : total des débits = total des crédits.", 9)
    for col, w in zip("ABCDEFGH", (11, 10, 10, 34, 40, 15, 15, 8)):
        j.column_dimensions[col].width = w
    libelle(j["D4"], "Total débit", True)
    calcul(j["F4"], f"=SUM(F7:F{6 + N})", FC, True, total_fill)
    libelle(j["D5"], "Total crédit / écart", True)
    calcul(j["G4"], f"=SUM(G7:G{6 + N})", FC, True, total_fill)
    calcul(j["F5"], '=IF(ROUND(F4-G4,0)=0,"Journal équilibré","Écart : "&TEXT(F4-G4,"# ##0"))', None, True)
    j.merge_cells("F5:G5")
    ligne_entetes(j, 6, ["Date", "N° pièce", "Compte", "Intitulé du compte (automatique)", "Libellé de l'opération", "Débit (FC)", "Crédit (FC)", "Rang GL"])
    an = dt.date.today().year
    for i in range(N):
        r = 7 + i
        ex = JOURNAL_EX[i] if i < len(JOURNAL_EX) else None
        if ex:
            jj, mm = map(int, ex[0].split("/"))
            saisie(j.cell(r, 1), dt.date(an, mm, jj), DATE)
            saisie(j.cell(r, 2), ex[1])
            saisie(j.cell(r, 3), ex[2], "@")
            saisie(j.cell(r, 5), ex[3])
            saisie(j.cell(r, 6), ex[4] or None, FC)
            saisie(j.cell(r, 7), ex[5] or None, FC)
        else:
            for k, fmt in ((1, DATE), (2, None), (3, "@"), (5, None), (6, FC), (7, FC)):
                saisie(j.cell(r, k), None, fmt)
        calcul(j.cell(r, 4), f"=IF(C{r}=\"\",\"\",IFERROR(INDEX('Plan de comptes'!$B$6:$B$125,MATCH(C{r},'Plan de comptes'!$A$6:$A$125,0)),\"Compte absent du plan\"))")
        # rang de la ligne pour le grand livre du compte choisi
        calcul(j.cell(r, 8), f"=IF(AND(C{r}<>\"\",C{r}='Grand livre'!$C$5),COUNTIF($C$7:C{r},'Grand livre'!$C$5),\"\")")
        j.cell(r, 8).font = Font(name=F, size=8, color="94A3B8")
    j.freeze_panes = "A7"
    j.conditional_formatting.add(f"D7:D{6 + N}", FormulaRule(formula=['D7="Compte absent du plan"'], font=Font(color="DC2626", bold=True)))
    # Grand livre
    g = wb.create_sheet("Grand livre")
    entete(g, "Grand livre d'un compte", "Saisissez le numéro du compte en C5 : ses mouvements s'affichent avec le solde progressif.", 7)
    for col, w in zip("ABCDEFG", (11, 10, 44, 15, 15, 16, 4)):
        g.column_dimensions[col].width = w
    libelle(g["A5"], "Compte", True)
    saisie(g["C5"], "521", "@")
    calcul(g["D5"], "=IFERROR(INDEX('Plan de comptes'!$B$6:$B$125,MATCH(C5,'Plan de comptes'!$A$6:$A$125,0)),\"\")", None, True)
    g.merge_cells("D5:F5")
    ligne_entetes(g, 7, ["Date", "N° pièce", "Libellé", "Débit (FC)", "Crédit (FC)", "Solde (FC)"])
    for k in range(1, 151):
        r = 7 + k
        m = f"MATCH({k},Journal!$H$7:$H${6 + N},0)"
        calcul(g.cell(r, 1), f"=IFERROR(INDEX(Journal!$A$7:$A${6 + N},{m}),\"\")", DATE)
        calcul(g.cell(r, 2), f"=IFERROR(INDEX(Journal!$B$7:$B${6 + N},{m}),\"\")")
        calcul(g.cell(r, 3), f"=IFERROR(INDEX(Journal!$E$7:$E${6 + N},{m}),\"\")")
        calcul(g.cell(r, 4), f"=IFERROR(N(INDEX(Journal!$F$7:$F${6 + N},{m})),\"\")", FC)
        calcul(g.cell(r, 5), f"=IFERROR(N(INDEX(Journal!$G$7:$G${6 + N},{m})),\"\")", FC)
        prec = "0" if k == 1 else f"N(F{r - 1})"
        calcul(g.cell(r, 6), f"=IF(A{r}=\"\",\"\",{prec}+D{r}-E{r})", FC)
    g.freeze_panes = "A8"
    # Balance
    b = wb.create_sheet("Balance")
    entete(b, "Balance générale", "Calculée automatiquement à partir du journal. Les comptes sans mouvement restent à zéro.", 6)
    for col, w in zip("ABCDEF", (11, 44, 16, 16, 16, 16)):
        b.column_dimensions[col].width = w
    ligne_entetes(b, 5, ["Compte", "Intitulé", "Total débit", "Total crédit", "Solde débiteur", "Solde créditeur"])
    for i in range(120):
        r = 6 + i
        p = 6 + i
        calcul(b.cell(r, 1), f"=IF('Plan de comptes'!A{p}=\"\",\"\",'Plan de comptes'!A{p})")
        calcul(b.cell(r, 2), f"=IF('Plan de comptes'!B{p}=\"\",\"\",'Plan de comptes'!B{p})")
        calcul(b.cell(r, 3), f"=IF(A{r}=\"\",0,SUMIFS(Journal!$F$7:$F${6 + N},Journal!$C$7:$C${6 + N},A{r}))", FC)
        calcul(b.cell(r, 4), f"=IF(A{r}=\"\",0,SUMIFS(Journal!$G$7:$G${6 + N},Journal!$C$7:$C${6 + N},A{r}))", FC)
        calcul(b.cell(r, 5), f"=MAX(C{r}-D{r},0)", FC)
        calcul(b.cell(r, 6), f"=MAX(D{r}-C{r},0)", FC)
    t = 126
    libelle(b.cell(t, 2), "TOTAUX", True, total_fill)
    for k in range(3, 7):
        L = get_column_letter(k)
        calcul(b.cell(t, k), f"=SUM({L}6:{L}125)", FC, True, total_fill)
    libelle(b.cell(t + 1, 2), "Contrôles", True)
    calcul(b.cell(t + 1, 3), f'=IF(ROUND(C{t}-D{t},0)=0,"Mouvements équilibrés","Déséquilibre")', None, True)
    calcul(b.cell(t + 1, 5), f'=IF(ROUND(E{t}-F{t},0)=0,"Soldes équilibrés","Déséquilibre")', None, True)
    calcul(b.cell(t + 2, 2), f"=IF(ROUND(C{t}-Journal!F4,0)=0,\"Tout le journal est repris dans la balance\",\"Des lignes du journal portent un compte absent du plan : complétez le plan\")", None, True)
    b.freeze_panes = "A6"
    mode_emploi(wb, "Journal, grand livre et balance", "S2 · SYSCOHADA Niveau 1", [
        "Onglet « Plan de comptes » : vérifiez la liste et ajoutez les comptes dont vous avez besoin (numéro et intitulé).",
        "Onglet « Journal » : saisissez chaque écriture, une ligne par compte, avec la même date et le même n° de pièce. "
        "L'intitulé du compte s'affiche tout seul ; « Compte absent du plan » en rouge signale un numéro à ajouter au plan.",
        "En haut du journal, le contrôle indique « Journal équilibré » quand le total des débits égale celui des crédits.",
        "Onglet « Grand livre » : tapez un numéro de compte en C5 pour voir ses mouvements et son solde progressif (150 lignes au plus).",
        "Onglet « Balance » : totaux, soldes débiteurs et créditeurs de chaque compte, avec les contrôles d'équilibre.",
        "L'exemple (janvier) reprend la démarche du module S2 : apport en capital, achat et vente à crédit avec TVA à 16 %, "
        "règlements, charge payée en caisse, virement de fonds. Effacez les cellules jaunes du journal pour commencer.",
    ], ["Plan comptable SYSCOHADA révisé (Acte uniforme du 26 janvier 2017) ; intitulés abrégés.",
        "Le journal accepte 300 lignes et le plan 120 comptes ; au-delà, insérez des lignes au milieu des plages pour garder les formules."])
    for ws in (pl, j, g, b):
        proteger(ws)
    return wb, "eco-campus-S2-journal-grand-livre-balance.xlsx"


# ══════════════════ 2. F12 — Déclaration mensuelle de TVA ══════════════════
NATURES_ACHAT = ["Marchandises ou matières", "Immobilisation", "Services", "Carburant", "Importation (TVA douane)",
                 "Réception, restauration, logement", "Véhicule de transport de personnes"]
PAIEMENTS = ["Virement", "Chèque", "Carte", "Espèces"]


def modele_tva():
    wb = classeur()
    N = 150
    d = wb.create_sheet("Déclaration")
    v = wb.create_sheet("Ventes")
    a = wb.create_sheet("Achats")
    # ── Ventes
    entete(v, "Ventes du mois (TVA collectée)", "Livraisons de biens : TVA due à la livraison. Prestations de services : TVA due à l'encaissement.", 9)
    for col, w in zip("ABCDEFGHI", (11, 12, 26, 24, 16, 16, 16, 15, 4)):
        v.column_dimensions[col].width = w
    ligne_entetes(v, 5, ["Date", "N° facture", "Client", "Nature", "Montant HT facturé", "HT encaissé ce mois (services)", "Base imposable du mois", "TVA collectée"])
    ex_v = [(dt.date(2026, 6, 3), "F-0601", "Clients divers", "Livraison de biens", 62000000, None),
            (dt.date(2026, 6, 3), "AV-0601", "Remises sur factures", "Livraison de biens", -2000000, None),
            (dt.date(2026, 6, 20), "F-0602", "Contrats de maintenance", "Prestation de services", 10000000, 6000000)]
    for i in range(N):
        r = 6 + i
        e = ex_v[i] if i < len(ex_v) else (None,) * 6
        saisie(v.cell(r, 1), e[0], DATE)
        saisie(v.cell(r, 2), e[1])
        saisie(v.cell(r, 3), e[2])
        saisie(v.cell(r, 4), e[3])
        saisie(v.cell(r, 5), e[4], FC)
        saisie(v.cell(r, 6), e[5], FC)
        calcul(v.cell(r, 7), f'=IF(D{r}="Prestation de services",N(F{r}),N(E{r}))', FC)
        calcul(v.cell(r, 8), f"=ROUND(G{r}*Déclaration!$C$7,0)", FC)
    liste(v, f"D6:D{5 + N}", ["Livraison de biens", "Prestation de services"])
    libelle(v.cell(6 + N, 6), "TOTAL", True, total_fill)
    calcul(v.cell(6 + N, 7), f"=SUM(G6:G{5 + N})", FC, True, total_fill)
    calcul(v.cell(6 + N, 8), f"=SUM(H6:H{5 + N})", FC, True, total_fill)
    v.freeze_panes = "A6"
    # ── Achats
    entete(a, "Achats du mois (TVA déductible)", "Le pourcentage déductible se calcule seul d'après la nature et le mode de paiement.", 11)
    for col, w in zip("ABCDEFGHIJK", (11, 22, 12, 28, 15, 15, 13, 15, 10, 15, 12)):
        a.column_dimensions[col].width = w
    ligne_entetes(a, 5, ["Date", "Fournisseur", "N° facture", "Nature", "Montant HT", "TVA facturée ou payée en douane", "Paiement",
                         "TTC", "% déductible", "TVA déductible", "Frais communs (prorata) ?"])
    ex_a = [(dt.date(2026, 6, 4), "Grossiste Kin", "A-881", "Marchandises ou matières", 35000000, None, "Virement", "Non"),
            (dt.date(2026, 6, 8), "Douane (DMC)", "DMC-552", "Importation (TVA douane)", None, 2400000, "Virement", "Non"),
            (dt.date(2026, 6, 10), "Info Services", "F-77", "Immobilisation", 5000000, None, "Virement", "Non"),
            (dt.date(2026, 6, 15), "Station Kintambo", "C-19", "Carburant", 3000000, None, "Virement", "Non"),
            (dt.date(2026, 6, 18), "Hôtel Fleuve", "R-302", "Réception, restauration, logement", 1500000, None, "Carte", "Non"),
            (dt.date(2026, 6, 25), "Papeterie Centrale", "P-45", "Marchandises ou matières", 1200000, None, "Espèces", "Non")]
    for i in range(N):
        r = 6 + i
        e = ex_a[i] if i < len(ex_a) else (None,) * 8
        saisie(a.cell(r, 1), e[0], DATE)
        saisie(a.cell(r, 2), e[1])
        saisie(a.cell(r, 3), e[2])
        saisie(a.cell(r, 4), e[3])
        saisie(a.cell(r, 5), e[4], FC)
        # TVA : calculée à 16 % du HT par défaut, saisie directe pour la TVA payée en douane
        if e[5] is not None:
            saisie(a.cell(r, 6), e[5], FC)
        else:
            saisie(a.cell(r, 6), f'=IF(E{r}="","",ROUND(E{r}*Déclaration!$C$7,0))', FC)
        saisie(a.cell(r, 7), e[6])
        calcul(a.cell(r, 8), f'=IF(AND(E{r}="",F{r}=""),"",N(E{r})+N(F{r}))', FC)
        calcul(a.cell(r, 9), f'=IF(D{r}="","",IF(OR(D{r}="Réception, restauration, logement",D{r}="Véhicule de transport de personnes"),0,'
                             f'IF(AND(G{r}="Espèces",N(H{r})>=Déclaration!$C$8),0,IF(D{r}="Carburant",0.5,1))))', '0%')
        calcul(a.cell(r, 10), f'=IF(I{r}="",0,ROUND(N(F{r})*I{r},0))', FC)
        saisie(a.cell(r, 11), e[7])
    a.cell(6, 6).comment = Comment("Par défaut : HT × 16 %. Pour une importation, saisissez directement la TVA payée en douane (DMC).", "Éco-Campus")
    liste(a, f"D6:D{5 + N}", NATURES_ACHAT)
    liste(a, f"G6:G{5 + N}", PAIEMENTS)
    liste(a, f"K6:K{5 + N}", ["Non", "Oui"])
    libelle(a.cell(6 + N, 9), "TOTAL", True, total_fill)
    calcul(a.cell(6 + N, 10), f"=SUM(J6:J{5 + N})", FC, True, total_fill)
    a.freeze_panes = "A6"
    # ── Déclaration
    entete(d, "Déclaration mensuelle de TVA", "Synthèse du mois : TVA collectée, TVA déductible, crédit reporté, TVA à payer.", 5)
    d.column_dimensions["A"].width, d.column_dimensions["B"].width, d.column_dimensions["C"].width = 4, 58, 20
    d.column_dimensions["D"].width, d.column_dimensions["E"].width = 16, 30
    rows = [
        (5, "Entité", "SARL BOMOKO (exemple du module F12)", None, True),
        (6, "Mois déclaré (1er jour du mois)", dt.date(2026, 6, 1), "mmmm yyyy", True),
        (7, "Taux de TVA", 0.16, '0%', True),
        (8, "Seuil de paiement en espèces faisant perdre la déduction (TTC)", 1000000, FC, True),
        (9, "Prorata de déduction (assujetti mixte) : recettes taxables ÷ recettes totales", 1, '0%', True),
        (10, "Crédit de TVA reporté du mois précédent", 400000, FC, True),
    ]
    for r, l, val, fmt, inp in rows:
        libelle(d.cell(r, 2), l)
        saisie(d.cell(r, 3), val, fmt)
    d["C9"].comment = Comment("100 % si toutes vos recettes sont taxables. Ne s'applique qu'aux achats marqués « Frais communs : Oui ».", "Éco-Campus")
    ligne_entetes(d, 12, ["", "Calcul", "Montant (FC)"], 1)
    lignes = [
        (13, "TVA collectée exigible du mois (onglet Ventes)", f"=Ventes!H{6 + N}", False),
        (14, "TVA déductible propre aux opérations taxables", f'=SUMIFS(Achats!J6:J{5 + N},Achats!K6:K{5 + N},"<>Oui")', False),
        (15, "TVA déductible sur frais communs, après prorata", f'=ROUND(SUMIFS(Achats!J6:J{5 + N},Achats!K6:K{5 + N},"Oui")*C9,0)', False),
        (16, "TVA déductible du mois (total)", "=C14+C15", True),
        (17, "− Crédit de TVA reporté", "=C10", False),
        (18, "Solde : collectée − déductible − crédit", "=C13-C16-C17", True),
        (19, "TVA À PAYER", "=MAX(C18,0)", True),
        (20, "Crédit de TVA à reporter le mois suivant", "=MAX(-C18,0)", True),
        (21, "Date limite de déclaration et de paiement", "=DATE(YEAR(C6),MONTH(C6)+1,15)", True),
        (22, "TVA non déductible du mois (charge pour l'entreprise)", f"=SUM(Achats!F6:F{5 + N})-C14-C15", False),
    ]
    for r, l, f, g in lignes:
        libelle(d.cell(r, 2), l, g, res_fill if r == 19 else (total_fill if g else None))
        calcul(d.cell(r, 3), f, DATE if r == 21 else FC, g, res_fill if r == 19 else (total_fill if g else None))
    # Écriture de liquidation
    d["B24"] = "Écriture de liquidation (SYSCOHADA révisé)"
    d["B24"].font = Font(name=F, size=12, bold=True, color=MARINE)
    ligne_entetes(d, 25, ["Compte", "Intitulé", "Débit", "Crédit"], 1)
    d.column_dimensions["A"].width = 8
    ecr = [("4431", "TVA facturée (collectée)", "=C13", None),
           ("445", "TVA récupérable (4451, 4452, 4454… selon les achats)", None, "=C16"),
           ("4449", "État, crédit de TVA à reporter (crédit du mois précédent)", None, "=C17"),
           ("4441", "État, TVA due", None, "=C19"),
           ("4449", "État, crédit de TVA à reporter (nouveau crédit)", "=C20", None)]
    for i, (c, l, de, cr) in enumerate(ecr):
        r = 26 + i
        libelle(d.cell(r, 1), c)
        libelle(d.cell(r, 2), l)
        calcul(d.cell(r, 3), de or 0, FC)
        calcul(d.cell(r, 4), cr or 0, FC)
    libelle(d.cell(31, 2), "Contrôle", True, total_fill)
    calcul(d.cell(31, 3), "=SUM(C26:C30)", FC, True, total_fill)
    calcul(d.cell(31, 4), "=SUM(D26:D30)", FC, True, total_fill)
    calcul(d.cell(32, 2), '=IF(ROUND(C31-D31,0)=0,"Écriture équilibrée","Écriture déséquilibrée : vérifiez les saisies")', None, True)
    calcul(d.cell(33, 2), '="Paiement : débit 4441, crédit 521 Banques, au plus tard le "&TEXT(C21,"dd/mm/yyyy")&"."', None)
    d.column_dimensions["D"].width = 16
    mode_emploi(wb, "Déclaration mensuelle de TVA", "F12 · Code des impôts", [
        "Onglet « Déclaration » : indiquez l'entité, le mois, le crédit reporté du mois précédent et, si vous êtes assujetti mixte, le prorata.",
        "Onglet « Ventes » : une ligne par facture ou avoir (montant négatif). Pour une prestation de services, saisissez aussi le HT encaissé dans le mois : "
        "seule la part encaissée est taxable ce mois-ci.",
        "Onglet « Achats » : une ligne par facture. Choisissez la nature et le mode de paiement dans les listes : le pourcentage déductible se calcule seul "
        "(réceptions et véhicules de tourisme : 0 % ; carburant : 50 % ; facture d'au moins 1 000 000 FC TTC payée en espèces : 0 %). "
        "Pour une importation, tapez la TVA payée en douane dans la colonne F.",
        "Marquez « Oui » en colonne K les frais communs aux recettes taxables et exonérées : le prorata leur est appliqué dans la déclaration.",
        "La déclaration donne la TVA à payer ou le crédit à reporter, la date limite (15 du mois suivant) et l'écriture de liquidation.",
        "L'exemple reprend le mois de juin de la SARL BOMOKO du module F12 : TVA collectée 10 560 000 FC, déductible 9 040 000 FC, "
        "crédit de mai 400 000 FC, TVA à payer 1 120 000 FC.",
    ], ["Code de la TVA (ordonnance-loi n° 10/001 du 20 août 2010 modifiée) : taux 16 %, exigibilité (art. 26-27), exclusions (art. 41-42), "
        "carburant à 50 % (art. 41-3 ter), paiement en espèces d'au moins 1 000 000 FC (art. 59 bis), prorata (art. 43).",
        "Déclaration et paiement au plus tard le 15 du mois suivant, même sans opération (mention « Néant »).",
        "Le prorata se calcule en principe sur l'année ; le modèle l'applique au mois avec le taux que vous saisissez."])
    for ws in (d, v, a):
        proteger(ws)
    return wb, "eco-campus-F12-declaration-TVA-mensuelle.xlsx"


# ══════════════════ 3. S10 — Tableau d'amortissement ══════════════════
def jours_formule(debut, fin):
    """Jours d'amortissement (année de 360 jours) entre deux dates incluses."""
    return f"MAX(0,DAYS360({debut},{fin}+1))"


def modele_amortissement():
    wb = classeur()
    t = wb.create_sheet("Tableau d'amortissement")
    entete(t, "Tableau d'amortissement linéaire", "Prorata temporis en jours (année de 360 jours), à partir de la date de mise en service.", 7)
    for col, w in zip("ABCDEFG", (4, 44, 18, 18, 18, 18, 18)):
        t.column_dimensions[col].width = w
    params = [(5, "Désignation du bien", "Véhicule de livraison (exemple du module S10)", None),
              (6, "Valeur d'origine HT (FC)", 24000000, FC),
              (7, "Date de mise en service", dt.date(2026, 4, 1), DATE),
              (8, "Durée d'utilisation (années)", 5, "0"),
              (9, "Date de clôture des exercices (jour et mois)", dt.date(2026, 12, 31), DATE),
              (10, "Compte d'immobilisation / compte d'amortissement", "2451 / 2845", None)]
    for r, l, val, fmt in params:
        libelle(t.cell(r, 2), l)
        saisie(t.cell(r, 3), val, fmt)
    libelle(t.cell(11, 2), "Taux d'amortissement linéaire")
    calcul(t.cell(11, 3), "=IF(C8>0,1/C8,0)", '0.00%')
    libelle(t.cell(12, 2), "Fin d'amortissement (dernier jour)")
    calcul(t.cell(12, 3), "=EDATE(C7,12*C8)-1", DATE)
    ligne_entetes(t, 14, ["N°", "Exercice clos le", "Jours amortis (sur 360)", "Base amortissable", "Dotation de l'exercice", "Cumul des amortissements", "Valeur nette comptable"], 1)
    for i in range(41):
        r = 15 + i
        calcul(t.cell(r, 1), f'=IF(B{r}="","",{i + 1})')
        if i == 0:
            calcul(t.cell(r, 2), "=DATE(YEAR(C7)+IF(DATE(YEAR(C7),MONTH(C9),DAY(C9))<C7,1,0),MONTH(C9),DAY(C9))", DATE)
            debut = "$C$7"
        else:
            calcul(t.cell(r, 2), f'=IF(B{r - 1}="","",IF(B{r - 1}>=$C$12,"",EDATE(B{r - 1},12)))', DATE)
            debut = f"(B{r - 1}+1)"
        fin_ = f"MIN(B{r},$C$12)"
        calcul(t.cell(r, 3), f'=IF(B{r}="","",{jours_formule(debut, fin_)})', "0")
        calcul(t.cell(r, 4), f'=IF(B{r}="","",$C$6)', FC)
        prec = "0" if i == 0 else f"N(F{r - 1})"
        calcul(t.cell(r, 5), f'=IF(B{r}="","",IF(B{r}>=$C$12,$C$6-{prec},MIN($C$6-{prec},ROUND($C$6*$C$11*C{r}/360,0))))', FC)
        calcul(t.cell(r, 6), f'=IF(B{r}="","",{prec}+E{r})', FC)
        calcul(t.cell(r, 7), f'=IF(B{r}="","",$C$6-F{r})', FC)
    libelle(t.cell(57, 2), "Total des dotations (doit égaler la valeur d'origine)", True, total_fill)
    calcul(t.cell(57, 5), "=SUM(E15:E55)", FC, True, total_fill)
    calcul(t.cell(58, 2), '=IF(ROUND(E57-C6,0)=0,"Contrôle : le bien est entièrement amorti à la fin du plan","Contrôle : écart à vérifier")', None, True)
    t["B60"] = "Écriture de la dotation (chaque clôture)"
    t["B60"].font = Font(name=F, size=12, bold=True, color=MARINE)
    t["B61"] = "Débit 681 Dotations aux amortissements · Crédit 28… Amortissements (ex. 2845), du montant de la dotation de l'exercice."
    t["B61"].font = Font(name=F, size=10)
    # Registre de plusieurs biens
    g = wb.create_sheet("Registre des immobilisations")
    entete(g, "Registre des immobilisations et dotations d'un exercice", "Saisissez vos biens et l'exercice en C5 : la dotation de l'année se calcule pour chacun.", 9)
    for col, w in zip("ABCDEFGHI", (4, 34, 12, 16, 13, 10, 16, 16, 16)):
        g.column_dimensions[col].width = w
    libelle(g["B5"], "Exercice (année)", True)
    saisie(g["C5"], 2026, "0")
    ligne_entetes(g, 7, ["N°", "Désignation", "Compte", "Valeur d'origine HT", "Mise en service", "Durée (ans)", "Dotation de l'exercice", "Cumul fin d'exercice", "VNC fin d'exercice"], 1)
    ex = [("Véhicule de livraison", "2451", 24000000, dt.date(2026, 4, 1), 5),
          ("Ordinateurs portables (3)", "2442", 5400000, dt.date(2026, 7, 15), 3),
          ("Mobilier de bureau", "2441", 3600000, dt.date(2025, 1, 10), 10)]
    for i in range(60):
        r = 8 + i
        e = ex[i] if i < len(ex) else (None,) * 5
        calcul(g.cell(r, 1), f'=IF(B{r}="","",{i + 1})')
        saisie(g.cell(r, 2), e[0])
        saisie(g.cell(r, 3), e[1], "@")
        saisie(g.cell(r, 4), e[2], FC)
        saisie(g.cell(r, 5), e[3], DATE)
        saisie(g.cell(r, 6), e[4], "0")
        fin_amort = f"(EDATE(E{r},12*F{r})-1)"
        cloture = "DATE($C$5,12,31)"
        # cumul à une date = valeur × jours écoulés depuis la mise en service / (360 × durée), plafonné à la valeur
        cumul = lambda date: f"MIN(D{r},ROUND(D{r}*{jours_formule(f'E{r}', f'MIN({date},{fin_amort})')}/(360*F{r}),0))"
        calcul(g.cell(r, 8), f'=IF(OR(D{r}="",E{r}="",N(F{r})=0),"",IF({cloture}<E{r},0,IF({cloture}>={fin_amort},D{r},{cumul(cloture)})))', FC)
        prec = f"IF(DATE($C$5-1,12,31)<E{r},0,IF(DATE($C$5-1,12,31)>={fin_amort},D{r},{cumul('DATE($C$5-1,12,31)')}))"
        calcul(g.cell(r, 7), f'=IF(H{r}="","",H{r}-{prec})', FC)
        calcul(g.cell(r, 9), f'=IF(H{r}="","",D{r}-H{r})', FC)
    libelle(g.cell(68, 2), "TOTAUX", True, total_fill)
    for k in (4, 7, 8, 9):
        L = get_column_letter(k)
        calcul(g.cell(68, k), f"=SUM({L}8:{L}67)", FC, True, total_fill)
    g.freeze_panes = "A8"
    mode_emploi(wb, "Tableau d'amortissement", "S10 · SYSCOHADA Niveau 1", [
        "Onglet « Tableau d'amortissement » : saisissez la désignation, la valeur d'origine hors taxe (TVA récupérable exclue), "
        "la date de mise en service, la durée d'utilisation et la date de clôture (31/12 en général).",
        "Le tableau calcule pour chaque exercice les jours amortis, la dotation, le cumul et la valeur nette comptable. "
        "La première et la dernière année sont au prorata ; la dernière dotation solde exactement la valeur d'origine.",
        "Onglet « Registre des immobilisations » : listez tous vos biens et choisissez l'exercice en C5 pour obtenir la dotation de l'année, "
        "le cumul et la valeur nette de chacun, et les totaux à comptabiliser.",
        "L'exemple reprend le véhicule de livraison du module S10 : 24 000 000 FC mis en service le 1er avril, 5 ans, "
        "soit 3 600 000 FC la première année, 4 800 000 FC ensuite et 1 200 000 FC la dernière.",
    ], ["Amortissement linéaire au prorata temporis (SYSCOHADA révisé) ; année commerciale de 360 jours, mois de 30 jours.",
        "Pour un bien en composants, faites un tableau par composant. Les durées fiscales admises peuvent différer des durées d'utilisation."])
    proteger(t)
    proteger(g)
    return wb, "eco-campus-S10-tableau-amortissement.xlsx"


# ══════════════════ 4. AE7 — Plan de trésorerie sur 12 mois ══════════════════
def modele_tresorerie():
    wb = classeur()
    p = wb.create_sheet("Plan de trésorerie")
    entete(p, "Plan de trésorerie sur 12 mois", "Encaissements et décaissements prévus, mois par mois, en francs congolais (TTC, à la date du paiement).", 16)
    p.column_dimensions["A"].width = 42
    for k in range(2, 15):
        p.column_dimensions[get_column_letter(k)].width = 13
    libelle(p["A5"], "Premier mois du plan")
    saisie(p["B5"], dt.date(2027, 1, 1), "mmm yyyy")
    libelle(p["A6"], "Trésorerie disponible au début (banques + caisse)")
    saisie(p["B6"], 15000000, FC)
    libelle(p["A7"], "Seuil de sécurité (trésorerie minimale souhaitée)")
    saisie(p["B7"], 5000000, FC)
    ligne_entetes(p, 9, ["Rubrique"] + [""] * 12 + ["Total"])
    for m in range(12):
        c = p.cell(9, 2 + m)
        c.value = f"=EDATE($B$5,{m})"
        c.number_format = "mmm yyyy"
    enc = [("Ventes au comptant", [18e6, 18e6, 20e6, 20e6, 22e6, 22e6, 20e6, 18e6, 22e6, 24e6, 26e6, 30e6]),
           ("Encaissements des clients (ventes à crédit)", [10e6, 12e6, 12e6, 14e6, 14e6, 15e6, 15e6, 14e6, 15e6, 16e6, 18e6, 20e6]),
           ("Apports des associés", [0] * 12),
           ("Emprunts reçus", [0, 0, 20e6] + [0] * 9),
           ("Autres encaissements (subventions, cessions…)", [0] * 12)]
    dec = [("Achats de marchandises et matières (fournisseurs)", [16e6, 17e6, 18e6, 19e6, 20e6, 20e6, 19e6, 18e6, 20e6, 22e6, 24e6, 27e6]),
           ("Salaires nets", [6e6] * 12),
           ("CNSS, IPR, INPP, ONEM", [2.2e6] * 12),
           ("TVA à payer", [1.5e6] * 12),
           ("Loyer et charges locatives", [2.5e6] * 12),
           ("Eau, électricité, télécommunications, carburant", [1.2e6] * 12),
           ("Impôt sur le bénéfice (acomptes et solde)", [0, 0, 0, 3e6, 0, 0, 0, 2e6, 0, 2e6, 0, 1e6]),
           ("Investissements (matériel, véhicules)", [0, 0, 25e6] + [0] * 9),
           ("Remboursement d'emprunt (capital et intérêts)", [0, 0, 0] + [1.9e6] * 9),
           ("Autres décaissements", [0.5e6] * 12)]
    r = 10
    libelle(p.cell(r, 1), "ENCAISSEMENTS", True, total_fill)
    r += 1
    d_enc = r
    for l, vals in enc:
        libelle(p.cell(r, 1), l)
        for m in range(12):
            saisie(p.cell(r, 2 + m), vals[m] or None, FC)
        calcul(p.cell(r, 14), f"=SUM(B{r}:M{r})", FC, True)
        r += 1
    f_enc = r - 1
    libelle(p.cell(r, 1), "Total des encaissements", True, total_fill)
    for m in range(13):
        L = get_column_letter(2 + m)
        calcul(p.cell(r, 2 + m), f"=SUM({L}{d_enc}:{L}{f_enc})", FC, True, total_fill)
    t_enc = r
    r += 2
    libelle(p.cell(r, 1), "DÉCAISSEMENTS", True, total_fill)
    r += 1
    d_dec = r
    for l, vals in dec:
        libelle(p.cell(r, 1), l)
        for m in range(12):
            saisie(p.cell(r, 2 + m), vals[m] or None, FC)
        calcul(p.cell(r, 14), f"=SUM(B{r}:M{r})", FC, True)
        r += 1
    f_dec = r - 1
    libelle(p.cell(r, 1), "Total des décaissements", True, total_fill)
    for m in range(13):
        L = get_column_letter(2 + m)
        calcul(p.cell(r, 2 + m), f"=SUM({L}{d_dec}:{L}{f_dec})", FC, True, total_fill)
    t_dec = r
    r += 2
    libelle(p.cell(r, 1), "Solde du mois (encaissements − décaissements)", True)
    for m in range(13):
        L = get_column_letter(2 + m)
        calcul(p.cell(r, 2 + m), f"={L}{t_enc}-{L}{t_dec}", FC, True)
    s = r
    r += 1
    libelle(p.cell(r, 1), "Trésorerie en début de mois", True)
    for m in range(12):
        L = get_column_letter(2 + m)
        calcul(p.cell(r, 2 + m), "=$B$6" if m == 0 else f"={get_column_letter(1 + m)}{r + 1}", FC)
    deb = r
    r += 1
    libelle(p.cell(r, 1), "TRÉSORERIE EN FIN DE MOIS", True, res_fill)
    for m in range(12):
        L = get_column_letter(2 + m)
        calcul(p.cell(r, 2 + m), f"={L}{deb}+{L}{s}", FC, True, res_fill)
    fin_r = r
    r += 1
    libelle(p.cell(r, 1), "Alerte", True)
    for m in range(12):
        L = get_column_letter(2 + m)
        calcul(p.cell(r, 2 + m), f'=IF({L}{fin_r}<0,"Découvert",IF({L}{fin_r}<$B$7,"Sous le seuil","OK"))')
        p.cell(r, 2 + m).alignment = Alignment(horizontal="center")
    al = r
    rouge = PatternFill("solid", fgColor="FECACA")
    orange = PatternFill("solid", fgColor="FED7AA")
    vert = PatternFill("solid", fgColor="BBF7D0")
    rng = f"B{al}:M{al}"
    p.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"Découvert"'], fill=rouge))
    p.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"Sous le seuil"'], fill=orange))
    p.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"OK"'], fill=vert))
    p.conditional_formatting.add(f"B{fin_r}:M{fin_r}", CellIsRule(operator="lessThan", formula=["0"], font=Font(color="DC2626", bold=True)))
    r += 2
    libelle(p.cell(r, 1), "Trésorerie la plus basse de l'année", True)
    calcul(p.cell(r, 2), f"=MIN(B{fin_r}:M{fin_r})", FC, True)
    libelle(p.cell(r + 1, 1), "Mois de la trésorerie la plus basse", True)
    calcul(p.cell(r + 1, 2), f"=INDEX(B9:M9,MATCH(B{r},B{fin_r}:M{fin_r},0))", "mmm yyyy", True)
    libelle(p.cell(r + 2, 1), "Besoin de financement pour rester au-dessus du seuil", True)
    calcul(p.cell(r + 2, 2), f"=MAX(0,B7-B{r})", FC, True, res_fill)
    p.freeze_panes = "B10"
    mode_emploi(wb, "Plan de trésorerie sur 12 mois", "AE7 · Administration des entreprises", [
        "Indiquez le premier mois, la trésorerie disponible au départ (banques + caisse) et le seuil de sécurité que vous voulez garder.",
        "Saisissez les encaissements et décaissements prévus à la date où l'argent entre ou sort réellement (montants TTC), "
        "pas à la date de la facture : une vente à 30 jours encaissée en mars se met en mars.",
        "La ligne « Trésorerie en fin de mois » et l'alerte (OK, sous le seuil, découvert) se calculent seules.",
        "En bas : la trésorerie la plus basse de l'année, son mois et le financement à négocier (découvert autorisé, crédit de campagne, apport).",
        "L'exemple illustre une PME commerciale de Kinshasa : un achat de matériel en mars, financé en partie par un emprunt, "
        "fait passer la trésorerie sous le seuil ; à vous d'ajuster le calendrier ou le financement.",
    ], ["Méthode du budget de trésorerie (module AE7, Piloter : objectifs, budget et tableau de bord).",
        "Les montants de l'exemple sont fictifs. Pensez aux échéances fiscales et sociales du 15 de chaque mois et aux acomptes d'impôt."])
    proteger(p)
    return wb, "eco-campus-AE7-plan-de-tresorerie-12-mois.xlsx"


# ══════════════════ 5. F11 — Bulletin de paie RDC ══════════════════
def modele_paie():
    wb = classeur()
    b = wb.create_sheet("Bulletin de paie")
    pa = wb.create_sheet("Paramètres")
    # ── Paramètres (taux 2026 du module F11, src/fiscal/paie.js)
    entete(pa, "Paramètres de paie (RDC, 2026)", "Taux repris du module F11. Mettez-les à jour quand la réglementation change.", 4)
    pa.column_dimensions["A"].width, pa.column_dimensions["B"].width, pa.column_dimensions["C"].width = 52, 16, 60
    ligne_entetes(pa, 5, ["Paramètre", "Valeur", "Source"])
    P = [("CNSS : pension, part salariale", 0.05, '0.0%', "Décret n° 18/04 du 24 novembre 2018"),
         ("CNSS : pension, part patronale", 0.05, '0.0%', "Décret n° 18/04 du 24 novembre 2018"),
         ("CNSS : risques professionnels (employeur)", 0.015, '0.0%', "Décret n° 18/04 du 24 novembre 2018"),
         ("CNSS : prestations familiales (employeur)", 0.065, '0.0%', "Décret n° 18/04 du 24 novembre 2018"),
         ("ONEM (employeur)", 0.005, '0.0%', "Arrêté ONEM 2025, depuis le 5 août 2025"),
         ("INPP : 1 à 50 travailleurs", 0.035, '0.0%', "Barème INPP 2026"),
         ("INPP : 51 à 300 travailleurs", 0.03, '0.0%', "Barème INPP 2026"),
         ("INPP : plus de 300 travailleurs", 0.02, '0.0%', "Barème INPP 2026"),
         ("INPP : entreprise publique", 0.04, '0.0%', "Barème INPP 2026"),
         ("Logement immunisé : plafond en % du salaire de base", 0.30, '0%', "Code des impôts, IPR"),
         ("IPR : tranche 1, jusqu'à (annuel)", 1944000, FC, "Art. 84 (barème annuel), soit 162 000 FC par mois"),
         ("IPR : tranche 2, jusqu'à (annuel)", 21600000, FC, "Art. 84, soit 1 800 000 FC par mois"),
         ("IPR : tranche 3, jusqu'à (annuel)", 43200000, FC, "Art. 84, soit 3 600 000 FC par mois"),
         ("IPR : taux tranche 1", 0.03, '0%', "Art. 84"),
         ("IPR : taux tranche 2", 0.15, '0%', "Art. 84"),
         ("IPR : taux tranche 3", 0.30, '0%', "Art. 84"),
         ("IPR : taux au-delà", 0.40, '0%', "Art. 84"),
         ("IPR : plafond en % du revenu imposable", 0.30, '0%', "Art. 84 par. 2"),
         ("IPR : réduction par personne à charge", 0.02, '0%', "Art. 89"),
         ("IPR : nombre maximal de personnes à charge", 9, "0", "Art. 89"),
         ("IPR : minimum mensuel (FC)", 2000, FC, "Art. 84 par. 4"),
         ("SMIG journalier (FC)", 21500, FC, "Décret n° 25/22 du 30 mai 2025"),
         ("Jours ouvrables par mois", 26, "0", "Usage : salaire mensuel = 26 jours")]
    for i, (l, val, fmt, src) in enumerate(P):
        r = 6 + i
        libelle(pa.cell(r, 1), l)
        saisie(pa.cell(r, 2), val, fmt)
        libelle(pa.cell(r, 3), src)
    R = {k: f"Paramètres!$B${6 + i}" for i, k in enumerate(
        ["cnss_s", "cnss_p", "cnss_r", "cnss_f", "onem", "inpp1", "inpp2", "inpp3", "inpp4", "loge", "t1", "t2", "t3",
         "x1", "x2", "x3", "x4", "plaf", "red", "chmax", "min", "smig", "jours"])}
    # ── Bulletin
    entete(b, "Bulletin de paie", "Du brut au net et coût employeur, selon les règles du module F11.", 4)
    b.column_dimensions["A"].width, b.column_dimensions["B"].width, b.column_dimensions["C"].width, b.column_dimensions["D"].width = 50, 20, 4, 40
    infos = [(5, "Employeur", "SARL BOMOKO (exemple du module F11)", None),
             (6, "Salarié", "M. KABASELE", None),
             (7, "Fonction / catégorie", "Comptable", None),
             (8, "Mois de paie", dt.date(2026, 6, 1), "mmmm yyyy"),
             (9, "Personnes à charge (au 1er janvier)", 4, "0"),
             (10, "Effectif de l'entreprise (INPP)", "1 à 50 travailleurs", None)]
    for r, l, val, fmt in infos:
        libelle(b.cell(r, 1), l)
        saisie(b.cell(r, 2), val, fmt)
    liste(b, "B10", ["1 à 50 travailleurs", "51 à 300 travailleurs", "Plus de 300 travailleurs", "Entreprise publique"])
    ligne_entetes(b, 12, ["Éléments de rémunération", "Montant (FC)"])
    gains = [(13, "Salaire de base", 1200000), (14, "Primes et heures supplémentaires", 150000), (15, "Indemnité de logement", 300000),
             (16, "Indemnité de transport", 120000), (17, "Allocations familiales légales", 90000)]
    for r, l, val in gains:
        libelle(b.cell(r, 1), l)
        saisie(b.cell(r, 2), val, FC)
    C = [  # ligne, libellé, formule, gras, fond
        (18, "Rémunération brute (total)", "=SUM(B13:B17)", True, total_fill),
        (20, "Logement immunisé (au plus 30 % du salaire de base)", f"=MIN(B15,ROUND(B13*{R['loge']},0))", False, None),
        (21, "Logement imposable (au-delà de 30 %)", "=B15-B20", False, None),
        (22, "Assiette CNSS et IPR (transport et allocations immunisés)", "=B13+B14+B21", True, total_fill),
        (23, "CNSS salarié (5 %)", f"=ROUND(B22*{R['cnss_s']},0)", False, None),
        (24, "Revenu imposable (arrondi à la dizaine)", "=IF((B22-B23)-FLOOR(B22-B23,10)>5,FLOOR(B22-B23,10)+10,FLOOR(B22-B23,10))", True, None),
        (25, "Revenu imposable annuel (× 12)", "=B24*12", False, None),
        (26, "IPR annuel selon le barème", f"=ROUND({R['x1']}*MIN(B25,{R['t1']})+{R['x2']}*MAX(0,MIN(B25,{R['t2']})-{R['t1']})"
                                         f"+{R['x3']}*MAX(0,MIN(B25,{R['t3']})-{R['t2']})+{R['x4']}*MAX(0,B25-{R['t3']}),0)", False, None),
        (27, "IPR annuel après plafond de 30 %", f"=MIN(B26,ROUND(B25*{R['plaf']},0))", False, None),
        (28, "Réduction pour charges de famille (2 % par personne, 9 au plus)", f"=ROUND(B27*{R['red']}*MIN(MAX(0,INT(B9)),{R['chmax']}),0)", False, None),
        (29, "IPR du mois (minimum 2 000 FC)", f"=IF(B24<=0,0,MAX({R['min']},ROUND((B27-B28)/12,0)))", True, None),
        (31, "Rémunération brute", "=B18", False, None),
        (32, "− CNSS salarié", "=-B23", False, None),
        (33, "− IPR", "=-B29", False, None),
        (34, "Avances et acomptes déjà versés (compte 421)", None, False, None),
        (35, "NET À PAYER", "=B31+B32+B33-N(B34)", True, res_fill),
        (37, "CNSS employeur (pension 5 % + risques 1,5 % + familiales 6,5 %)", f"=ROUND(B22*({R['cnss_p']}+{R['cnss_r']}+{R['cnss_f']}),0)", False, None),
        (38, "INPP (selon l'effectif)", f"=ROUND(B22*IF(B10=\"51 à 300 travailleurs\",{R['inpp2']},IF(B10=\"Plus de 300 travailleurs\",{R['inpp3']},IF(B10=\"Entreprise publique\",{R['inpp4']},{R['inpp1']}))),0)", False, None),
        (39, "ONEM (0,5 %)", f"=ROUND(B22*{R['onem']},0)", False, None),
        (40, "COÛT TOTAL POUR L'EMPLOYEUR", "=B18+B37+B38+B39", True, res_fill),
    ]
    for r, l, f, g, fond in C:
        libelle(b.cell(r, 1), l, g, fond)
        if f is None:
            saisie(b.cell(r, 2), None, FC)
        else:
            calcul(b.cell(r, 2), f, FC, g, fond)
    for r, t in ((19, "Assiettes"), (30, "Du brut au net"), (36, "Charges patronales")):
        b.cell(r, 1, t).font = Font(name=F, size=11, bold=True, color=MARINE)
    calcul(b["D13"], f'=IF(B13<{R["smig"]}*{R["jours"]},"Attention : salaire de base sous le SMIG ("&TEXT({R["smig"]}*{R["jours"]},"# ##0")&" FC)","Salaire de base au moins égal au SMIG")', None, True)
    calcul(b["D15"], '=IF(B21>0,"Logement au-delà de 30 % : l\'excédent est imposable et cotisable","Logement dans la limite de 30 %")')
    b["D13"].alignment = b["D15"].alignment = Alignment(wrap_text=True)
    # Écritures
    b["A42"] = "Écritures de paie (SYSCOHADA révisé)"
    b["A42"].font = Font(name=F, size=12, bold=True, color=MARINE)
    ligne_entetes(b, 43, ["Compte et intitulé", "Débit", "", "Crédit"])
    ecr = [("661 Rémunérations directes versées au personnel (brut)", "=B18", None),
           ("431 Sécurité sociale (CNSS salarié)", None, "=B23"),
           ("4472 Impôts retenus à la source (IPR)", None, "=B29"),
           ("421 Personnel, avances et acomptes", None, "=N(B34)"),
           ("422 Personnel, rémunérations dues (net)", None, "=B35"),
           ("6641 Charges sociales (CNSS employeur)", "=B37", None),
           ("431 Sécurité sociale (CNSS employeur)", None, "=B37"),
           ("6413 Taxes sur salaires (INPP, ONEM)", "=B38+B39", None),
           ("4318 Autres cotisations sociales (INPP, ONEM)", None, "=B38+B39")]
    for i, (l, de, cr) in enumerate(ecr):
        r = 44 + i
        libelle(b.cell(r, 1), l)
        calcul(b.cell(r, 2), de or 0, FC)
        calcul(b.cell(r, 4), cr or 0, FC)
    libelle(b.cell(53, 1), "Totaux", True, total_fill)
    calcul(b.cell(53, 2), "=SUM(B44:B52)", FC, True, total_fill)
    calcul(b.cell(53, 4), "=SUM(D44:D52)", FC, True, total_fill)
    calcul(b.cell(54, 1), '=IF(ROUND(B53-D53,0)=0,"Écritures équilibrées","Écritures déséquilibrées")', None, True)
    b["A55"] = "Reversements au plus tard le 15 du mois suivant : CNSS (part salariale et patronale), IPR à la DGI, INPP et ONEM."
    b["A55"].font = Font(name=F, size=9, italic=True, color="475569")
    mode_emploi(wb, "Bulletin de paie RDC", "F11 · Code des impôts", [
        "Onglet « Bulletin de paie » : saisissez l'employeur, le salarié, le mois, le nombre de personnes à charge et l'effectif de l'entreprise (liste).",
        "Saisissez les éléments de rémunération du mois : salaire de base, primes, logement, transport et allocations familiales légales.",
        "Le bulletin calcule l'assiette (logement immunisé dans la limite de 30 % du salaire de base, transport et allocations immunisés), "
        "la CNSS salariale, le revenu imposable arrondi à la dizaine, l'IPR (barème, plafond de 30 %, réduction pour charges de famille, minimum), "
        "le net à payer et le coût employeur.",
        "Un contrôle signale un salaire de base inférieur au SMIG et un logement qui dépasse 30 % du salaire de base.",
        "Les écritures de paie et des charges patronales sont proposées en bas, équilibrées.",
        "L'exemple reprend M. KABASELE du module F11 : brut 1 860 000 FC, CNSS 67 500 FC, IPR 159 100 FC, net 1 633 400 FC, coût employeur 2 089 500 FC.",
        "Onglet « Paramètres » : tous les taux et barèmes, avec leur source. Mettez-les à jour quand un texte change.",
    ], ["CNSS : Décret n° 18/04 du 24 novembre 2018 (5 % + 13 %). ONEM : 0,5 % depuis le 5 août 2025. INPP : barème 2026 selon l'effectif.",
        "IPR : Code des impôts, art. 84, 88 et 89 (barème annuel ramené au mois, plafond de 30 %, 2 % par personne à charge, minimum 2 000 FC).",
        "SMIG : Décret n° 25/22 du 30 mai 2025. Assiette des cotisations retenue comme dans le module : rémunération hors éléments immunisés.",
        "Cas particuliers (avantages en nature, expatriés et IERE, indemnités de fin de contrat, conventions collectives) : non traités."])
    proteger(b)
    proteger(pa)
    return wb, "eco-campus-F11-bulletin-de-paie.xlsx"


MODELES = [modele_journal, modele_tva, modele_amortissement, modele_tresorerie, modele_paie]

if __name__ == "__main__":
    from modeles2 import MODELES2
    from modeles3 import MODELES3
    from modeles4 import MODELES4
    os.makedirs(SORTIE, exist_ok=True)
    for f in MODELES + MODELES2 + MODELES3 + MODELES4:
        wb, nom = f()
        for ws in wb.worksheets:
            ws.sheet_properties.tabColor = "8EA9D1" if ws.title != "Mode d'emploi" else OR
        wb.properties.creator = "Éco-Campus RDC"
        wb.properties.title = nom.replace(".xlsx", "")
        wb.save(os.path.join(SORTIE, nom))
        print("OK", nom)
