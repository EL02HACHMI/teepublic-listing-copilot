# TeePublic Listing Copilot

Extension Chrome Manifest V3 en français pour aider les vendeurs à préparer et relire leurs annonces TeePublic.

## Build et installation

Prérequis de développement : Node.js 18 ou ultérieur. L’extension elle-même ne demande aucun paquet npm externe.

1. Exécuter `npm test` pour valider les fonctions cœur et le script de remplissage.
2. Exécuter `npm run build` pour créer le dossier installable `dist/teepublic-listing-copilot`.
3. Ouvrir `chrome://extensions` dans Chrome et activer le mode développeur.
4. Choisir **Charger l’extension non empaquetée** et sélectionner `dist/teepublic-listing-copilot`.
5. Ouvrir la page de création TeePublic, puis l’extension depuis la barre d’outils.

## Fonctions disponibles

- Ajouter un design par glisser-déposer ou sélecteur de fichier et obtenir une recommandation de produits selon son ratio.
- Saisir le sujet, le titre, la description et un tag principal distinct des tags complémentaires.
- Générer des idées de tags depuis le texte fourni, sans API ni envoi de données.
- Repérer les doublons, certaines redondances, les tags très longs et certains termes de marque à examiner.
- Enregistrer jusqu’à 12 brouillons dans le stockage local de Chrome.
- Exporter les annonces en CSV.
- Remplir les champs de la page TeePublic lorsque les libellés peuvent être détectés.
- Ouvrir la recherche TeePublic sur le tag principal pour vérifier les résultats manuellement.

TeePublic distingue le tag principal des tags complémentaires. Son guide recommande 6 à 15 tags pertinents au total et déconseille les répétitions : [guide officiel de tagging](https://www.teepublic.com/blog/tagging-101). Copilot aide à relire ces choix, sans fournir de volume de recherche ni garantir le classement.

## Limites

Les idées de tags sont des suggestions lexicales simples, pas une analyse IA ni une mesure de volume de recherche. L’extension sépare le tag principal des tags complémentaires et contrôle la recommandation de 6 à 15 tags au total. Les recommandations de produits ne vérifient que le ratio de l’image et ne garantissent pas le rendu sur chaque produit. La liste de termes à examiner est indicative, incomplète et ne constitue pas une vérification juridique. Les sélecteurs du formulaire peuvent demander une mise à jour si TeePublic modifie son interface.

L’extension ne publie rien à votre place, ne demande pas votre mot de passe et ne transmet pas les designs à un serveur. Vérifiez les champs, les droits et les règles de TeePublic avant de publier.

## Développement

L’extension n’a aucune dépendance d’exécution ni d’étape de compilation complexe. `npm run build` copie les fichiers nécessaires dans un dossier propre, prêt à charger dans Chrome. Les tests utilisent le runner natif de Node.js.
