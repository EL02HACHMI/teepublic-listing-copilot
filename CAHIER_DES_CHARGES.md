# Cahier des charges — TeePublic Listing Copilot

**Version :** 1.0  
**Date :** 23 octobre 2026  
**Type de produit :** extension Chrome Manifest V3  
**État :** MVP local en cours, sans backend

## 1. Résumé du projet

TeePublic Listing Copilot aide les vendeurs à préparer et relire leurs annonces TeePublic. L’extension centralise le titre, la description et les tags, signale quelques problèmes faciles à détecter et peut reporter les champs dans le formulaire ouvert.

Le produit se différencie par l’aide à la qualité des tags et la transparence des alertes. Il ne promet ni ventes, ni classement, ni protection absolue contre une suspension. La publication reste une action explicite du vendeur.

## 2. Problème et opportunité

Les vendeurs doivent préparer plusieurs champs et produits pour chaque design. La recherche et la sélection des tags sont souvent manuelles, les doublons sont faciles à manquer et les outils d’automatisation peuvent encourager une publication trop rapide.

Le produit vise à aider le vendeur à prendre de meilleures décisions avant la publication, à comprendre les recommandations et à garder la main sur son compte.

## 3. Public cible

### Utilisateurs principaux

- Vendeurs TeePublic indépendants qui publient régulièrement des designs originaux.
- Vendeurs débutants qui veulent structurer leurs premières annonces.
- Vendeurs qui préparent plusieurs annonces et veulent réutiliser leurs brouillons.

### Besoins

- Préparer plus rapidement une annonce cohérente.
- Trouver des idées de tags et repérer les formulations répétitives.
- Voir les recommandations et leurs limites.
- Conserver, modifier et exporter leurs annonces.
- Éviter les actions automatisées qui publieraient sans vérification humaine.

## 4. Objectifs et indicateurs

### Objectifs produit

1. Réduire le temps de préparation d’une annonce.
2. Aider à produire une liste de tags plus pertinente et moins répétitive.
3. Rendre les alertes compréhensibles et vérifiables.
4. Préserver le contrôle du vendeur sur le compte et la publication.

### Indicateurs à suivre pendant la validation

- Part des utilisateurs qui terminent la préparation d’un premier brouillon.
- Temps déclaré pour préparer une annonce avec et sans l’extension.
- Nombre de brouillons réutilisés ou exportés.
- Part des utilisateurs qui modifient les suggestions avant application.
- Retours sur la pertinence des tags, les erreurs de formulaire et la confiance.

Les indicateurs de ventes ou de classement ne seront pas présentés comme une preuve d’efficacité sans mesure contrôlée.

## 5. Périmètre fonctionnel

### 5.1 MVP présent dans le dépôt

- Charger une image PNG, JPEG ou WebP.
- Afficher un aperçu et déterminer le ratio de l’image.
- Saisir le sujet, le titre, la description, un tag principal et les tags complémentaires.
- Générer des idées lexicales simples à partir du sujet saisi.
- Repérer les doublons, les tags longs et certains tags potentiellement éloignés du sujet.
- Afficher une liste indicative de produits selon le ratio de l’image.
- Signaler certains noms de marques ou franchises présents dans les champs.
- Enregistrer jusqu’à 12 brouillons dans le stockage local de Chrome.
- Rouvrir et supprimer des brouillons.
- Exporter les brouillons en CSV.
- Appliquer les champs aux éléments de formulaire détectés sur une page TeePublic.

### 5.2 Cible MVP à compléter

- Vérifier le fonctionnement des sélecteurs sur le formulaire réel de création TeePublic.
- Afficher clairement quels champs ont été remplis et lesquels n’ont pas été détectés.
- Permettre au vendeur d’ouvrir la recherche TeePublic pour vérifier le tag principal.
- Ajouter une page d’options et des explications sur les données conservées.
- Prévoir une procédure de mise à jour rapide lorsque TeePublic modifie son formulaire.

### 5.3 Évolutions possibles après validation

