# -*- coding: utf-8 -*-
"""Modèles Excel, 2e série : IS et calendrier fiscal (F15, F7), tableau d'emprunt (FE4),
devis-facture-avoir (DC2, DC4, DC5), budget et tableau de bord (AE7). Lancé par generer_modeles.py."""
import datetime as dt

from openpyxl.comments import Comment
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

from generer_modeles import (DATE, F, FC, MARINE, PCT, calcul, classeur, entete, gras_f, libelle, ligne_entetes, liste,
                             mode_emploi, proteger, res_fill, saisie, total_fill)

ROUGE = PatternFill("solid", fgColor="FECACA")
ORANGE = PatternFill("solid", fgColor="FED7AA")
VERT = PatternFill("solid", fgColor="BBF7D0")
GRIS_CLAIR = PatternFill("solid", fgColor="E2E8F0")
MOIS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"]


def voyants(ws, plage):
    ws.conditional_formatting.add(plage, CellIsRule(operator="equal", formula=['"Rouge"'], fill=ROUGE))
    ws.conditional_formatting.add(plage, CellIsRule(operator="equal", formula=['"Orange"'], fill=ORANGE))
    ws.conditional_formatting.add(plage, CellIsRule(operator="equal", formula=['"Vert"'], fill=VERT))


def section(ws, cellule, texte):
    ws[cellule] = texte
    ws[cellule].font = Font(name=F, size=12, bold=True, color=MARINE)


