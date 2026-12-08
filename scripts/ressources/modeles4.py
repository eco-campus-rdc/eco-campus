# -*- coding: utf-8 -*-
"""Modèles Excel, 4e série : réception d'une livraison (DC3) et rapprochement à trois voies avant paiement (DC6).
Exemples repris des modules : Nsimba Bureautique livre la Librairie Kalala (50 cartons de papier, 2 mouillés ;
facture NB-2026-0412 : 3 000 000 FC bruts, remise 5 %, escompte 2 %, TVA 16 %, avoir de 100 000 FC).
Lancé par generer_modeles.py."""
import datetime as dt

from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.styles import Alignment, Font, PatternFill

from generer_modeles import (DATE, F, FC, MARINE, calcul, classeur, entete, gras_f, libelle, ligne_entetes, liste, mode_emploi,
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


def largeurs(ws, valeurs):
    for i, w in enumerate(valeurs):
        ws.column_dimensions[chr(65 + i)].width = w


def checklist(wb, nom, titre, sous_titre, points, remplis):
    k = wb.create_sheet(nom)
    entete(k, titre, sous_titre, 4)
    largeurs(k, (5, 84, 14, 36))
    ligne_entetes(k, 5, ["N°", "Point de contrôle", "Fait ?", "Commentaire"])
    for i, p in enumerate(points):
        r = 6 + i
        calcul(k.cell(r, 1), i + 1, "0")
        libelle(k.cell(r, 2), p)
        k.row_dimensions[r].height = 30
        saisie(k.cell(r, 3), "Oui" if i < remplis else None)
        k.cell(r, 3).alignment = Alignment(horizontal="center")
        saisie(k.cell(r, 4), None)
    fin = 5 + len(points)
    liste(k, f"C6:C{fin}", ["Oui", "Non", "Sans objet"])
    k.conditional_formatting.add(f"C6:C{fin}", CellIsRule(operator="equal", formula=['"Oui"'], fill=VERT))
    k.conditional_formatting.add(f"C6:C{fin}", CellIsRule(operator="equal", formula=['"Non"'], fill=ROUGE))
    libelle(k.cell(fin + 2, 2), "Points faits", True, total_fill)
    calcul(k.cell(fin + 2, 3), f'=COUNTIF(C6:C{fin},"Oui")&" / "&(COUNTA(B6:B{fin})-COUNTIF(C6:C{fin},"Sans objet"))', None, True, total_fill)
    calcul(k.cell(fin + 3, 2), f'=IF(COUNTIF(C6:C{fin},"Non")>0,"À reprendre : "&COUNTIF(C6:C{fin},"Non")&" point(s) non fait(s)",'
                               f'IF(COUNTBLANK(C6:C{fin})>0,"Check-list incomplète","Contrôle complet"))', None, True)
    return k


# ══════════════════ 12. DC3 — Réception d'une livraison : bon de livraison, réserves, bon de réception ══════════════════
def modele_reception():
    wb = classeur()
    c = wb.create_sheet("Réception")
    entete(c, "Réception d'une livraison : réserves et bon de réception",
           "Comparez le bon de commande, le bon de livraison et ce que vous avez compté : le modèle rédige les réserves et valorise l'entrée en stock.", 15)
    largeurs(c, (11, 30, 9, 11, 11, 11, 12, 16, 13, 12, 12, 12, 15, 34, 30))
    infos = [("A5", "Fournisseur", "C5", "Nsimba Bureautique", None), ("A6", "Bon de commande n°", "C6", "BC-2026-118", None),
             ("A7", "Bon de livraison n°", "C7", "BL-NB-0907", None), ("A8", "Date de livraison", "C8", dt.date(2026, 11, 10), DATE),
             ("F5", "Transporteur", "H5", "Transports Djo", None), ("F6", "Lettre de voiture n°", "H6", "LV-5531", None),
             ("F7", "Réceptionné par", "H7", "Tshala M.", None), ("F8", "Bon de réception n°", "H8", "BR-2026-061", None)]
    for cl, l, cs, v, fmt in infos:
        libelle(c[cl], l, True)
        saisie(c[cs], v, fmt)
    c.merge_cells("A5:B5"), c.merge_cells("A6:B6"), c.merge_cells("A7:B7"), c.merge_cells("A8:B8")
    c.merge_cells("F5:G5"), c.merge_cells("F6:G6"), c.merge_cells("F7:G7"), c.merge_cells("F8:G8")
    note(c, "J5", "Ne signez le bon de livraison qu'après avoir compté et inspecté. Recopiez sur le BL les réserves de la colonne N,")
    note(c, "J6", "datez et signez. Si un transporteur indépendant a livré, adressez-lui aussi ces réserves (lettre de voiture).")
    ligne_entetes(c, 10, ["Référence", "Désignation", "Unité", "Qté commandée (BC)", "Qté sur le bon de livraison", "Qté comptée",
                          "dont abîmée ou non conforme", "Nature du problème", "Prix unitaire HT convenu", "Qté conforme entrée en stock",
                          "Manquant par rapport au BL", "Reliquat à livrer", "Valeur HT entrée en stock", "Réserve à écrire sur le BL", "Statut"])
    c.row_dimensions[10].height = 44
    ex = [
        ("PAP-A4", "Papier A4 80 g, carton de 5 ramettes", "carton", 50, 50, 50, 2, "mouillé", 57000),
        ("CLA-L8", "Classeur à levier, dos de 8 cm", "pièce", 100, 60, 60, 0, None, 4500),
        ("STY-B50", "Stylos bille bleus, boîte de 50", "boîte", 20, 20, 19, 0, None, 12000),
        ("AGR-24", "Agrafes 24/6, boîte de 1 000", "boîte", 30, 30, 30, 0, None, 1500),
    ]
    N = 50
    for i in range(N):
        r = 11 + i
        e = ex[i] if i < len(ex) else (None,) * 9
        fmts = [None, None, None, "0", "0", "0", "0", None, FC]
        for k in range(9):
            saisie(c.cell(r, 1 + k), e[k], fmts[k])
        calcul(c.cell(r, 10), f'=IF(B{r}="","",MAX(0,N(F{r})-N(G{r})))', "0")
        calcul(c.cell(r, 11), f'=IF(B{r}="","",MAX(0,N(E{r})-N(F{r})))', "0")
        calcul(c.cell(r, 12), f'=IF(B{r}="","",MAX(0,N(D{r})-N(E{r})))', "0")
        calcul(c.cell(r, 13), f'=IF(B{r}="","",J{r}*N(I{r}))', FC)
        reserve = (f'=IF(B{r}="","",IF(K{r}>0,K{r}&" "&C{r}&"(s) manquant(s) ; ","")'
                   f'&IF(N(G{r})>0,G{r}&" "&C{r}&"(s) "&IF(H{r}="","abîmé(s) ou non conforme(s)",H{r}&"(s)")&" ; ","")'
                   f'&IF(N(F{r})>N(E{r}),N(F{r})-N(E{r})&" "&C{r}&"(s) en excédent, non commandé(s) ; ",""))')
        calcul(c.cell(r, 14), reserve)
        c.cell(r, 14).alignment = Alignment(wrap_text=True, vertical="center")
        statut = (f'=IF(B{r}="","",IF(N(F{r})>N(E{r}),"Excédent : refuser ou faire régulariser",IF(OR(K{r}>0,N(G{r})>0),"Réserves à écrire sur le BL",'
                  f'IF(L{r}>0,"Livraison partielle : reliquat attendu",IF(N(E{r})>N(D{r}),"Livré plus que commandé : vérifier","Conforme")))))')
        calcul(c.cell(r, 15), statut)
    fin = 10 + N
    c.conditional_formatting.add(f"O11:O{fin}", CellIsRule(operator="equal", formula=['"Conforme"'], fill=VERT))
    c.conditional_formatting.add(f"O11:O{fin}", FormulaRule(formula=['OR(LEFT(O11,8)="Réserves",LEFT(O11,8)="Excédent",LEFT(O11,5)="Livré")'], fill=ROUGE))
    c.conditional_formatting.add(f"O11:O{fin}", FormulaRule(formula=['LEFT(O11,9)="Livraison"'], fill=ORANGE))
    t = fin + 2
    section(c, f"A{t}", "Synthèse de la réception")
    synth = [(t + 1, "Lignes conformes", f'=COUNTIF(O11:O{fin},"Conforme")', "0"),
             (t + 2, "Lignes avec réserves (manquants, articles abîmés ou excédents)", f'=COUNTIF(O11:O{fin},"Réserves*")+COUNTIF(O11:O{fin},"Excédent*")', "0"),
             (t + 3, "Lignes en livraison partielle (reliquat attendu)", f'=COUNTIF(O11:O{fin},"Livraison partielle*")', "0"),
             (t + 4, "Articles à faire remplacer (manquants et abîmés)", f"=SUM(K11:K{fin})+SUM(G11:G{fin})", "0"),
             (t + 5, "Valeur HT des marchandises conformes entrées en stock", f"=SUM(M11:M{fin})", FC)]
    for r, l, f, fmt in synth:
        c.merge_cells(start_row=r, start_column=1, end_row=r, end_column=4)
        g = r == t + 5
        libelle(c.cell(r, 1), l, g, res_fill if g else total_fill)
        calcul(c.cell(r, 5), f, fmt, True, res_fill if g else total_fill)
        c.merge_cells(start_row=r, start_column=5, end_row=r, end_column=6)
    note(c, f"A{t + 6}", "Suite de l'exemple : Nsimba Bureautique a remplacé les 2 cartons mouillés quelques jours plus tard (bon de réception complémentaire "
                         "BR-2026-062). Les 50 cartons sont donc reçus conformes, et la facture NB-2026-0412 porte bien sur 50 cartons (modèle DC6).")
    k = t + 7
    section(c, f"A{k}", "À la clôture de l'exercice : facture pas encore reçue ?")
    libelle(c.cell(k + 1, 1), "Facture du fournisseur reçue à la date de clôture ?", True)
    c.merge_cells(start_row=k + 1, start_column=1, end_row=k + 1, end_column=4)
    saisie(c.cell(k + 1, 5), "Oui")
    c.merge_cells(start_row=k + 1, start_column=5, end_row=k + 1, end_column=6)
    liste(c, f"E{k + 1}", ["Oui", "Non"])
    calcul(c.cell(k + 2, 1), f'=IF(E{k + 1}="Non","Écriture d\'inventaire : débit 601 Achats de marchandises, crédit 408 Fournisseurs, factures non parvenues : "'
                             f'&TEXT(E{t + 5},"# ##0")&" FC HT. Elle s\'extourne à l\'ouverture de l\'exercice suivant, puis la facture s\'enregistre normalement.",'
                             f'"Facture reçue : enregistrez-la après le rapprochement à trois voies (modèle DC6). Aucune écriture d\'inventaire.")', None, True)
    c.merge_cells(start_row=k + 2, start_column=1, end_row=k + 2, end_column=15)
    c.cell(k + 2, 1).alignment = Alignment(wrap_text=True, vertical="center")
    c.row_dimensions[k + 2].height = 32
    note(c, f"A{k + 3}", "La TVA de cette facture ne sera déductible qu'à réception de la facture normalisée (modèle F13). Si votre entité constate aussi la TVA attendue "
                         "à la clôture, utilisez le compte de TVA sur factures non parvenues de votre plan de comptes.")
    c.freeze_panes = "C11"
    k2 = checklist(wb, "Check-list réception", "Check-list : réceptionner une livraison", "À suivre à chaque livraison, avant de signer le bon de livraison.", [
        "Avoir sous la main le bon de commande correspondant (références, quantités, prix convenus).",
        "Comparer le bon de livraison au bon de commande : bons articles, bonnes références, bonnes quantités.",
        "Compter les colis et les articles, en présence du livreur.",
        "Inspecter : colis abîmés, mouillés ou ouverts, dates de péremption, articles non conformes.",
        "Écrire les réserves sur le bon de livraison : précises (nombre et nature du problème), datées et signées. Jamais « sous réserve de contrôle ».",
        "Signer le bon de livraison et garder un exemplaire.",
        "Transporteur indépendant : écrire aussi les réserves sur la lettre de voiture et les lui confirmer par écrit au plus vite.",
        "Établir le bon de réception : quantités conformes entrées en stock, écarts et reliquats.",
        "Transmettre le bon de réception à la comptabilité pour le rapprochement avec la facture (modèle DC6).",
        "Demander au fournisseur le remplacement, le reliquat ou une facture d'avoir pour les articles manquants ou abîmés.",
    ], 8)
    mode_emploi(wb, "Réception d'une livraison", "DC3 · Documents commerciaux", [
        "Onglet « Réception » : renseignez le fournisseur, les numéros du bon de commande, du bon de livraison, de la lettre de voiture et du bon de réception.",
        "Une ligne par article : quantité commandée (bon de commande), quantité inscrite sur le bon de livraison, quantité réellement comptée, "
        "dont abîmée ou non conforme (et la nature du problème : mouillé, cassé…), prix unitaire HT convenu.",
        "Le modèle calcule la quantité conforme entrée en stock, le manquant par rapport au BL, le reliquat encore à livrer et la valeur HT entrée en stock.",
        "La colonne « Réserve à écrire sur le BL » rédige des réserves précises (« 2 carton(s) mouillé(s) ») : recopiez-les sur le bon de livraison avant de signer.",
        "Le statut de chaque ligne : conforme, réserves à écrire, livraison partielle, excédent à refuser ou à faire régulariser.",
        "En bas : la synthèse de la réception et, si la facture n'est pas arrivée à la clôture, l'écriture d'inventaire en 408.",
        "Onglet « Check-list réception » : les dix gestes d'une bonne réception.",
        "Exemple du module DC3 : 50 cartons de papier livrés par Nsimba Bureautique, dont 2 mouillés (remplacés ensuite : bon de réception complémentaire BR-2026-062) ; une livraison partielle de classeurs ; une boîte de stylos manquante.",
    ], ["Acte uniforme OHADA portant sur le droit commercial général : obligation de livraison du vendeur, prise de livraison et contrôle par l'acheteur.",
        "Acte uniforme OHADA relatif aux contrats de transport de marchandises par route (2003) : lettre de voiture et réserves au transporteur.",
        "SYSCOHADA révisé (AUDCIF) : compte 408 Fournisseurs, factures non parvenues ; le vendeur constate en 418 ce qu'il a livré sans l'avoir facturé.",
        "Fournisseur, références et prix de l'exemple fictifs, repris du module DC3."])
    proteger(c)
    proteger(k2)
    return wb, "eco-campus-DC3-bon-livraison-reception.xlsx"


# ══════════════════ 13. DC6 — Rapprochement à trois voies avant le bon à payer, et écritures ══════════════════
def modele_trois_voies():
    wb = classeur()
    c = wb.create_sheet("Rapprochement")
    entete(c, "Rapprochement à trois voies avant de payer une facture",
           "Bon de commande, bon de réception et facture : le modèle repère les écarts et ne délivre le « bon à payer » qu'aux lignes justifiées.", 21)
    largeurs(c, (19, 14, 13, 13, 28, 10, 13, 10, 10, 13, 13, 13, 13, 13, 14, 14, 13, 36, 12, 14))
    libelle(c["A5"], "Tolérance sur le prix", True)
    saisie(c["B5"], 0, "0.0%")
    libelle(c["A6"], "Taux de TVA", True)
    saisie(c["B6"], 0.16, "0%")
    note(c, "D5", "Tolérance : écart de prix accepté sans blocage (0 % : le prix facturé doit être celui du bon de commande).")
    note(c, "D7", "Exemple : le bon de réception BR-2026-061 comptait 48 cartons conformes (2 mouillés, modèle DC3) ; les 2 cartons remplacés sont entrés "
                  "par le BR-2026-062. La quantité reçue conforme à saisir est le total des bons de réception : 50.")
    note(c, "D6", "Le signataire du bon à payer doit être différent de la personne qui a commandé et de celle qui a réceptionné (séparation des tâches).")
    ligne_entetes(c, 9, ["Fournisseur", "N° facture", "N° bon de commande", "N° bon de réception", "Désignation", "Qté commandée",
                         "Prix unitaire HT convenu (BC)", "Qté reçue conforme (BR)", "Qté facturée", "Prix unitaire HT facturé",
                         "Facture normalisée authentifiée ?", "Commandé par", "Réceptionné par", "Bon à payer signé par",
                         "Montant facturé HT", "Montant justifié HT", "Écart HT", "Verdict", "TVA à payer", "TTC à payer"])
    c.row_dimensions[9].height = 44
    ex = [
        ("Nsimba Bureautique", "NB-2026-0412", "BC-2026-118", "BR-2026-061 et 062", "Papier A4 80 g, carton de 5 ramettes", 50, 57000, 50, 50, 57000, "Oui", "Gérant K.", "Tshala M.", "Comptable B."),
        ("Nsimba Bureautique", "NB-2026-0415", "BC-2026-118", "BR-2026-061", "Classeur à levier, dos de 8 cm", 100, 4500, 60, 100, 4500, "Oui", "Gérant K.", "Tshala M.", "Comptable B."),
        ("Nsimba Bureautique", "NB-2026-0415", "BC-2026-118", "BR-2026-061", "Stylos bille bleus, boîte de 50", 20, 12000, 20, 20, 13500, "Oui", "Gérant K.", "Tshala M.", "Comptable B."),
        ("Encre Express", "EE-0089", None, None, "Cartouches d'encre (commande de « l'ancien gérant »)", None, None, None, 30, 50000, "Pas encore", None, None, None),
        ("Mobilier Lemba", "ML-2026-044", "BC-2026-120", "BR-2026-064", "Chaise de bureau", 10, 85000, 10, 10, 85000, "Pas encore", "Gérant K.", "Tshala M.", "Comptable B."),
        ("Papeterie Matonge", "PM-311", "BC-2026-121", "BR-2026-065", "Agrafes 24/6, boîte de 1 000", 30, 1500, 30, 30, 1500, "Oui", "Tshala M.", "Tshala M.", "Tshala M."),
    ]
    N = 150
    for i in range(N):
        r = 10 + i
        e = ex[i] if i < len(ex) else (None,) * 14
        fmts = [None, None, None, None, None, "0", FC, "0", "0", FC, None, None, None, None]
        for k in range(14):
            saisie(c.cell(r, 1 + k), e[k], fmts[k])
        c.cell(r, 11).alignment = Alignment(horizontal="center")
        calcul(c.cell(r, 15), f'=IF(A{r}="","",N(I{r})*N(J{r}))', FC)
        calcul(c.cell(r, 16), f'=IF(OR(A{r}="",C{r}="",D{r}=""),IF(A{r}="","",0),MIN(N(I{r}),N(H{r}))*MIN(N(J{r}),N(G{r})*(1+$B$5)))', FC)
        calcul(c.cell(r, 17), f'=IF(A{r}="","",O{r}-P{r})', FC)
        verdict = (f'=IF(A{r}="","",IF(C{r}="","Bloquée : pas de bon de commande",IF(D{r}="","Bloquée : pas de bon de réception",'
                   f'IF(N(I{r})>N(H{r}),"Bloquée : facturé plus que reçu",IF(N(I{r})>N(F{r}),"Bloquée : facturé plus que commandé",'
                   f'IF(N(J{r})>N(G{r})*(1+$B$5)+0.5,"Bloquée : prix facturé supérieur au prix convenu",IF(N{r}="","En attente : bon à payer non signé",'
                   f'IF(OR(N{r}=L{r},N{r}=M{r}),"Bloquée : signataire non indépendant",IF(K{r}<>"Oui","En attente : facture à authentifier (QR code)","Bon à payer")))))))))')
        calcul(c.cell(r, 18), verdict)
        calcul(c.cell(r, 19), f'=IF(R{r}="Bon à payer",ROUND(O{r}*$B$6,0),0)', FC)
        calcul(c.cell(r, 20), f'=IF(R{r}="Bon à payer",O{r}+S{r},0)', FC)
    fin = 9 + N
    liste(c, f"K10:K{fin}", ["Oui", "Non", "Pas encore"])
    c.conditional_formatting.add(f"R10:R{fin}", CellIsRule(operator="equal", formula=['"Bon à payer"'], fill=VERT))
    c.conditional_formatting.add(f"R10:R{fin}", FormulaRule(formula=['LEFT(R10,8)="Bloquée "'], fill=ROUGE))
    c.conditional_formatting.add(f"R10:R{fin}", FormulaRule(formula=['LEFT(R10,10)="En attente"'], fill=ORANGE))
    c.conditional_formatting.add(f"Q10:Q{fin}", FormulaRule(formula=['AND(ISNUMBER(Q10),Q10>0)'], font=Font(color="DC2626", bold=True)))
    t = fin + 2
    synth = [(t, "Montant facturé HT", f"=SUM(O10:O{fin})", FC),
             (t + 1, "Montant justifié par la commande et la réception, HT", f"=SUM(P10:P{fin})", FC),
             (t + 2, "Écarts HT à réclamer ou à faire corriger (quantités, prix, factures sans pièces)", f"=SUM(Q10:Q{fin})", FC),
             (t + 3, "Montant TTC des lignes « Bon à payer » (avant escompte et avoirs)", f"=SUM(T10:T{fin})", FC),
             (t + 4, "Lignes « Bon à payer »", f'=COUNTIF(R10:R{fin},"Bon à payer")', "0"),
             (t + 5, "Lignes bloquées", f'=COUNTIF(R10:R{fin},"Bloquée*")', "0"),
             (t + 6, "Lignes en attente", f'=COUNTIF(R10:R{fin},"En attente*")', "0")]
    for r, l, f, fmt in synth:
        c.merge_cells(start_row=r, start_column=1, end_row=r, end_column=4)
        g = r == t + 3
        libelle(c.cell(r, 1), l, g, res_fill if g else total_fill)
        calcul(c.cell(r, 5), f, fmt, True, res_fill if g else total_fill)
    c.freeze_panes = "F10"

    # ── Écritures de la facture, de l'avoir et du règlement (exemple chiffré du module DC6)
    j = wb.create_sheet("Écritures")
    entete(j, "Écritures de la facture, de l'avoir et du règlement (SYSCOHADA révisé)",
           "Facture avec remise et escompte, avoir pour rabais, règlement : chez le vendeur et chez l'acheteur.", 6)
    largeurs(j, (12, 10, 44, 16, 16, 4))
    params = [(5, "Prix brut HT", 3000000, FC), (6, "Remise sur facture", 0.05, "0.0%"), (7, "Escompte pour paiement anticipé", 0.02, "0.0%"),
              (8, "Taux de TVA", "=Rapprochement!B6", "0%"), (9, "Rabais accordé après la facture (avoir), HT", 100000, FC)]
    for r, l, v, fmt in params:
        libelle(j.cell(r, 1), l, True)
        j.merge_cells(start_row=r, start_column=1, end_row=r, end_column=3)
        if isinstance(v, str):
            calcul(j.cell(r, 4), v, fmt)
        else:
            saisie(j.cell(r, 4), v, fmt)
    calc = [(11, "Remise", "=ROUND(D5*D6,0)"), (12, "Net commercial HT (ventes 701 / achats 601)", "=D5-D11"),
            (13, "Escompte (673 chez le vendeur, 773 chez l'acheteur)", "=ROUND(D12*D7,0)"), (14, "Net financier HT (base de la TVA)", "=D12-D13"),
            (15, "TVA", "=ROUND(D14*D8,0)"), (16, "Net à payer TTC", "=D14+D15"),
            (17, "Avoir : TVA sur le rabais", "=ROUND(D9*D8,0)"), (18, "Avoir TTC", "=D9+D17"), (19, "Règlement après avoir", "=D16-D18")]
    for r, l, f in calc:
        g = r in (16, 19)
        libelle(j.cell(r, 1), l, g, res_fill if g else total_fill)
        j.merge_cells(start_row=r, start_column=1, end_row=r, end_column=3)
        calcul(j.cell(r, 4), f, FC, g, res_fill if g else total_fill)

    def journal(r0, titre, lignes):
        section(j, f"A{r0}", titre)
        ligne_entetes(j, r0 + 1, ["Date", "Compte", "Intitulé", "Débit", "Crédit"])
        r = r0 + 2
        for date, cpt, lib, d, cr in lignes:
            libelle(j.cell(r, 1), date)
            libelle(j.cell(r, 2), cpt)
            libelle(j.cell(r, 3), lib)
            calcul(j.cell(r, 4), d, FC)
            calcul(j.cell(r, 5), cr, FC)
            r += 1
        libelle(j.cell(r, 3), "Totaux (doivent être égaux)", True, total_fill)
        calcul(j.cell(r, 4), f"=SUM(D{r0 + 2}:D{r - 1})", FC, True, total_fill)
        calcul(j.cell(r, 5), f"=SUM(E{r0 + 2}:E{r - 1})", FC, True, total_fill)
        calcul(j.cell(r, 6), f'=IF(D{r}=E{r},"✓","Écart")', None, True)
        return r + 2

    r = journal(21, "Chez le vendeur", [
        ("12/11", "411", "Clients", "=D16", None), ("12/11", "673", "Escomptes accordés", "=D13", None),
        ("12/11", "701", "Ventes de marchandises", None, "=D12"), ("12/11", "4431", "TVA facturée sur ventes", None, "=D15"),
        ("14/11", "7019", "Rabais, remises et ristournes accordés", "=D9", None), ("14/11", "4431", "TVA facturée sur ventes (avoir)", "=D17", None),
        ("14/11", "411", "Clients (avoir)", None, "=D18"),
        ("19/11", "521", "Banques", "=D19", None), ("19/11", "411", "Clients (règlement)", None, "=D19")])
    journal(r, "Chez l'acheteur", [
        ("12/11", "601", "Achats de marchandises", "=D12", None), ("12/11", "4452", "TVA récupérable sur achats", "=D15", None),
        ("12/11", "401", "Fournisseurs", None, "=D16"), ("12/11", "773", "Escomptes obtenus", None, "=D13"),
        ("14/11", "401", "Fournisseurs (avoir)", "=D18", None), ("14/11", "6019", "Rabais, remises et ristournes obtenus", None, "=D9"),
        ("14/11", "4452", "TVA récupérable sur achats (avoir)", None, "=D17"),
        ("19/11", "401", "Fournisseurs (règlement)", "=D19", None), ("19/11", "521", "Banques", None, "=D19")])
    note(j, "A4", "La remise accordée sur la facture ne s'enregistre pas : on part du net commercial. La TVA déductible suppose une facture normalisée authentifiée (modèle F13).")

    mode_emploi(wb, "Rapprochement à trois voies et écritures", "DC6 · Documents commerciaux", [
        "Onglet « Rapprochement » : une ligne par article facturé. Saisissez les numéros du bon de commande et du bon de réception, "
        "les quantités et prix du bon de commande, la quantité reçue conforme (bon de réception, modèle DC3), la quantité et le prix facturés.",
        "Indiquez si la facture normalisée est authentifiée (QR code vérifié, modèle F13) et qui a commandé, réceptionné et signé le bon à payer.",
        "Le modèle calcule le montant justifié (le plus petit de la quantité facturée et de la quantité reçue, au prix convenu) et l'écart à réclamer.",
        "Le verdict : « Bon à payer » seulement si les trois pièces concordent, si la facture est authentifiée et si le signataire est indépendant ; "
        "sinon la ligne est bloquée ou en attente, avec le motif.",
        "En bas : montant facturé, justifié, écarts à réclamer et montant TTC des lignes bonnes à payer.",
        "Onglet « Écritures » : saisissez le prix brut, la remise, l'escompte et le rabais de l'avoir : les écritures du vendeur et de l'acheteur se calculent, "
        "avec le contrôle des totaux.",
        "Exemples du module DC6 : la facture NB-2026-0412 (3 000 000 FC bruts, remise 5 %, escompte 2 %, TTC 3 239 880 FC, règlement 3 123 880 FC après l'avoir), facturée pour 50 cartons une fois les 2 cartons mouillés remplacés (BR-2026-061 et 062) ; "
        "la facture de cartouches sans bon de commande ni bon de réception, à bloquer.",
    ], ["SYSCOHADA révisé (AUDCIF) : comptes 401, 411, 4431, 4452, 521, 601, 6019, 673, 701, 7019 et 773 ; pièces justificatives conservées dix ans (art. 24).",
        "Contrôle interne : rapprochement à trois voies et séparation des tâches (commande, réception, bon à payer, paiement).",
        "Décret n° 23/010 du 3 mars 2023 (facture normalisée) : authentification de la facture avant la déduction de la TVA.",
        "Fournisseurs, numéros et prix de l'exemple fictifs, repris des modules DC3 et DC6."])
    proteger(c)
    proteger(j)
    return wb, "eco-campus-DC6-rapprochement-trois-voies.xlsx"


MODELES4 = [modele_reception, modele_trois_voies]
