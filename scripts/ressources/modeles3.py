# -*- coding: utf-8 -*-
"""Modèles Excel, 3e série : contrôle des factures normalisées reçues (F13) et coût d'une importation (F10).
Lancé par generer_modeles.py."""
import datetime as dt

from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.styles import Alignment, Font, PatternFill

from generer_modeles import (DATE, F, FC, MARINE, calcul, classeur, entete, libelle, ligne_entetes, liste, mode_emploi,
                             proteger, res_fill, saisie, total_fill)

ROUGE = PatternFill("solid", fgColor="FECACA")
ORANGE = PatternFill("solid", fgColor="FED7AA")
VERT = PatternFill("solid", fgColor="BBF7D0")


def section(ws, cellule, texte):
    ws[cellule] = texte
    ws[cellule].font = Font(name=F, size=12, bold=True, color=MARINE)


def note(ws, cellule, texte):
    ws[cellule] = texte
    ws[cellule].font = Font(name=F, size=9, italic=True, color="475569")


# ══════════════════ 10. F13 — Contrôle des factures normalisées reçues ══════════════════
def modele_facture_normalisee():
    wb = classeur()
    c = wb.create_sheet("Contrôle des achats")
    entete(c, "Contrôle des factures d'achat avant déduction de la TVA",
           "Une ligne par facture reçue : identifiants du DEF, TVA recalculée par groupe de taxation, contrôles et verdict.", 19)
    largeurs = (11, 22, 13, 13, 15, 17, 13, 12, 12, 13, 13, 13, 10, 10, 10, 12, 15, 34, 14)
    for i, w in enumerate(largeurs):
        c.column_dimensions[chr(65 + i)].width = w
    libelle(c["A5"], "Notre NIF", True)
    c.merge_cells("A5:B5")
    saisie(c["C5"], "A2400123B")
    c.merge_cells("C5:D5")
    libelle(c["A6"], "Mois contrôlé", True)
    c.merge_cells("A6:B6")
    saisie(c["C6"], dt.date(2026, 11, 1), "mmmm yyyy")
    c.merge_cells("C6:D6")
    libelle(c["F5"], "Taux du groupe 16 %")
    saisie(c["G5"], 0.16, '0%')
    libelle(c["F6"], "Taux du groupe 5 %")
    saisie(c["G6"], 0.05, '0%')
    libelle(c["F7"], "Taux du groupe 1 %")
    saisie(c["G7"], 0.01, '0%')
    note(c, "I5", "Groupes de taxation 2026 (communiqué DGI n° 01/010/DGI/DG/DESCOM/FACNO-TVA/NB/2026) : vérifiez le groupe")
    note(c, "I6", "indiqué par le DEF du fournisseur pour chaque article. Exonéré et hors champ : pas de TVA.")
    ligne_entetes(c, 9, ["Date", "Fournisseur", "NIF fournisseur", "N° facture", "Identifiant du DEF", "Code d'authentification",
                         "Base groupe 16 %", "Base groupe 5 %", "Base groupe 1 %", "Exonéré, hors champ", "TVA facturée", "TVA recalculée",
                         "Écart", "Notre NIF exact ?", "Mentions complètes ?", "QR vérifié (DGI) ?", "Déductible par nature ?", "Verdict",
                         "TVA déductible retenue"])
    c.row_dimensions[9].height = 44
    ex = [
        (dt.date(2026, 11, 4), "Bureau Plus SARL", "A2100555K", "BP-2026-1187", "DEF-0042-KIN", "7XK2-99QF-31AB", 2000000, None, None, None, 320000, "Oui", "Oui", "Oui", "Oui (100 %)"),
        (dt.date(2026, 11, 9), "Kin Maintenance", "A1900871M", "KM-0456", "e-DEF-UF-2231", "Q8LM-20PA-77ZE", None, 2000000, None, None, 100000, "Oui", "Oui", "Oui", "Oui (100 %)"),
        (dt.date(2026, 11, 15), "Station Kintambo", "A1800333P", "C-1902", "DEF-0108-KIN", "M2NC-11TR-08QA", 1500000, None, None, None, 240000, "Oui", "Oui", "Oui", "Carburant (50 %)"),
        (dt.date(2026, 11, 18), "Quincaillerie Matonge", "A2000999T", "QM-77", None, None, 800000, None, None, None, 128000, "Oui", "Oui", "Non", "Oui (100 %)"),
        (dt.date(2026, 11, 26), "Imprimerie Lisapo", "A2200222R", "IL-2026-310", "DEF-0077-KIN", "Z1VB-45KD-62MS", 600000, None, None, 50000, 96000, "Oui", "Oui", "Pas encore", "Oui (100 %)"),
    ]
    N = 200
    for i in range(N):
        r = 10 + i
        e = ex[i] if i < len(ex) else (None,) * 15
        fmts = [DATE, None, "@", None, None, None, FC, FC, FC, FC, FC]
        for k in range(11):
            saisie(c.cell(r, 1 + k), e[k], fmts[k])
        calcul(c.cell(r, 12), f'=IF(B{r}="","",ROUND(N(G{r})*$G$5+N(H{r})*$G$6+N(I{r})*$G$7,0))', FC)
        calcul(c.cell(r, 13), f'=IF(B{r}="","",N(K{r})-L{r})', FC)
        for k in range(4):
            saisie(c.cell(r, 14 + k), e[11 + k])
            c.cell(r, 14 + k).alignment = Alignment(horizontal="center")
        verdict = (f'=IF(B{r}="","",IF(OR(E{r}="",F{r}=""),"Bloquée : facture hors DEF",IF(ABS(N(M{r}))>1,"Bloquée : TVA facturée ≠ TVA recalculée",'
                   f'IF(N{r}<>"Oui","Bloquée : NIF client à faire corriger",IF(O{r}<>"Oui","Bloquée : mentions incomplètes",'
                   f'IF(Q{r}="Non","Non déductible par nature",IF(P{r}<>"Oui","En attente : vérifier le QR code","Déductible")))))))')
        calcul(c.cell(r, 18), verdict)
        calcul(c.cell(r, 19), f'=IF(R{r}="Déductible",ROUND(N(K{r})*IF(Q{r}="Carburant (50 %)",0.5,1),0),0)', FC)
    fin = 9 + N
    liste(c, f"N10:N{fin}", ["Oui", "Non"])
    liste(c, f"O10:O{fin}", ["Oui", "Non"])
    liste(c, f"P10:P{fin}", ["Oui", "Non", "Pas encore"])
    liste(c, f"Q10:Q{fin}", ["Oui (100 %)", "Carburant (50 %)", "Non"])
    c.conditional_formatting.add(f"R10:R{fin}", CellIsRule(operator="equal", formula=['"Déductible"'], fill=VERT))
    c.conditional_formatting.add(f"R10:R{fin}", FormulaRule(formula=['LEFT(R10,8)="Bloquée "'], fill=ROUGE))
    c.conditional_formatting.add(f"R10:R{fin}", FormulaRule(formula=['OR(LEFT(R10,10)="En attente",LEFT(R10,3)="Non")'], fill=ORANGE))
    c.conditional_formatting.add(f"M10:M{fin}", FormulaRule(formula=['AND(ISNUMBER(M10),ABS(M10)>1)'], font=Font(color="DC2626", bold=True)))
    t = fin + 2
    synth = [(t, "TVA facturée par les fournisseurs", f"=SUM(K10:K{fin})"),
             (t + 1, "TVA déductible retenue (à reporter dans la déclaration du mois)", f"=SUM(S10:S{fin})"),
             (t + 2, "TVA bloquée (facture hors DEF, écart, NIF ou mentions)", f'=SUMIFS(K10:K{fin},R10:R{fin},"Bloquée*")'),
             (t + 3, "TVA en attente de vérification du QR code", f'=SUMIFS(K10:K{fin},R10:R{fin},"En attente*")'),
             (t + 4, "TVA non déductible (nature de la dépense, part du carburant)", f"=C{t}-C{t + 1}-C{t + 2}-C{t + 3}"),
             (t + 5, "Nombre de factures à faire corriger par les fournisseurs", f'=COUNTIF(R10:R{fin},"Bloquée*")')]
    for r, l, f in synth:
        c.merge_cells(start_row=r, start_column=1, end_row=r, end_column=2)
        g = r == t + 1
        libelle(c.cell(r, 1), l, g, res_fill if g else total_fill)
        calcul(c.cell(r, 3), f, "0" if r == t + 5 else FC, True, res_fill if g else total_fill)
        c.merge_cells(start_row=r, start_column=3, end_row=r, end_column=4)
    c.freeze_panes = "C10"
    # ── Check-list pour la facture émise
    k = wb.create_sheet("Check-list émission")
    entete(k, "Check-list : émettre une facture normalisée conforme", "À parcourir avant d'envoyer une facture au client (ou pour un audit de votre dispositif).", 4)
    k.column_dimensions["A"].width, k.column_dimensions["B"].width, k.column_dimensions["C"].width, k.column_dimensions["D"].width = 5, 80, 14, 36
    ligne_entetes(k, 5, ["N°", "Point de contrôle", "Conforme ?", "Commentaire"])
    points = [
        "Le DEF (ou le logiciel et sa version) figure sur la liste officielle des DEF agréés et SFE homologués de la DGI, ou la facture est émise sur l'e-DEF.",
        "Le NIF de l'entreprise est valide et actif sur la plateforme e-DEF.",
        "Vendeur : nom ou raison sociale, adresse complète, numéro impôt (NIF) et RCCM.",
        "Client : identité et numéro impôt (NIF) lorsque la transaction l'exige (client assujetti).",
        "Date d'émission et numéro de série unique, dans une suite continue.",
        "Numéro d'identification du DEF, code d'authentification de la transaction et code QR imprimés sur la facture.",
        "Chaque article est rattaché au bon groupe de taxation (16 %, 5 %, 1 %, exonéré ou hors champ) dans le DEF.",
        "Base, taux, montant de TVA par groupe et total TTC exacts ; remises et escompte bien placés avant la TVA.",
        "Désignations, quantités et prix unitaires conformes au bon de commande et au bon de livraison.",
        "Une erreur est corrigée par une facture d'avoir émise par le DEF, jamais par une facture détruite ou modifiée.",
        "Le code QR de la facture se vérifie sur le service officiel de la DGI, avec un résultat concordant.",
    ]
    for i, p in enumerate(points):
        r = 6 + i
        calcul(k.cell(r, 1), i + 1, "0")
        libelle(k.cell(r, 2), p)
        k.row_dimensions[r].height = 30
        saisie(k.cell(r, 3), "Oui" if i < 9 else None)
        k.cell(r, 3).alignment = Alignment(horizontal="center")
        saisie(k.cell(r, 4), None)
    fin_k = 5 + len(points)
    liste(k, f"C6:C{fin_k}", ["Oui", "Non", "Sans objet"])
    k.conditional_formatting.add(f"C6:C{fin_k}", CellIsRule(operator="equal", formula=['"Oui"'], fill=VERT))
    k.conditional_formatting.add(f"C6:C{fin_k}", CellIsRule(operator="equal", formula=['"Non"'], fill=ROUGE))
    libelle(k.cell(fin_k + 2, 2), "Points conformes", True, total_fill)
    calcul(k.cell(fin_k + 2, 3), f'=COUNTIF(C6:C{fin_k},"Oui")&" / "&(COUNTA(B6:B{fin_k})-COUNTIF(C6:C{fin_k},"Sans objet"))', None, True, total_fill)
    calcul(k.cell(fin_k + 3, 2), f'=IF(COUNTIF(C6:C{fin_k},"Non")>0,"À corriger avant l\'envoi : "&COUNTIF(C6:C{fin_k},"Non")&" point(s) non conforme(s)",IF(COUNTBLANK(C6:C{fin_k})>0,"Check-list incomplète","Facture conforme"))', None, True)
    mode_emploi(wb, "Facture normalisée : contrôle et check-list", "F13 · Code des impôts", [
        "Onglet « Contrôle des achats » : saisissez votre NIF et le mois, puis une ligne par facture d'achat reçue : fournisseur, NIF, numéro, "
        "identifiant du DEF, code d'authentification, bases par groupe de taxation et TVA facturée.",
        "Le modèle recalcule la TVA par groupe (16 %, 5 %, 1 %, exonéré ou hors champ) et signale l'écart avec la TVA facturée.",
        "Répondez aux quatre contrôles (listes) : notre NIF exact, mentions complètes, QR code vérifié sur le service de la DGI, dépense déductible par nature.",
        "Le verdict s'affiche : déductible, en attente, non déductible ou bloquée (avec le motif). Seule la TVA « Déductible » est retenue ; "
        "le carburant est retenu à 50 %.",
        "En bas : la TVA à reporter dans la déclaration du mois (modèle F12, onglet Achats), la TVA bloquée ou en attente et le nombre de factures à faire corriger.",
        "Onglet « Check-list émission » : les points à vérifier avant d'envoyer vos propres factures normalisées.",
        "L'exemple de novembre comporte cinq factures : deux déductibles, une de carburant à 50 %, une émise hors DEF (bloquée) et une en attente de vérification du QR code.",
    ], ["Décret n° 23/010 du 3 mars 2023 portant réglementation de la facture normalisée (art. 25 et 26 : TVA déductible) ; obligation effective "
        "depuis le 1er décembre 2025. Code des impôts : art. 42-3, 59 ter et 59 quater.",
        "Groupes de taxation mis à jour en 2026 (communiqué DGI n° 01/010/DGI/DG/DESCOM/FACNO-TVA/NB/2026). Vérification d'une facture : service SYGDEF de la DGI.",
        "Une facture normalisée ne rend pas déductible une TVA qui ne l'est pas par nature (réceptions, véhicules de tourisme, paiement en espèces "
        "d'au moins 1 000 000 FC : voir F6 et F12). Fournisseurs, NIF et codes de l'exemple fictifs."])
    proteger(c)
    proteger(k)
    return wb, "eco-campus-F13-controle-factures-normalisees.xlsx"