- Analyse d’image par IA avec consentement explicite et politique de conservation claire.
- Suggestions de tags accompagnées d’une explication et d’un niveau de confiance.
- Vérification manuelle assistée des tags dans TeePublic, sans constitution ni revente d’une base de données.
- Vérification indicative de termes de marque via des sources publiques, sans validation juridique.
- Recommandations de produits fondées sur le ratio, la présence de texte et les besoins du design.
- Synchronisation cloud et modèle payant uniquement si la validation démontre une demande suffisante.

## 6. Hors périmètre

- Publier une annonce automatiquement.
- Stocker ou demander le mot de passe TeePublic.
- Gérer plusieurs comptes ou contourner les limites de la plateforme.
- Scraper massivement les résultats de recherche ou revendre une base de tags.
- Promettre un volume de recherche exact, une hausse des ventes, un classement garanti ou « zéro ban ».
- Générer des designs ou certifier qu’un design respecte les droits d’auteur et les marques.

## 7. Parcours utilisateur principal

1. Le vendeur ouvre l’extension depuis Chrome.
2. Il ajoute une image et renseigne le sujet du design.
3. L’extension affiche le ratio et des produits à considérer.
4. Le vendeur génère ou saisit des tags, puis relit les alertes.
5. Il ajuste le titre, la description et les tags.
6. Il enregistre le brouillon ou l’applique au formulaire TeePublic ouvert.
7. Il vérifie manuellement tous les champs et les droits, puis publie lui-même sur TeePublic.

## 8. Exigences fonctionnelles

| ID | Exigence | Priorité | Critère d’acceptation |
|---|---|---:|---|
| F-01 | Charger une image prise en charge | MVP | L’aperçu est visible; un fichier invalide ou trop volumineux produit un message explicite. |
| F-02 | Calculer le ratio de l’image | MVP | L’extension distingue paysage, carré et portrait sans envoyer l’image à un serveur. |
| F-03 | Saisir les informations d’annonce | MVP | Le vendeur peut modifier titre, description, sujet, tag principal et tags complémentaires avant toute application. |
| F-04 | Proposer des idées de tags | MVP | Les idées proviennent du texte fourni et sont clairement présentées comme des suggestions lexicales. |
| F-05 | Analyser les tags | MVP | Les doublons et les listes très longues sont signalés sans supprimer silencieusement les choix du vendeur. |
| F-06 | Signaler des termes à vérifier | MVP | Une alerte précise les termes repérés et indique qu’elle n’est ni exhaustive ni juridique. |
| F-07 | Recommander des produits | MVP | Les produits sont présentés comme des pistes basées sur le ratio, pas comme une garantie de rendu ou de vente. |
| F-08 | Enregistrer des brouillons | MVP | Un brouillon peut être rouvert et supprimé; le stockage reste local à Chrome. |
| F-09 | Exporter en CSV | MVP | Le fichier contient titre, description, sujet, tags et date, avec caractères accentués préservés. |
| F-10 | Appliquer les champs sur TeePublic | MVP | L’extension remplit uniquement les champs reconnus et rapporte les champs ignorés. |
| F-11 | Publier manuellement | Obligatoire | Aucun bouton ou script de l’extension ne déclenche la publication. |
| F-12 | Vérifier un tag dans TeePublic | Évolution | L’utilisateur déclenche l’ouverture d’une recherche; aucune collecte massive n’est faite en arrière-plan. |
| F-13 | Analyse d’image IA | Évolution | L’utilisateur est informé des données envoyées et donne son accord avant tout envoi. |

## 9. Exigences non fonctionnelles

### Confidentialité et sécurité

- Aucune demande de mot de passe TeePublic.
- Les brouillons et les images sont conservés localement dans Chrome pour le MVP.
- Aucune transmission réseau des designs dans la version actuelle.
- Limiter les permissions Chrome aux besoins réels de l’extension.
- Si un backend IA est ajouté, ne jamais embarquer de clé secrète dans l’extension.
- Expliquer les données envoyées, la durée de conservation et leur suppression avant activation d’un service distant.

### Fiabilité et compatibilité