# ══════════════════ 6. F15 — Impôt sur les sociétés et calendrier fiscal ══════════════════
def modele_is():
    wb = classeur()
    c = wb.create_sheet("Calcul de l'IS")
    entete(c, "Impôt sur les sociétés (IS)", "Du résultat comptable à l'IS dû, impôt minimum, acomptes et solde (loi n° 23/053, depuis le 1er janvier 2026).", 5)
    c.column_dimensions["A"].width, c.column_dimensions["B"].width, c.column_dimensions["C"].width = 4, 66, 20
    c.column_dimensions["D"].width, c.column_dimensions["E"].width = 16, 40
    section(c, "B5", "Données de l'exercice")
    donnees = [  # ligne, libellé, valeur, format
        (6, "Société", "SA KIN NÉGOCE (exemple du module F15)", None),
        (7, "Exercice (année)", 2026, "0"),
        (8, "Chiffre d'affaires hors taxes déclaré", 800000000, FC),
        (9, "Résultat comptable avant impôt (SYSCOHADA)", 120000000, FC),
        (10, "IS déclaré pour l'exercice précédent (base des acomptes de l'exercice)", 25000000, FC),
    ]
    section(c, "B12", "Charges comptabilisées à examiner")
    charges = [
        (13, "Amendes, confiscations et pénalités (non déductibles, art. 50-3)", 3000000),
        (14, "Cadeaux et objets publicitaires (déductibles jusqu'à 2 ‰ du CA, art. 49-1)", 2500000),
        (15, "Frais de représentation (déductibles à 60 %, art. 49-2)", 4000000),
        (16, "Dons et libéralités (déductibles jusqu'à 0,5 % du CA, art. 44)", 5000000),
        (17, "Autres charges non déductibles (provisions non admises, dépenses somptuaires, IS comptabilisé…)", None),
        (18, "Produits non imposables à déduire (art. 19)", None),
    ]
    section(c, "B20", "Déficits fiscaux encore reportables (3 exercices précédents, art. 51)")
    deficits = [(21, "Déficit restant de l'exercice N − 3", None), (22, "Déficit restant de l'exercice N − 2", None),
                (23, "Déficit restant de l'exercice N − 1", 16500000)]
    for r, l, v, fmt in donnees:
        libelle(c.cell(r, 2), l)
        saisie(c.cell(r, 3), v, fmt)
    for r, l, v in charges + deficits:
        libelle(c.cell(r, 2), l)
        saisie(c.cell(r, 3), v, FC)
    # Paramètres
    section(c, "E5", "Paramètres (loi n° 23/053)")
    params = [(6, "Taux de l'IS (art. 56)", 0.30, '0%'), (7, "Impôt minimum : % du CA (art. 57)", 0.01, '0.0%'),
              (8, "Cadeaux : plafond en % du CA", 0.002, '0.0%'), (9, "Représentation : part déductible", 0.60, '0%'),
              (10, "Dons : plafond en % du CA", 0.005, '0.0%'), (11, "1er acompte (avant le 1er août)", 0.30, '0%'),
              (12, "2e acompte (avant le 1er octobre)", 0.30, '0%'), (13, "3e acompte (avant le 1er décembre)", 0.20, '0%')]
    c.column_dimensions["F"].width = 12
    for r, l, v, fmt in params:
        libelle(c.cell(r, 5), l)
        saisie(c.cell(r, 6), v, fmt)
    P = {k: f"$F${r}" for k, r in zip(["is", "min", "cad", "rep", "dons", "a1", "a2", "a3"], range(6, 14))}
    # Calcul
    ligne_entetes(c, 25, ["", "Du résultat comptable au bénéfice imposable", "Montant (FC)"])
    calc = [
        (26, "Résultat comptable avant impôt", "=C9", False),
        (27, "+ Amendes et pénalités", "=N(C13)", False),
        (28, "+ Cadeaux au-delà de 2 ‰ du chiffre d'affaires", f"=MAX(0,N(C14)-ROUND(C8*{P['cad']},0))", False),
        (29, "+ Part non déductible des frais de représentation (40 %)", f"=ROUND(N(C15)*(1-{P['rep']}),0)", False),
        (30, "+ Dons au-delà de 0,5 % du CA (en totalité si le résultat avant dons n'est pas positif)",
         f"=IF(C9+N(C16)<=0,N(C16),MAX(0,N(C16)-ROUND(C8*{P['dons']},0)))", False),
        (31, "+ Autres charges non déductibles", "=N(C17)", False),
        (32, "− Produits non imposables", "=-N(C18)", False),
        (33, "Résultat fiscal avant imputation des déficits", "=SUM(C26:C32)", True),
        (34, "− Déficits antérieurs imputés (dans la limite du bénéfice)", "=-MIN(MAX(C33,0),SUM(C21:C23))", False),
        (35, "Bénéfice net imposable", "=MAX(C33+C34,0)", True),
        (36, "Déficit de l'exercice, reportable sur les 3 exercices suivants", "=MAX(-C33,0)", False),
        (38, "IS calculé : bénéfice imposable × 30 %", f"=ROUND(C35*{P['is']},0)", False),
        (39, "Impôt minimum : 1 % du chiffre d'affaires", f"=ROUND(C8*{P['min']},0)", False),
        (40, "IS DÛ (le plus élevé des deux)", "=MAX(C38,C39)", True),
        (41, "− Acomptes versés pendant l'exercice", "=SUM(C45:C47)", False),
        (42, "SOLDE À PAYER au dépôt de la déclaration", "=MAX(C40-C41,0)", True),
        (43, "Crédit d'impôt (acomptes supérieurs à l'IS dû, imputable sur d'autres impôts)", "=MAX(C41-C40,0)", False),
    ]
    for r, l, f, g in calc:
        fond = res_fill if r in (40, 42) else (total_fill if g else None)
        libelle(c.cell(r, 2), l, g, fond)
        calcul(c.cell(r, 3), f, FC, g, fond)
    calcul(c["D40"], '=IF(C39>C38,"Impôt minimum","IS à 30 %")', None, True)
    calcul(c["D42"], '="au plus tard le "&TEXT(DATE(C7+1,4,30),"dd/mm/yyyy")', None)
    ligne_entetes(c, 44, ["", "Acomptes de l'exercice (base : IS de l'exercice précédent)", "Montant (FC)", "À payer avant le"])
    for i, (k, mois) in enumerate([("a1", 8), ("a2", 10), ("a3", 12)]):
        r = 45 + i
        libelle(c.cell(r, 2), f"{i + 1}{'er' if i == 0 else 'e'} acompte")
        calcul(c.cell(r, 3), f"=ROUND(C10*{P[k]},0)", FC)
        calcul(c.cell(r, 4), f"=DATE($C$7,{mois},1)", DATE)
    ligne_entetes(c, 49, ["", "Acomptes de l'exercice suivant (base : IS dû calculé ici)", "Montant (FC)", "À payer avant le"])
    for i, (k, mois) in enumerate([("a1", 8), ("a2", 10), ("a3", 12)]):
        r = 50 + i
        libelle(c.cell(r, 2), f"{i + 1}{'er' if i == 0 else 'e'} acompte")
        calcul(c.cell(r, 3), f"=ROUND($C$40*{P[k]},0)", FC)
        calcul(c.cell(r, 4), f"=DATE($C$7+1,{mois},1)", DATE)
    section(c, "B54", "Écritures (SYSCOHADA révisé)")
    ligne_entetes(c, 55, ["", "Compte et intitulé", "Débit", "Crédit"])
    ecr = [("Acomptes : 441 État, impôt sur les bénéfices", "=C41", 0), ("     521 Banques", 0, "=C41"),
           ("Clôture : 891 Impôts sur les bénéfices de l'exercice", "=C40", 0), ("     441 État, impôt sur les bénéfices", 0, "=C40")]
    for i, (l, de, cr) in enumerate(ecr):
        r = 56 + i
        libelle(c.cell(r, 2), l)
        calcul(c.cell(r, 3), de, FC)
        calcul(c.cell(r, 4), cr, FC)
    c["B61"] = "Le solde du 441 (débiteur = crédit d'impôt, créditeur = solde à payer) est réglé au dépôt de la déclaration."
    c["B61"].font = Font(name=F, size=9, italic=True, color="475569")

    # ── Calendrier fiscal
    k = wb.create_sheet("Calendrier fiscal")
    entete(k, "Calendrier fiscal et social de l'année", "Échéances des sociétés au régime réel. Saisissez l'année, les montants et la date de paiement : le statut se met à jour.", 7)
    for col, w in zip("ABCDEFG", (14, 30, 58, 16, 14, 18, 4)):
        k.column_dimensions[col].width = w
    libelle(k["A5"], "Année", True)
    saisie(k["B5"], 2026, "0")
    ligne_entetes(k, 7, ["Date limite", "Impôt ou cotisation", "Objet", "Montant (FC)", "Payé le", "Statut"])
    lignes = []
    for m in range(1, 13):
        prec = MOIS[(m - 2) % 12].lower()
        an = "" if m > 1 else " (année précédente)"
        lignes.append((f"=DATE($B$5,{m},15)", "TVA", f"Déclaration et paiement de la TVA de {prec}{an}"))
        lignes.append((f"=DATE($B$5,{m},15)", "Salaires", f"Déclaration unique de {prec}{an} : IRPP retenu, CNSS, INPP, ONEM"))
        if m == 4:
            lignes.append(("=DATE($B$5,4,30)", "IS", "Déclaration de l'IS de l'exercice précédent avec les états financiers, et paiement du solde"))
            lignes.append(("=DATE($B$5,4,30)", "IRPP", "Déclaration annuelle de l'IRPP (personnes physiques ; salariés dispensés si l'impôt a été retenu)"))
        if m == 6:
            lignes.append(("=DATE($B$5,6,30)", "Prix de transfert", "Documentation des prix de transfert (sociétés concernées), 2 mois après l'échéance de l'IS"))
        if m == 7:
            lignes.append(("=DATE($B$5,7,31)", "IS", "1er acompte : 30 % de l'IS de l'exercice précédent (avant le 1er août)"))
        if m == 9:
            lignes.append(("=DATE($B$5,9,30)", "IS", "2e acompte : 30 % de l'IS de l'exercice précédent (avant le 1er octobre)"))
        if m == 11:
            lignes.append(("=DATE($B$5,11,30)", "IS", "3e acompte : 20 % de l'IS de l'exercice précédent (avant le 1er décembre)"))
    exemples = {0: (9600000, dt.date(2026, 1, 12)), 1: (2100000, dt.date(2026, 1, 14))}
    for i, (d, imp, obj) in enumerate(lignes):
        r = 8 + i
        calcul(k.cell(r, 1), d, DATE)
        libelle(k.cell(r, 2), imp)
        libelle(k.cell(r, 3), obj)
        ex = exemples.get(i, (None, None))
        saisie(k.cell(r, 4), ex[0], FC)
        saisie(k.cell(r, 5), ex[1], DATE)
        calcul(k.cell(r, 6), f'=IF(E{r}<>"",IF(E{r}<=A{r},"Payé à temps","Payé en retard"),IF(TODAY()>A{r},"En retard",IF(A{r}-TODAY()<=10,"Dans 10 jours ou moins","À venir")))')
    fin = 7 + len(lignes)
    plage = f"F8:F{fin}"
    k.conditional_formatting.add(plage, CellIsRule(operator="equal", formula=['"Payé à temps"'], fill=VERT))
    k.conditional_formatting.add(plage, CellIsRule(operator="equal", formula=['"Payé en retard"'], fill=ORANGE))
    k.conditional_formatting.add(plage, CellIsRule(operator="equal", formula=['"En retard"'], fill=ROUGE))
    k.conditional_formatting.add(plage, CellIsRule(operator="equal", formula=['"Dans 10 jours ou moins"'], fill=PatternFill("solid", fgColor="FEF08A")))
    libelle(k.cell(fin + 1, 3), "Total payé dans l'année", True, total_fill)
    calcul(k.cell(fin + 1, 4), f"=SUM(D8:D{fin})", FC, True, total_fill)
    k.cell(fin + 3, 1, "Quand une échéance tombe un samedi, un dimanche ou un jour férié, vérifiez auprès de votre centre des impôts la date retenue.").font = Font(name=F, size=9, italic=True, color="475569")
    k.freeze_panes = "A8"
    mode_emploi(wb, "IS et calendrier fiscal", "F15 · Code des impôts (et F7 pour les échéances)", [
        "Onglet « Calcul de l'IS » : saisissez le chiffre d'affaires, le résultat comptable avant impôt, l'IS de l'exercice précédent, "
        "les charges à examiner et les déficits encore reportables.",
        "Le modèle réintègre les amendes, la part des cadeaux au-delà de 2 ‰ du CA, 40 % des frais de représentation et les dons au-delà de 0,5 % du CA, "
        "impute les déficits, compare l'IS à 30 % avec l'impôt minimum de 1 % du CA et retient le plus élevé.",
        "Il calcule les trois acomptes (30 %, 30 %, 20 % de l'IS de l'exercice précédent), le solde à payer au 30 avril ou le crédit d'impôt, "
        "les acomptes de l'exercice suivant et les écritures.",
        "Onglet « Calendrier fiscal » : choisissez l'année ; saisissez le montant et la date de paiement de chaque échéance pour suivre les retards.",
        "L'exemple reprend SA KIN NÉGOCE du module F15 : bénéfice imposable 110 000 000 FC, IS 33 000 000 FC, acomptes 20 000 000 FC, "
        "solde 13 000 000 FC ; acomptes suivants 9 900 000, 9 900 000 et 6 600 000 FC.",
    ], ["Loi n° 23/053 du 30 novembre 2023 relative à l'IS et à l'IRPP (art. 44, 49, 50, 51, 56, 57) ; loi n° 23/052 (procédures fiscales : "
        "art. 12-13, 18, 24 ter, 57 bis et 57 ter), en vigueur depuis le 1er janvier 2026.",
        "Les autres limites (intérêts des comptes courants, redevances, intérêts versés à une entité liée, frais de communication) sont à saisir "
        "dans « Autres charges non déductibles » après calcul.",
        "Petites entreprises, régimes miniers et pétroliers, conventions particulières : non traités."])
    proteger(c)
    proteger(k)
    return wb, "eco-campus-F15-IS-et-calendrier-fiscal.xlsx"