# ══════════════════ 11. F10 — Coût de revient d'une importation ══════════════════
def modele_import():
    wb = classeur()
    s = wb.create_sheet("Coût d'une importation")
    entete(s, "Coût de revient d'une importation", "De la valeur facturée au coût d'acquisition : valeur CIF, droits d'entrée, TVA à l'importation, frais.", 5)
    for col, w in zip("ABCDE", (4, 62, 18, 18, 44)):
        s.column_dimensions[col].width = w
    section(s, "B5", "Données de l'opération")
    d = [(6, "Importateur", "SARL BOMOKO (exemple du module F10)", None),
         (7, "Marchandise et code SH (confirmé par le déclarant ou la DGDA)", "Matériel de bureau · code SH à confirmer", None),
         (8, "Devise de la facture du fournisseur", "FC", None),
         (9, "Taux de change retenu par la douane (FC pour 1 unité de devise ; 1 si facture en FC)", 1, '#,##0.####'),
         (10, "Valeur facturée par le fournisseur (en devise)", 40000000, FC),
         (11, "Fret jusqu'à la frontière (en devise)", 4000000, FC),
         (12, "Assurance transport (en devise)", 1000000, FC),
         (13, "Droits d'entrée (taux selon le code SH)", 0.10, '0.0%'),
         (14, "Droits de consommation (accises), le cas échéant", 0, '0.0%'),
         (15, "Taux de TVA à l'importation", 0.16, '0%'),
         (16, "Quantité importée (pour le coût unitaire)", 100, '#,##0'),
         (17, "Entreprise assujettie à la TVA (TVA récupérable) ?", "Oui", None)]
    for r, l, v, fmt in d:
        libelle(s.cell(r, 2), l)
        saisie(s.cell(r, 3), v, fmt)
    liste(s, "C17", ["Oui", "Non"])
    s["C13"].comment = None
    note(s, "D13", "Taux fictif de l'exemple : le taux réel dépend du code SH.")
    section(s, "B19", "Frais accessoires hors taxe (en FC)")
    frais = [(20, "Transit et dédouanement (commissionnaire agréé)", 1000000), (21, "Manutention et magasinage", 500000),
             (22, "Contrôle OCC/BIVAC, frais GUICE et redevances", None), (23, "Transport local jusqu'à l'entrepôt", None),
             (24, "Autres frais (stockage, surestaries…)", None)]
    for r, l, v in frais:
        libelle(s.cell(r, 2), l)
        saisie(s.cell(r, 3), v, FC)
    ligne_entetes(s, 26, ["", "Calcul (en FC)", "Montant", "Payé à"])
    calc = [(27, "Valeur facturée", "=ROUND(C10*C9,0)", "Fournisseur étranger"),
            (28, "+ Fret", "=ROUND(C11*C9,0)", "Transporteur"),
            (29, "+ Assurance", "=ROUND(C12*C9,0)", "Assureur"),
            (30, "Valeur CIF (coût + assurance + fret)", "=SUM(C27:C29)", None),
            (31, "Droits d'entrée : taux × valeur CIF", "=ROUND(C30*C13,0)", "Douane (DGDA)"),
            (32, "Droits de consommation : taux × (CIF + droits d'entrée)", "=ROUND((C30+C31)*C14,0)", "Douane (DGDA)"),
            (33, "Base de la TVA = CIF + droits d'entrée + droits de consommation", "=C30+C31+C32", None),
            (34, "TVA à l'importation", "=ROUND(C33*C15,0)", "Douane, avant l'enlèvement"),
            (35, "TOTAL PAYÉ À LA DOUANE (droits et TVA)", "=C31+C32+C34", None),
            (36, "Frais accessoires hors taxe", "=SUM(C20:C24)", "Prestataires"),
            (37, "COÛT D'ACQUISITION HORS TVA RÉCUPÉRABLE", '=C30+C31+C32+C36+IF(C17="Oui",0,C34)', None),
            (38, "Coût unitaire", "=IF(N(C16)=0,\"\",ROUND(C37/C16,0))", None),
            (39, "Décaissement total de l'opération (TVA comprise)", "=C30+C35+C36", None),
            (40, "TVA récupérable sur la déclaration mensuelle", '=IF(C17="Oui",C34,0)', "Déclaration du mois (F12)")]
    for r, l, f, qui in calc:
        g = r in (30, 33, 35, 37, 39)
        fond = res_fill if r in (35, 37) else (total_fill if g else None)
        libelle(s.cell(r, 2), l, g, fond)
        calcul(s.cell(r, 3), f, FC, g, fond)
        if qui:
            libelle(s.cell(r, 4), qui)
    section(s, "B42", "Écritures (SYSCOHADA révisé, marchandises)")
    ligne_entetes(s, 43, ["", "Compte et intitulé", "Débit", "Crédit"])
    ecr = [("601 Achats de marchandises (CIF, droits, frais)", "=C37", 0),
           ("4452 TVA récupérable sur achats (importation)", "=C40", 0),
           ("401 Fournisseurs (valeur facturée, fret, assurance, frais)", 0, "=C30+C36"),
           ("521 Banques (droits et TVA payés à la douane)", 0, "=C35")]
    for i, (l, de, cr) in enumerate(ecr):
        r = 44 + i
        libelle(s.cell(r, 2), l)
        calcul(s.cell(r, 3), de, FC)
        calcul(s.cell(r, 4), cr, FC)
    libelle(s["B48"], "Totaux", True, total_fill)
    calcul(s["C48"], "=SUM(C44:C47)", FC, True, total_fill)
    calcul(s["D48"], "=SUM(D44:D47)", FC, True, total_fill)
    calcul(s["B49"], '=IF(ROUND(C48-D48,0)=0,"Écriture équilibrée","Écriture déséquilibrée")', None, True)
    note(s, "B50", "Pour un équipement, remplacez 601 par le compte d'immobilisation (24…). Écarts de change sur la dette en devise : 476/477 à la clôture.")
    # ── Exportation : remboursement du crédit de TVA
    x = wb.create_sheet("Export et crédit de TVA")
    entete(x, "Exportateur : crédit de TVA remboursable du mois", "Exportations à 0 % : la TVA des achats crée un crédit, remboursable dans la limite de 16 % des exportations.", 4)
    for col, w in zip("ABCD", (4, 62, 18, 40)):
        x.column_dimensions[col].width = w
    dx = [(5, "Exportateur", "SA KIVU EXPORT (exemple du module F10)", None), (6, "Exportations du mois (FC)", 100000000, FC),
          (7, "Ventes locales taxables du mois, hors taxe (FC)", None, FC), (8, "TVA déductible des achats du mois (FC)", 9000000, FC),
          (9, "Taux de TVA", 0.16, '0%'),
          (10, "Preuve d'exportation (documents douaniers) disponible ?", "Oui", None),
          (11, "Preuve du rapatriement des fonds disponible ?", "Oui", None)]
    for r, l, v, fmt in dx:
        libelle(x.cell(r, 2), l)
        saisie(x.cell(r, 3), v, fmt)
    liste(x, "C10:C11", ["Oui", "Non"])
    ligne_entetes(x, 13, ["", "Calcul", "Montant (FC)"])
    cx = [(14, "TVA collectée sur exportations (0 %)", "=0"),
          (15, "TVA collectée sur ventes locales", "=ROUND(N(C7)*C9,0)"),
          (16, "Crédit de TVA du mois (déductible − collectée)", "=MAX(N(C8)-C14-C15,0)"),
          (17, "Plafond de remboursement : taux × exportations", "=ROUND(C6*C9,0)"),
          (18, "REMBOURSEMENT DEMANDABLE", '=IF(AND(C10="Oui",C11="Oui"),MIN(C16,C17),0)'),
          (19, "Crédit restant à reporter", "=C16-C18")]
    for r, l, f in cx:
        g = r == 18
        libelle(x.cell(r, 2), l, g, res_fill if g else None)
        calcul(x.cell(r, 3), f, FC, g, res_fill if g else None)
    calcul(x["B21"], '=IF(AND(C10="Oui",C11="Oui"),"Dossier complet : la demande peut être déposée.","Remboursement impossible sans la preuve d\'exportation ET celle du rapatriement des fonds (art. 39, L.F. n° 20/020).")', None, True)
    # ── Check-list du dossier
    k = wb.create_sheet("Check-list du dossier")
    entete(k, "Check-list d'un dossier d'importation", "Les étapes du module F10, à cocher au fil du dossier.", 4)
    for col, w in zip("ABCD", (5, 78, 14, 34)):
        k.column_dimensions[col].width = w
    ligne_entetes(k, 5, ["N°", "Étape", "Fait ?", "Référence, date, remarque"])
    etapes = ["Classement tarifaire (code SH) confirmé par un déclarant en douane ou la DGDA.",
              "Procédure du produit relevée sur le Portail d'Informations Commerciales : permis, certificats, coûts, délais.",
              "Numéro Import-Export valide et compte GUICE/SEGUCE actif.",
              "Déclaration de change ouverte auprès de la banque agréée (licence ou formulaire d'importation).",
              "Exigences de contrôle OCC/BIVAC et assurance transport confirmées ; FERI créée dans le GUICE si le transport l'exige.",
              "Documents de transport reçus (connaissement, lettre de transport aérien ou lettre de voiture) et facture définitive.",
              "Avis d'arrivée reçu ; déclarant agréé mandaté.",
              "Déclaration en douane électronique (DAU/SYDONIA) déposée ; quantité, valeur et origine concordantes.",
              "Droits et TVA à l'importation payés avant l'enlèvement ; quittance conservée (DMC).",
              "Mainlevée obtenue et marchandise enlevée.",
              "Preuve d'importation transmise à la banque pour apurer la déclaration de change.",
              "Facture, DMC et frais comptabilisés ; TVA d'importation reportée dans la déclaration mensuelle."]
    for i, t in enumerate(etapes):
        r = 6 + i
        calcul(k.cell(r, 1), i + 1, "0")
        libelle(k.cell(r, 2), t)
        k.row_dimensions[r].height = 28
        saisie(k.cell(r, 3), "Oui" if i < 4 else None)
        k.cell(r, 3).alignment = Alignment(horizontal="center")
        saisie(k.cell(r, 4), None)
    fin_k = 5 + len(etapes)
    liste(k, f"C6:C{fin_k}", ["Oui", "Non", "Sans objet"])
    k.conditional_formatting.add(f"C6:C{fin_k}", CellIsRule(operator="equal", formula=['"Oui"'], fill=VERT))
    k.conditional_formatting.add(f"C6:C{fin_k}", CellIsRule(operator="equal", formula=['"Non"'], fill=ROUGE))
    libelle(k.cell(fin_k + 2, 2), "Avancement du dossier", True, total_fill)
    calcul(k.cell(fin_k + 2, 3), f'=IF(COUNTA(B6:B{fin_k})-COUNTIF(C6:C{fin_k},"Sans objet")=0,"",COUNTIF(C6:C{fin_k},"Oui")/(COUNTA(B6:B{fin_k})-COUNTIF(C6:C{fin_k},"Sans objet")))', '0%', True, total_fill)
    mode_emploi(wb, "Importation : coût de revient, TVA et dossier", "F10 · Code des impôts", [
        "Onglet « Coût d'une importation » : saisissez la devise et le taux de change retenu par la douane (1 si la facture est en francs), "
        "la valeur facturée, le fret et l'assurance jusqu'à la frontière, les taux de droits (selon le code SH) et les frais accessoires.",
        "Le modèle calcule la valeur CIF, les droits d'entrée, la base et le montant de la TVA à l'importation, le total à payer à la douane, "
        "le coût d'acquisition hors TVA récupérable, le coût unitaire et l'écriture.",
        "Si l'entreprise n'est pas assujettie à la TVA, la TVA d'importation entre dans le coût d'acquisition.",
        "Onglet « Export et crédit de TVA » : le crédit du mois et le montant remboursable (au plus 16 % des exportations, avec les preuves d'exportation "
        "et de rapatriement des fonds).",
        "Onglet « Check-list du dossier » : les étapes, du code SH à l'apurement de la déclaration de change.",
        "Exemples du module F10 : SARL BOMOKO paie 12 420 000 FC à la douane (TVA 7 920 000 FC récupérable) pour un coût d'acquisition de 51 000 000 FC HT ; "
        "SA KIVU EXPORT peut se faire rembourser 9 000 000 FC (plafond 16 000 000 FC).",
    ], ["Code des impôts (O.-L. n° 10/001) : art. 12 et 27 à 34 (base CIF majorée des droits), art. 35 (16 % ; 0 % à l'exportation), "
        "art. 39 modifié par la L.F. n° 20/020 (remboursement), art. 61 (TVA avant l'enlèvement).",
        "Le taux de droits de l'exemple (10 %) est fictif : le taux réel dépend du code SH et du tarif des douanes en vigueur.",
        "Procédure : guide pratique import-export RDC, GUICE/SEGUCE, Portail d'Informations Commerciales ; réglementation du change de la BCC à vérifier pour chaque dossier."])
    for ws in (s, x, k):
        proteger(ws)
    return wb, "eco-campus-F10-cout-importation.xlsx"


MODELES3 = [modele_facture_normalisee, modele_import]
