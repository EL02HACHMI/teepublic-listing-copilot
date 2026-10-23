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
- Analyser le visuel avec OpenAI et générer le sujet, un titre descriptif, une description SEO de 1–2 phrases, un tag principal expliqué et des tags complémentaires.
- Choisir la langue de l’annonce (anglais, français, espagnol ou allemand). L’anglais est sélectionné par défaut pour la marketplace TeePublic.
- Garder les idées de tags textuelles locales avec le bouton **Idées de tags** ; l’analyse du visuel est une fonction IA séparée.
- Repérer les doublons, certaines redondances, les tags très longs et certains termes de marque à examiner.
- Enregistrer jusqu’à 12 brouillons dans le stockage local de Chrome.
- Exporter les annonces en CSV.
- Remplir les champs de la page TeePublic lorsque les libellés peuvent être détectés.
- Ouvrir la recherche TeePublic sur le tag principal pour vérifier les résultats manuellement.

TeePublic distingue le tag principal des tags complémentaires. Son guide recommande 6 à 15 tags pertinents au total, un titre descriptif et une description de 1–2 phrases, et déconseille les répétitions : [guide officiel de tagging](https://www.teepublic.com/blog/tagging-101) et [guide des titres et descriptions](https://www.teepublic.com/blog/choosing-design-titles-descriptions). Copilot aide à relire ces choix, sans fournir de volume de recherche ni garantir le classement.

## Configurer l’analyse visuelle

1. Dans **Configurer l’analyse IA**, sélectionnez **Groq** ou **OpenAI**. Créez une clé sur [Groq API Keys](https://console.groq.com/keys) ou [OpenAI API keys](https://platform.openai.com/api-keys).
2. Collez la clé dans l’extension, cliquez **Enregistrer la clé**, puis choisissez la langue souhaitée. Les frais et quotas dépendent du fournisseur et du compte API.
3. Ajoutez un design, puis cliquez **Analyser le design et rédiger l’annonce**. Relisez et corrigez le résultat, puis utilisez **Appliquer à TeePublic**.

Au clic sur l’analyse, l’image est envoyée au fournisseur sélectionné : Groq utilise `qwen/qwen3.8-27b`, OpenAI utilise `gpt-4o-mini`. La clé est conservée dans `chrome.storage.local` sur cet appareil, n’est pas synchronisée et n’est jamais envoyée à TeePublic. Vous pouvez la supprimer depuis la configuration. L’analyse ne mesure pas la demande, le volume de recherche ni la concurrence des mots-clés ; elle propose des termes descriptifs plausibles à partir de l’image. Ne fournissez pas de visuel confidentiel si vous ne souhaitez pas le transmettre au fournisseur IA.

## Limites

Les propositions IA peuvent se tromper sur le visuel et les mots-clés. Ce sont des suggestions, pas une mesure de volume de recherche, de concurrence ou un contrôle juridique. L’extension sépare le tag principal des tags complémentaires et contrôle la recommandation de 6 à 15 tags au total. Les recommandations de produits ne vérifient que le ratio de l’image et ne garantissent pas le rendu sur chaque produit. La liste de termes à examiner est indicative et incomplète. Les sélecteurs du formulaire peuvent demander une mise à jour si TeePublic modifie son interface.

L’extension ne publie rien à votre place, ne demande pas votre mot de passe et ne transmet pas les designs à un serveur. Vérifiez les champs, les droits et les règles de TeePublic avant de publier.

## Développement

L’extension n’a aucune dépendance d’exécution ni d’étape de compilation complexe. `npm run build` copie les fichiers nécessaires dans un dossier propre, prêt à charger dans Chrome. Les tests utilisent le runner natif de Node.js.