# ══════════════════ 7. FE4 — Tableau d'emprunt et coût actuariel ══════════════════
def modele_emprunt():
    wb = classeur()
    e = wb.create_sheet("Tableau d'emprunt")
    entete(e, "Tableau d'emprunt et coût réel", "Échéancier, intérêts, capital restant dû et coût actuariel avant et après impôt.", 10)
    for col, w in zip("ABCDEFGHIJ", (8, 13, 17, 15, 15, 15, 17, 16, 16, 4)):
        e.column_dimensions[col].width = w
    e.column_dimensions["B"].width = 13
    # Paramètres dans B/D (étiquette sur A:C fusionnée)
    params = [(5, "Emprunteur", "AGRO-KASAÏ SA (exemple du module FE4)", None),
              (6, "Devise", "USD", None),
              (7, "Montant emprunté", 300000, FC),
              (8, "Taux nominal annuel", 0.12, '0.00%'),
              (9, "Durée (années)", 4, "0"),
              (10, "Périodicité des échéances", "Annuelle", None),
              (11, "Mode de remboursement", "Amortissements constants", None),
              (12, "Date de déblocage des fonds", dt.date(2026, 1, 1), DATE),
              (13, "Frais de dossier (% du montant, payés au départ)", 0.02, '0.00%'),
              (14, "Taux de l'IS (économie d'impôt sur intérêts et frais)", 0.30, '0%')]
    for r, l, v, fmt in params:
        e.merge_cells(start_row=r, start_column=1, end_row=r, end_column=3)
        libelle(e.cell(r, 1), l)
        saisie(e.cell(r, 4), v, fmt)
    e.merge_cells("D5:G5")
    liste(e, "D10", ["Annuelle", "Semestrielle", "Trimestrielle", "Mensuelle"])
    liste(e, "D11", ["Amortissements constants", "Annuités constantes", "In fine"])
    res = [(16, "Échéances par an", "=IF(D10=\"Mensuelle\",12,IF(D10=\"Trimestrielle\",4,IF(D10=\"Semestrielle\",2,1)))", "0"),
           (17, "Nombre d'échéances (240 au plus)", "=MIN(240,ROUND(D9*D16,0))", "0"),
           (18, "Taux par période", "=D8/D16", '0.000%'),
           (19, "Échéance constante (mode « annuités constantes »)", "=IF(D18=0,D7/D17,ROUND(D7*D18/(1-(1+D18)^-D17),2))", FC),
           (20, "Total des intérêts", "=SUM(D31:D270)", FC),
           (21, "Fonds réellement reçus (montant − frais)", "=D7*(1-D13)", FC),
           (22, "Coût actuariel annuel AVANT impôt (frais compris)", "=(1+IRR(H30:H270,D18))^D16-1", '0.00%'),
           (23, "Coût actuariel annuel APRÈS impôt", "=(1+IRR(I30:I270,D18))^D16-1", '0.00%')]
    for r, l, f, fmt in res:
        e.merge_cells(start_row=r, start_column=1, end_row=r, end_column=3)
        g = r in (22, 23)
        libelle(e.cell(r, 1), l, g, res_fill if g else None)
        calcul(e.cell(r, 4), f, fmt, g, res_fill if g else None)
    e["D22"].comment = Comment("Taux qui égalise les fonds reçus nets de frais et les échéances (fonction TRI / IRR), ramené à l'année.", "Éco-Campus")
    # Écritures à droite
    section(e, "F15", "Écritures (SYSCOHADA révisé)")
    ecr = [("Déblocage", "D 521 Banques", "=D21"), ("", "D 631 Frais bancaires", "=D7*D13"), ("", "C 162 Emprunts", "=D7"),
           ("Chaque échéance", "D 162 Emprunts (capital)", "=E31"), ("", "D 671 Intérêts des emprunts", "=D31"), ("", "C 521 Banques", "=F31")]
    for i, (a, b, f) in enumerate(ecr):
        r = 16 + i
        libelle(e.cell(r, 6), a, True)
        libelle(e.cell(r, 7), b)
        e.merge_cells(start_row=r, start_column=7, end_row=r, end_column=8)
        calcul(e.cell(r, 9), f, FC)
    e["F22"] = "Montants de la 1re échéance ; à la clôture, le capital dû à moins d'un an se suit dans le 162."
    e["F22"].font = Font(name=F, size=9, italic=True, color="475569")
    # Tableau
    ligne_entetes(e, 29, ["N°", "Échéance", "Capital restant dû (début)", "Intérêts", "Amortissement du capital", "Échéance totale",
                          "Capital restant dû (fin)", "Flux avant impôt", "Flux après impôt"])
    calcul(e["A30"], 0, "0")
    calcul(e["B30"], "=D12", DATE)
    calcul(e["H30"], "=D21", FC)
    calcul(e["I30"], "=D21", FC)
    for k in range(1, 241):
        r = 30 + k
        calcul(e.cell(r, 1), f'=IF({k}<=$D$17,{k},"")', "0")
        calcul(e.cell(r, 2), f'=IF(A{r}="","",EDATE($D$12,{k}*12/$D$16))', DATE)
        calcul(e.cell(r, 3), f'=IF(A{r}="","",{"$D$7" if k == 1 else f"G{r - 1}"})', FC)
        calcul(e.cell(r, 4), f'=IF(A{r}="","",ROUND(C{r}*$D$18,2))', FC)
        calcul(e.cell(r, 5), f'=IF(A{r}="","",IF(A{r}=$D$17,C{r},IF($D$11="In fine",0,IF($D$11="Annuités constantes",$D$19-D{r},ROUND($D$7/$D$17,2)))))', FC)
        calcul(e.cell(r, 6), f'=IF(A{r}="","",D{r}+E{r})', FC)
        calcul(e.cell(r, 7), f'=IF(A{r}="","",C{r}-E{r})', FC)
        calcul(e.cell(r, 8), f'=IF(A{r}="",0,-F{r})', FC)
        bonus = f"+ROUND($D$7*$D$13*$D$14,2)" if k == 1 else ""
        calcul(e.cell(r, 9), f'=IF(A{r}="",0,-(E{r}+D{r}*(1-$D$14)){bonus})', FC)
    e.freeze_panes = "A30"
    mode_emploi(wb, "Tableau d'emprunt et coût réel", "FE4 · Finance d'entreprise", [
        "Saisissez le montant, le taux nominal annuel, la durée, la périodicité et le mode de remboursement (listes), la date de déblocage, "
        "les frais de dossier et le taux de l'IS.",
        "Le tableau donne, pour chaque échéance, le capital restant dû, les intérêts, le capital remboursé et l'échéance totale (240 échéances au plus).",
        "Modes : amortissements constants (capital identique, intérêts décroissants), annuités constantes (échéance identique), "
        "in fine (intérêts seuls, capital à la dernière échéance).",
        "En haut : le coût actuariel avant impôt (frais compris) et après impôt (intérêts et frais déductibles). C'est ce taux qui permet de comparer "
        "deux offres de financement, pas le taux affiché.",
        "L'exemple reprend AGRO-KASAÏ du module FE4 : 300 000 USD sur 4 ans à 12 %, amortissements constants, 2 % de frais : "
        "coût actuariel après impôt de 9,09 %.",
    ], ["Méthode du coût actuariel (TRI des flux de financement) du module FE4 ; économie d'impôt rattachée à l'échéance qui la génère, "
        "celle des frais à la première échéance.",
        "Les montants peuvent être en francs congolais ou en dollars : indiquez la devise ; pour un emprunt en devises, "
        "les écarts de change se comptabilisent à part (476/477)."])
    proteger(e)
    return wb, "eco-campus-FE4-tableau-emprunt.xlsx"


