# TeePublic Listing Copilot

Extension Chrome Manifest V3 en français pour aider les vendeurs à préparer et relire leurs annonces TeePublic.

## Installation

1. Ouvrir `chrome://extensions` dans Chrome.
2. Activer le mode développeur.
3. Choisir **Charger l’extension non empaquetée**.
4. Sélectionner le dossier de l’extension.
5. Ouvrir la page de création TeePublic, puis l’extension depuis la barre d’outils.

## Fonctions disponibles

- Ajouter un design par glisser-déposer ou sélecteur de fichier et obtenir une recommandation de produits selon son ratio.
- Saisir le sujet, le titre, la description et un tag principal distinct des tags complémentaires.
- Générer des idées de tags depuis le texte fourni, sans API ni envoi de données.
- Repérer les doublons, certaines redondances, les tags très longs et certains termes de marque à examiner.
- Enregistrer jusqu’à 12 brouillons dans le stockage local de Chrome.
- Exporter les annonces en CSV.
- Remplir les champs de la page TeePublic lorsque les libellés peuvent être détectés.

TeePublic distingue le tag principal des tags complémentaires. Son guide recommande 6 à 15 tags pertinents au total et déconseille les répétitions : [guide officiel de tagging](https://www.teepublic.com/blog/tagging-101). Copilot aide à relire ces choix, sans fournir de volume de recherche ni garantir le classement.

## Limites

Les idées de tags sont des suggestions lexicales simples, pas une analyse IA ni une mesure de volume de recherche. L’extension sépare le tag principal des tags complémentaires et contrôle la recommandation de 6 à 15 tags au total. Les recommandations de produits ne vérifient que le ratio de l’image et ne garantissent pas le rendu sur chaque produit. La liste de termes à examiner est indicative, incomplète et ne constitue pas une vérification juridique. Les sélecteurs du formulaire peuvent demander une mise à jour si TeePublic modifie son interface.

L’extension ne publie rien à votre place, ne demande pas votre mot de passe et ne transmet pas les designs à un serveur. Vérifiez les champs, les droits et les règles de TeePublic avant de publier.

## Développement

Le prototype est volontairement sans étape de build : `manifest.json`, `popup.html`, `popup.css`, `popup.js` et `content.js` sont chargés directement par Chrome.