- Chrome et navigateurs compatibles avec Manifest V3.
- L’extension doit afficher un état explicite si la page TeePublic ou un champ n’est pas reconnu.
- Le fonctionnement dépend de la structure du formulaire TeePublic; une modification du site peut nécessiter une mise à jour.
- L’interface doit rester utilisable au clavier et fournir des messages accessibles aux lecteurs d’écran.

### Performance

- Le popup doit s’ouvrir sans chargement réseau.
- Le redimensionnement de l’aperçu doit limiter l’espace de stockage utilisé.
- L’export CSV doit fonctionner pour les brouillons enregistrés sans service externe.

## 10. Architecture technique

### MVP actuel

- Extension Chrome Manifest V3.
- `popup.html`, `popup.css` et `popup.js` pour l’interface et le stockage local.
- `content.js` pour repérer les champs de la page TeePublic et leur transmettre les valeurs.
- `chrome.storage.local` pour les brouillons.
- Aucun backend, compte utilisateur, paiement ou appel IA.

### Architecture cible si les tests utilisateurs le justifient

- Conserver l’extension comme interface et intégration au formulaire.
- Ajouter un service backend seulement pour les fonctions nécessitant une IA, une facturation ou une synchronisation.
- Éviter d’envoyer les images si une analyse locale suffit; demander un accord clair avant un traitement distant.
- Séparer les suggestions produites par le modèle des vérifications déterministes et des sources consultées.

## 11. Modèle économique envisagé

Hypothèses à valider, non décisions définitives :

- Offre gratuite limitée en nombre de préparations mensuelles.
- Offre Pro autour de 9 $ par mois ou 79 $ par an.
- Éventuelle offre à vie à tester après validation de la rétention et du coût de service.

Aucun paiement ne doit être intégré avant d’avoir validé l’usage récurrent, la valeur des fonctions et le coût d’exploitation.

## 12. Risques et réponses prévues

| Risque | Réponse produit |
|---|---|
| TeePublic modifie son formulaire | Détection défensive, messages de champs manquants et maintenance ciblée. |
| Alerte de marque incomplète ou erronée | Présenter la liste comme indicative; ne jamais parler de validation légale. |
| Suggestions de tags peu pertinentes | Permettre l’édition et expliquer la méthode; mesurer la correction par les utilisateurs. |
| Suspension ou retrait d’annonce | Ne jamais promettre l’absence de risque; laisser la décision finale au vendeur. |
| Utilisation de données du site contraire à ses règles | Éviter le scraping massif et la revente de données; vérifier les conditions applicables avant d’ajouter une collecte. |
| Coût et confidentialité de l’IA | Différer l’IA distante jusqu’à validation, consentement et estimation des coûts. |
| Stockage local saturé | Limiter le nombre et la taille des aperçus; permettre l’export et la suppression des brouillons. |

## 13. Plan de réalisation

### Étape 1 — MVP local

Finaliser et vérifier le parcours de brouillon, les limites de stockage, l’export CSV et le comportement de l’application sur les champs TeePublic.

### Étape 2 — Validation utilisateur

Faire tester le parcours par des vendeurs actifs. Mesurer le temps de préparation, la qualité perçue des tags et la confiance dans les alertes. Ajuster le périmètre selon les usages observés.

### Étape 3 — Amélioration du moteur de tags

Ajouter une vérification assistée par l’utilisateur, avec explications et liens vers les recherches utiles. Ne pas annoncer de volumes exacts sans source fiable et autorisée.

### Étape 4 — IA et offre payante éventuelles

Évaluer l’analyse d’image, le backend, les coûts, la confidentialité, la facturation et la demande réelle avant développement.

## 14. Décisions à confirmer plus tard

- Nom et identité visuelle définitifs.
- Extension popup ou panneau latéral comme interface principale.
- Langues prioritaires après le français.
- Emplacement et fonctionnement d’une éventuelle analyse IA.
- Limite de l’offre gratuite et prix commercial définitifs.
- Navigateurs à supporter en plus de Chrome.
- Conditions de publication et de traitement des données applicables au lancement.