# ══════════════════ 8. DC2-DC5 — Devis, facture et avoir ══════════════════
def modele_facture():
    wb = classeur()
    f = wb.create_sheet("Document")
    r_ = wb.create_sheet("Relevé client")
    entete(f, "Devis, facture pro forma, facture ou avoir", "Choisissez le type de document : les calculs, les mentions et l'écriture s'adaptent.", 8)
    for col, w in zip("ABCDEFGH", (5, 40, 13, 13, 15, 11, 17, 4)):
        f.column_dimensions[col].width = w
    calcul(f["B5"], '=UPPER(C7)&" N° "&C8', None, True)
    f["B5"].font = Font(name=F, size=16, bold=True, color=MARINE)
    infos = [(7, "Type de document", "Facture", None), (8, "Numéro (suite continue, sans saut)", "NB-2026-0412", None),
             (9, "Date", dt.date(2026, 11, 12), DATE), (10, "Validité du devis ou date d'échéance", "Paiement à 30 jours ; escompte 2 % sous 8 jours", None),
             (11, "Pour un avoir : facture d'origine corrigée", None, None)]
    for r, l, v, fmt in infos:
        libelle(f.cell(r, 2), l)
        f.merge_cells(start_row=r, start_column=3, end_row=r, end_column=7)
        saisie(f.cell(r, 3), v, fmt)
    liste(f, "C7", ["Devis", "Facture pro forma", "Facture", "Facture d'avoir"])
    ligne_entetes(f, 13, ["", "Rubrique", "Vendeur", "", "Client", "", ""], 1)
    f.merge_cells("C13:D13")
    f.merge_cells("E13:G13")
    vend = [("Dénomination", "NSIMBA BUREAUTIQUE SARL", "LIBRAIRIE KALALA"), ("Adresse", "Av. du Commerce 12, Gombe, Kinshasa", "Av. Kasa-Vubu 45, Kalamu, Kinshasa"),
            ("RCCM", "CD/KNG/RCCM/24-B-01234", "CD/KNG/RCCM/22-A-05678"), ("Identification nationale", "01-H4900-N12345X", "01-G4600-N67890Y"),
            ("Numéro impôt (NIF)", "A2400123B", "A2200456C"), ("Téléphone, e-mail", "+243 81 000 00 00", "+243 99 000 00 00"),
            ("Banque et numéro de compte", "Banque XYZ · 00011-00000000001-00", None)]
    for i, (l, v, cl) in enumerate(vend):
        r = 14 + i
        libelle(f.cell(r, 2), l)
        f.merge_cells(start_row=r, start_column=3, end_row=r, end_column=4)
        saisie(f.cell(r, 3), v)
        f.merge_cells(start_row=r, start_column=5, end_row=r, end_column=7)
        saisie(f.cell(r, 5), cl)
        f.cell(r, 3).alignment = f.cell(r, 5).alignment = Alignment(wrap_text=True, vertical="center")
        f.row_dimensions[r].height = 28
    ligne_entetes(f, 22, ["N°", "Désignation", "Quantité", "Unité", "Prix unitaire HT", "Remise ligne", "Montant HT"])
    for i in range(15):
        r = 23 + i
        calcul(f.cell(r, 1), f'=IF(B{r}="","",{i + 1})')
        ex = ("Papier A4 80 g, carton de 5 rames", 50, "carton", 60000, None) if i == 0 else (None,) * 5
        saisie(f.cell(r, 2), ex[0])
        saisie(f.cell(r, 3), ex[1], '#,##0.##')
        saisie(f.cell(r, 4), ex[2])
        saisie(f.cell(r, 5), ex[3], FC)
        saisie(f.cell(r, 6), ex[4], '0%')
        calcul(f.cell(r, 7), f"=ROUND(N(C{r})*N(E{r})*(1-N(F{r})),0)", FC)
    tot = [(39, "Total brut (quantités × prix)", "=SUMPRODUCT(C23:C37,E23:E37)", None),
           (40, "− Remises de ligne", "=G39-SUM(G23:G37)", None),
           (41, "− Remise globale (%)", "=ROUND((G39-G40)*N(F41),0)", 0.05),
           (42, "Net commercial", "=G39-G40-G41", None),
           (43, "− Escompte pour paiement anticipé (%)", "=ROUND(G42*N(F43),0)", 0.02),
           (44, "Net financier = base hors taxe", "=G42-G43", None),
           (45, "TVA (%)", "=ROUND(G44*N(F45),0)", 0.16),
           (46, "TOTAL TTC", "=G44+G45", None),
           (47, "− Acompte déjà reçu", None, None),
           (48, "NET À PAYER", "=G46-N(G47)", None)]
    for r, l, form, taux in tot:
        g = r in (42, 44, 46, 48)
        fond = res_fill if r == 48 else (total_fill if g else None)
        f.merge_cells(start_row=r, start_column=2, end_row=r, end_column=5)
        libelle(f.cell(r, 2), l, g, fond)
        if taux is not None:
            saisie(f.cell(r, 6), taux, '0.0%')
        if form is None:
            saisie(f.cell(r, 7), None, FC)
        else:
            calcul(f.cell(r, 7), form, FC, g, fond)
    calcul(f["F48"], '=IF(C7="Facture d\'avoir","à déduire","")', None, True)
    f.merge_cells("B50:G52")
    calcul(f["B50"], '=IF(C7="Devis","Devis valable pendant la durée indiquée. Bon pour accord : date, nom et signature du client. Une fois signé, il vaut contrat.",'
                     'IF(C7="Facture pro forma","Facture pro forma : document d\'information (formalités d\'importation, demande de financement), sans valeur comptable ni fiscale.",'
                     'IF(C7="Facture","Facture des opérations soumises à la facture normalisée : à émettre par un dispositif électronique fiscal (DEF) reconnu par la DGI, avec code QR. Ce modèle sert de brouillon et de contrôle.",'
                     '"Facture d\'avoir corrigeant la facture "&C11&" : elle diminue la dette du client et la TVA collectée. Émise elle aussi par le DEF pour les opérations concernées.")))')
    f["B50"].alignment = Alignment(wrap_text=True, vertical="top")
    f["B50"].font = Font(name=F, size=9, italic=True, color="475569")
    # écriture
    section(f, "B54", "Écriture chez le vendeur (SYSCOHADA révisé)")
    ligne_entetes(f, 55, ["", "Compte", "", "", "", "Débit", "Crédit"])
    ecr_fact = [("411 Clients", "=G46", 0), ("673 Escomptes accordés", "=G43", 0), ("701 Ventes de marchandises (net commercial)", 0, "=G42"), ("4431 TVA facturée", 0, "=G45")]
    for i, (cpt, de, cr) in enumerate(ecr_fact):
        r = 56 + i
        f.merge_cells(start_row=r, start_column=2, end_row=r, end_column=5)
        # facture : sens normal ; avoir : sens inverse (escompte annulé avec la vente) ; devis et pro forma : aucune écriture
        de_f = f'=IF(C$7="Facture",{str(de).lstrip("=")},IF(C$7="Facture d\'avoir",{str(cr).lstrip("=")},0))'
        cr_f = f'=IF(C$7="Facture",{str(cr).lstrip("=")},IF(C$7="Facture d\'avoir",{str(de).lstrip("=")},0))'
        calcul(f.cell(r, 2), f'=IF(AND(C$7="Facture d\'avoir",LEFT("{cpt}",3)="701"),"7019 Rabais, remises et ristournes accordés","{cpt}")')
        calcul(f.cell(r, 6), de_f, FC)
        calcul(f.cell(r, 7), cr_f, FC)
    f.merge_cells("B60:E60")
    libelle(f["B60"], "Totaux", True, total_fill)
    calcul(f["F60"], "=SUM(F56:F59)", FC, True, total_fill)
    calcul(f["G60"], "=SUM(G56:G59)", FC, True, total_fill)
    calcul(f["B61"], '=IF(OR(C7="Devis",C7="Facture pro forma"),"Aucune écriture : un devis ou une facture pro forma n\'a pas d\'effet comptable.",IF(ROUND(F60-G60,0)=0,"Écriture équilibrée","Écriture déséquilibrée"))', None, True)
    # ── Relevé client
    entete(r_, "Relevé de compte client", "Factures, avoirs et paiements du client, avec le solde progressif à rapprocher de sa comptabilité.", 6)
    for col, w in zip("ABCDEF", (12, 52, 16, 16, 16, 4)):
        r_.column_dimensions[col].width = w
    libelle(r_["A5"], "Client", True)
    r_.merge_cells("B5:C5")
    calcul(r_["B5"], "=Document!E14", None, True)
    ligne_entetes(r_, 7, ["Date", "Document", "Débit (facture, note de débit)", "Crédit (avoir, paiement)", "Solde dû"])
    ex = [(dt.date(2026, 11, 12), "Facture NB-2026-0412", 3239880, None), (dt.date(2026, 11, 14), "Facture d'avoir AV-2026-0031 (rabais pour retard)", None, 116000),
          (dt.date(2026, 11, 19), "Virement reçu", None, 3123880)]
    for i in range(60):
        r = 8 + i
        e_ = ex[i] if i < len(ex) else (None,) * 4
        saisie(r_.cell(r, 1), e_[0], DATE)
        saisie(r_.cell(r, 2), e_[1])
        saisie(r_.cell(r, 3), e_[2], FC)
        saisie(r_.cell(r, 4), e_[3], FC)
        prec = "0" if i == 0 else f"N(E{r - 1})"
        calcul(r_.cell(r, 5), f'=IF(AND(B{r}="",C{r}="",D{r}=""),"",{prec}+N(C{r})-N(D{r}))', FC)
    libelle(r_["B68"], "Totaux et solde dû", True, total_fill)
    calcul(r_["C68"], "=SUM(C8:C67)", FC, True, total_fill)
    calcul(r_["D68"], "=SUM(D8:D67)", FC, True, total_fill)
    calcul(r_["E68"], "=C68-D68", FC, True, res_fill)
    r_.freeze_panes = "A8"
    mode_emploi(wb, "Devis, facture et avoir", "DC2, DC4 et DC5 · Documents commerciaux", [
        "Onglet « Document » : choisissez le type (devis, facture pro forma, facture, facture d'avoir), le numéro, la date et les conditions.",
        "Complétez le bloc vendeur (RCCM, identification nationale, numéro impôt, banque) et le bloc client.",
        "Saisissez les lignes : quantité, unité, prix unitaire HT et, si besoin, une remise propre à la ligne.",
        "En bas : remise globale, escompte pour paiement anticipé et taux de TVA (cellules jaunes). Le modèle calcule le net commercial, "
        "le net financier (base de la TVA), la TVA, le total TTC et le net à payer après acompte.",
        "L'écriture du vendeur s'affiche selon le type : facture (411, 673 / 701, 4431), avoir (sens inverse, 7019), rien pour un devis ou une pro forma.",
        "Onglet « Relevé client » : factures, avoirs et paiements, avec le solde dû.",
        "L'exemple reprend Nsimba Bureautique et la Librairie Kalala (modules DC4 et DC5) : 50 cartons à 60 000 FC, remise 5 %, escompte 2 %, "
        "TVA 16 % : net à payer 3 239 880 FC ; avoir de 116 000 FC, virement de 3 123 880 FC, solde nul.",
    ], ["Mentions de la facture : module DC4 ; facture normalisée obligatoire pour les opérations concernées depuis le 1er décembre 2025 "
        "(décret n° 23/010 du 3 mars 2023) : la facture officielle est émise par un DEF reconnu par la DGI. Ce classeur sert à préparer et contrôler.",
        "Identifiants de l'exemple fictifs. Réductions : remise, rabais et ristourne commerciales ; escompte financier (673 chez le vendeur)."])
    proteger(f)
    proteger(r_)
    return wb, "eco-campus-DC-devis-facture-avoir.xlsx"


# ══════════════════ 9. AE7 — Budget, écarts et tableau de bord ══════════════════
POSTES = [  # libellé, type, budget mensuel type, réalisé (janvier → novembre)
    ("Chiffre d'affaires", "Produit", [42e6, 40e6, 43e6, 44e6, 45e6, 44e6, 45e6, 44e6, 46e6, 45e6, 45e6, 55e6],
     [41.2e6, 40.8e6, 42.5e6, 45.1e6, 44.0e6, 43.2e6, 46.0e6, 43.5e6, 45.8e6, 44.6e6, 40.5e6]),
    ("Coût des matières", "Charge", None, [24.7e6, 24.5e6, 25.5e6, 27.1e6, 26.4e6, 25.9e6, 27.6e6, 26.1e6, 27.5e6, 26.8e6, 24.3e6]),
    ("Salaires et charges sociales", "Charge", [8e6] * 12, [8e6, 8e6, 8e6, 8.2e6, 8.2e6, 8.2e6, 8.2e6, 8.2e6, 8.2e6, 8.2e6, 8.4e6]),
    ("Loyer", "Charge", [2e6] * 12, [2e6] * 11),
    ("Énergie et carburant", "Charge", [2.5e6] * 12, [2.4e6, 2.6e6, 2.5e6, 2.7e6, 2.6e6, 2.5e6, 2.8e6, 2.6e6, 2.5e6, 2.9e6, 3.1e6]),
    ("Autres charges", "Charge", [1.5e6] * 12, [1.4e6, 1.5e6, 1.6e6, 1.5e6, 1.4e6, 1.7e6, 1.5e6, 1.6e6, 1.5e6, 1.6e6, 1.9e6]),
]


def modele_budget():
    wb = classeur()
    feuilles = {}
    for nom, titre in (("Budget", "Budget mensuel"), ("Réalisé", "Réalisé mensuel")):
        s = wb.create_sheet(nom)
        feuilles[nom] = s
        entete(s, titre, "Montants en francs congolais. Le budget fixe l'objectif ; le réalisé vient de la comptabilité du mois." if nom == "Budget"
               else "Reportez chaque mois les montants réels (comptabilité, caisse, stock).", 15)
        s.column_dimensions["A"].width, s.column_dimensions["B"].width = 34, 10
        for k in range(3, 16):
            s.column_dimensions[chr(64 + k)].width = 13
        ligne_entetes(s, 5, ["Poste", "Type"] + [m[:4] + "." if len(m) > 5 else m for m in MOIS] + ["Total"])
        for i, (l, t, b, re_) in enumerate(POSTES):
            r = 6 + i
            libelle(s.cell(r, 1), l)
            libelle(s.cell(r, 2), t)
            for m in range(12):
                cel = s.cell(r, 3 + m)
                if nom == "Budget":
                    if b is None:  # matières budgétées à 60 % du CA
                        saisie(cel, f"=ROUND({chr(67 + m)}6*0.6,0)", FC)
                    else:
                        saisie(cel, b[m], FC)
                else:
                    saisie(cel, re_[m] if m < len(re_) else None, FC)
            calcul(s.cell(r, 15), f"=SUM(C{r}:N{r})", FC, True)
        # lignes calculées
        r_m, r_r, r_t = 6 + len(POSTES), 7 + len(POSTES), 8 + len(POSTES)
        libelle(s.cell(r_m, 1), "Marge sur matières", True, total_fill)
        libelle(s.cell(r_r, 1), "Résultat d'exploitation simplifié", True, res_fill)
        libelle(s.cell(r_t, 1), "Taux de marge sur matières", True)
        for k in range(3, 16):
            L = chr(64 + k)
            calcul(s.cell(r_m, k), f'=IF(AND({L}6="",{L}7=""),"",N({L}6)-N({L}7))', FC, True, total_fill)
            calcul(s.cell(r_r, k), f'=IF({L}{r_m}="","",{L}{r_m}-SUM({L}8:{L}{5 + len(POSTES)}))', FC, True, res_fill)
            calcul(s.cell(r_t, k), f'=IF(N({L}6)=0,"",{L}{r_m}/{L}6)', '0.0%')
        s.freeze_panes = "C6"
    if True:
        feuilles["Budget"]["C6"].comment = Comment("Coût des matières budgété à 60 % du chiffre d'affaires (cellules de la ligne 7) : remplacez la formule par vos montants si besoin.", "Éco-Campus")
    # ── Écarts du mois
    e = wb.create_sheet("Écarts du mois")
    entete(e, "Écarts du mois et cumul", "Choisissez le mois : écarts en valeur et en %, favorables ou défavorables, voyant selon vos seuils.", 12)
    for col, w in zip("ABCDEFGHIJKL", (34, 15, 15, 15, 10, 13, 10, 15, 15, 15, 10, 10)):
        e.column_dimensions[col].width = w
    libelle(e["A5"], "Mois analysé (1 à 12)", True)
    saisie(e["B5"], 11, "0")
    dv = DataValidation(type="whole", operator="between", formula1="1", formula2="12")
    e.add_data_validation(dv)
    dv.add("B5")
    calcul(e["C5"], '=CHOOSE(B5,"' + '","'.join(MOIS) + '")', None, True)
    libelle(e["A6"], "Voyant orange à partir d'un écart défavorable de")
    saisie(e["B6"], 0.05, '0%')
    libelle(e["A7"], "Voyant rouge au-delà de")
    saisie(e["B7"], 0.10, '0%')
    e["D6"] = "Le voyant juge l'écart dans le bon sens : moins de ventes ou plus de charges est défavorable."
    e["D6"].font = Font(name=F, size=9, italic=True, color="475569")
    ligne_entetes(e, 9, ["Poste", "Budget du mois", "Réalisé du mois", "Écart", "Écart %", "Sens", "Voyant",
                         "Budget cumulé", "Réalisé cumulé", "Écart cumulé", "Écart %", "Voyant"])
    n = len(POSTES)
    rows = list(range(6, 6 + n)) + [6 + n, 7 + n]
    for i, src in enumerate(rows):
        r = 10 + i
        produit = src == 6 or src >= 6 + n  # CA, marge, résultat : plus c'est haut, mieux c'est
        calcul(e.cell(r, 1), f"=Budget!A{src}", None, src >= 6 + n)
        calcul(e.cell(r, 2), f"=N(INDEX(Budget!C{src}:N{src},$B$5))", FC)
        calcul(e.cell(r, 3), f"=N(INDEX(Réalisé!C{src}:N{src},$B$5))", FC)
        calcul(e.cell(r, 4), f"=C{r}-B{r}", FC)
        calcul(e.cell(r, 5), f'=IF(B{r}=0,"",D{r}/ABS(B{r}))', PCT)
        sens = f'IF({"D" if produit else "-D"}{r}>=0,"Favorable","Défavorable")'
        calcul(e.cell(r, 6), f'=IF(C{r}=0,"",{sens})')
        defav = f'{"-" if produit else ""}E{r}'
        calcul(e.cell(r, 7), f'=IF(OR(C{r}=0,E{r}=""),"",IF({defav}>$B$7,"Rouge",IF({defav}>=$B$6,"Orange","Vert")))')
        calcul(e.cell(r, 8), f"=SUMPRODUCT(--(COLUMN(Budget!C{src}:N{src})-2<=$B$5),Budget!C{src}:N{src})", FC)
        calcul(e.cell(r, 9), f"=SUMPRODUCT(--(COLUMN(Réalisé!C{src}:N{src})-2<=$B$5),Réalisé!C{src}:N{src})", FC)
        calcul(e.cell(r, 10), f"=I{r}-H{r}", FC)
        calcul(e.cell(r, 11), f'=IF(H{r}=0,"",J{r}/ABS(H{r}))', PCT)
        defc = f'{"-" if produit else ""}K{r}'
        calcul(e.cell(r, 12), f'=IF(OR(I{r}=0,K{r}=""),"",IF({defc}>$B$7,"Rouge",IF({defc}>=$B$6,"Orange","Vert")))')
    rt = 10 + len(rows)
    calcul(e.cell(rt, 1), "=Budget!A" + str(8 + n), None, True)
    calcul(e.cell(rt, 2), f'=IF(B10=0,"",B{10 + n}/B10)', '0.0%')
    calcul(e.cell(rt, 3), f'=IF(C10=0,"",C{10 + n}/C10)', '0.0%')
    calcul(e.cell(rt, 4), f'=IF(OR(B{rt}="",C{rt}=""),"",ROUND((C{rt}-B{rt})*100,1))', '0.0" pt";-0.0" pt";"0 pt"')
    voyants(e, f"G10:G{rt}")
    voyants(e, f"L10:L{rt}")
    # ── Tableau de bord
    t = wb.create_sheet("Tableau de bord")
    entete(t, "Tableau de bord du mois", "Cinq à sept indicateurs, chacun avec une cible, un seuil d'alerte et un responsable.", 9)
    for col, w in zip("ABCDEFGHI", (36, 10, 15, 15, 15, 10, 18, 34, 4)):
        t.column_dimensions[col].width = w
    ligne_entetes(t, 5, ["Indicateur", "Sens", "Cible", "Seuil d'alerte (rouge)", "Valeur du mois", "Voyant", "Responsable", "Action décidée"])
    ind = [("Chiffre d'affaires du mois (FC)", "≥", 45000000, 38000000, "='Écarts du mois'!C10", FC, "Junior", "Relancer les deux boutiques de Limete"),
           ("Taux de marge sur matières", "≥", 0.40, 0.35, "='Écarts du mois'!C" + str(rt), '0.0%', "Maman Lisanga", None),
           ("Pertes (invendus et ratés) en % de la production", "≤", 0.04, 0.05, 0.06, '0.0%', "Mado", "Ajuster la production du soir"),
           ("Livraisons à l'heure", "≥", 0.95, 0.90, 0.95, '0%', "Junior", None),
           ("Réclamations du mois", "≤", 15, 20, 22, "0", "Mado", "Analyser les réclamations par cause"),
           ("Trésorerie en fin de mois (FC)", "≥", 5000000, 3000000, 6200000, FC, "Grâce", None)]
    for i, (l, s, cib, seuil, v, fmt, resp, act) in enumerate(ind):
        r = 6 + i
        saisie(t.cell(r, 1), l)
        saisie(t.cell(r, 2), s)
        saisie(t.cell(r, 3), cib, fmt)
        saisie(t.cell(r, 4), seuil, fmt)
        if isinstance(v, str):
            calcul(t.cell(r, 5), v, fmt)
            t.cell(r, 5).comment = Comment("Repris de l'onglet « Écarts du mois » (mois choisi). Vous pouvez saisir une autre valeur après avoir ôté la protection.", "Éco-Campus")
        else:
            saisie(t.cell(r, 5), v, fmt)
        calcul(t.cell(r, 6), f'=IF(OR(E{r}="",C{r}=""),"",IF(B{r}="≥",IF(E{r}>=C{r},"Vert",IF(E{r}>=D{r},"Orange","Rouge")),IF(E{r}<=C{r},"Vert",IF(E{r}<=D{r},"Orange","Rouge"))))')
        t.cell(r, 6).alignment = Alignment(horizontal="center")
        saisie(t.cell(r, 7), resp)
        saisie(t.cell(r, 8), act)
    for i in range(6, 9):
        r = 6 + i
        for k in (1, 2, 7, 8):
            saisie(t.cell(r, k), None)
        for k in (3, 4, 5):
            saisie(t.cell(r, k), None, '#,##0.##')
        calcul(t.cell(r, 6), f'=IF(OR(E{r}="",C{r}=""),"",IF(B{r}="≥",IF(E{r}>=C{r},"Vert",IF(E{r}>=D{r},"Orange","Rouge")),IF(E{r}<=C{r},"Vert",IF(E{r}<=D{r},"Orange","Rouge"))))')
    liste(t, "B6:B14", ["≥", "≤"])
    voyants(t, "F6:F14")
    t["A16"] = "Sens « ≥ » : plus c'est haut, mieux c'est (vert si la cible est atteinte, orange jusqu'au seuil, rouge en dessous). Sens « ≤ » : l'inverse."
    t["A16"].font = Font(name=F, size=9, italic=True, color="475569")
    mode_emploi(wb, "Budget, écarts et tableau de bord", "AE7 · Administration des entreprises", [
        "Onglet « Budget » : saisissez par mois le chiffre d'affaires et les charges prévus (le coût des matières est proposé à 60 % du CA).",
        "Onglet « Réalisé » : reportez chaque mois les montants réels. Marge sur matières, résultat et taux de marge se calculent seuls.",
        "Onglet « Écarts du mois » : choisissez le mois (1 à 12). Pour chaque poste : écart en valeur et en %, favorable ou défavorable, "
        "et voyant selon vos seuils (orange à partir de 5 %, rouge au-delà de 10 % par défaut), pour le mois et en cumul depuis janvier.",
        "Onglet « Tableau de bord » : 5 à 7 indicateurs avec leur sens, leur cible, leur seuil d'alerte, leur responsable et l'action décidée.",
        "L'exemple reprend Lisanga Pain (module AE7) : en novembre, 40 500 000 FC de chiffre d'affaires pour un budget de 45 000 000 FC, "
        "soit − 10 % (voyant orange) ; le taux de marge reste à 40 % : le problème est le volume, pas la marge.",
    ], ["Méthode du contrôle budgétaire et du tableau de bord du module AE7 (écarts, voyants, indicateurs SMART).",
        "Montants de l'exemple fictifs, hors novembre (repris du module). Le « résultat » est simplifié : sans amortissements, frais financiers ni impôt."])
    for s in (feuilles["Budget"], feuilles["Réalisé"], e, t):
        proteger(s)
    return wb, "eco-campus-AE7-budget-ecarts-tableau-de-bord.xlsx"


MODELES2 = [modele_is, modele_emprunt, modele_facture, modele_budget]
