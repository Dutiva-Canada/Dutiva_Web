import type { PolicyEdition } from '../policyContent'

export default {
  title: 'Aperçu de la sécurité',
  lastUpdated: '8 décembre 2026',
  effectiveDate: '1 juin 2026',
  callout: [
    'Dutiva Canada Inc. prend la sécurité des données de ses clients au sérieux. Cet aperçu décrit les contrôles de sécurité, la conception de l’infrastructure, les pratiques de chiffrement, la gestion des accès, la gestion des vulnérabilités et les capacités de réponse aux incidents en place pour protéger la plateforme Dutiva et les données qui nous sont confiées.',
  ],
  sections: [
    {
      title: '1. Sécurité de l’infrastructure',
      blocks: [
        {
          type: 'p',
          text: 'Dutiva est hébergée sur Vercel (interface et livraison périphérique) et Supabase (base de données, authentification et API principale). Les deux plateformes reposent sur de grands fournisseurs d’infrastructure cloud qui appliquent des contrôles physiques et réseau reconnus, notamment la redondance géographique, l’atténuation des attaques DDoS et la surveillance de l’infrastructure.',
        },
        {
          type: 'p',
          text: 'L’infrastructure de production est séparée logiquement des environnements de développement et d’essai. L’accès aux systèmes de production est limité au personnel autorisé selon le besoin de connaître.',
        },
      ],
    },
    {
      title: '2. Chiffrement',
      blocks: [
        {
          type: 'p',
          text: 'Données en transit : toutes les communications entre les utilisateurs et la plateforme Dutiva sont chiffrées avec TLS 1.2 ou une version supérieure. Sur les connexions TLS 1.3, les navigateurs compatibles peuvent négocier un échange de clés hybride post-quantique (X25519MLKEM768) avec la périphérie Web publique et la périphérie API principale de Dutiva. Cette conception hybride demeure sûre tant qu’au moins l’une de ses composantes, classique ou post-quantique, n’est pas compromise. Lorsque ce mécanisme hybride est utilisé, il protège donc le trafic enregistré aujourd’hui contre un déchiffrement futur. Les logiciels clients plus anciens peuvent encore utiliser l’échange de clés classique; l’utilisation du mécanisme hybride dépend donc du navigateur et du chemin réseau.',
        },
        {
          type: 'p',
          text: 'Données au repos : les données des utilisateurs stockées dans les bases de données de production sont chiffrées au repos avec AES-256. Les documents générés, les données de l’espace de travail et les renseignements de compte sont conservés sous forme chiffrée. AES-256 demeure approprié pendant la transition post-quantique; l’enjeu de migration concerne surtout l’échange de clés publiques et les signatures, non le chiffrement symétrique du stockage.',
        },
        {
          type: 'p',
          text: 'Communications avec les API d’IA : les données transmises aux fournisseurs de services d’IA le sont par des canaux chiffrés. Nous ne transmettons pas de données personnelles sensibles sur les employés aux fournisseurs d’IA au-delà de ce qu’exige le flux de travail et le modèle utilisé.',
        },
      ],
    },
    {
      title: '3. Contrôles d’accès',
      blocks: [
        {
          type: 'p',
          text: 'Authentification : Dutiva utilise Supabase Auth, qui prend en charge l’authentification par courriel et mot de passe avec vérification du courriel, ainsi que des flux OAuth lorsqu’ils sont configurés. Les mots de passe sont stockés sous forme de hachages bcrypt.',
        },
        {
          type: 'p',
          text: 'Autorisation : l’accès aux données est appliqué par des politiques de sécurité au niveau des lignes (RLS) dans la base de données. Les utilisateurs ne peuvent accéder qu’aux données de leur propre compte ou organisation. L’accès du personnel de Dutiva aux données clients est restreint et consigné.',
        },
        {
          type: 'p',
          text: 'Accès interne : l’accès interne aux systèmes de production et aux données clients est limité au personnel autorisé et exige l’authentification multifactorielle lorsqu’elle est prise en charge. Les droits d’accès sont revus périodiquement et révoqués rapidement lorsqu’ils ne sont plus nécessaires.',
        },
      ],
    },
    {
      title: '4. Gestion des vulnérabilités',
      blocks: [
        {
          type: 'p',
          text: 'Dutiva utilise l’analyse automatisée des dépendances pour repérer les vulnérabilités connues dans les dépendances de la plateforme. Les mises à jour de sécurité sont appliquées par ordre de priorité, les vulnérabilités critiques étant traitées rapidement.',
        },
        {
          type: 'p',
          text: 'Nous utilisons des tests statiques de sécurité applicative (SAST) et la détection de secrets dans le pipeline de développement afin de repérer les problèmes avant que le code n’atteigne la production.',
        },
        {
          type: 'p',
          text: 'Les tests d’intrusion font partie de notre feuille de route de sécurité. Nous publierons des résumés des résultats lorsque des évaluations par des tiers auront été réalisées.',
        },
      ],
    },
    {
      title: '5. Réponse aux incidents',
      blocks: [
        {
          type: 'p',
          text: 'Dutiva maintient une politique de réponse aux incidents et aux atteintes couvrant la détection, le confinement, l’éradication, la notification et l’examen après incident. Les incidents de sécurité mettant en cause des données personnelles sont traités conformément à la LPRPDE, à la Loi 25 du Québec et à notre politique publique de réponse aux incidents et aux atteintes.',
        },
        {
          type: 'p',
          text: 'Pour signaler une vulnérabilité, écrivez à security@dutiva.ca. Nous visons à accuser réception des signalements promptement, conformément à nos cibles de première réponse publiées, et à vous tenir informé de notre enquête. Nous n’offrons pas actuellement de programme formel de primes aux bogues, mais nous apprécions la divulgation responsable.',
        },
      ],
    },
    {
      title: '6. IA et sécurité du traitement des données',
      blocks: [
        {
          type: 'p',
          text: 'Les demandes envoyées au conseiller Dutiva et au générateur de documents sont traitées au moyen d’API d’IA tierces. Nous réduisons les données transmises aux fournisseurs d’IA au minimum requis pour la demande. Nous n’envoyons pas de numéros d’assurance sociale, de dossiers médicaux, de données complètes de paiement ni d’autres données hautement sensibles aux API d’IA.',
        },
        {
          type: 'p',
          text: 'Les fournisseurs d’API d’IA que nous utilisons se sont engagés, aux termes de leurs conditions d’API respectives, à ne pas utiliser les données transmises pour entraîner leurs modèles de fondation. Nous maintenons des ententes de traitement des données avec nos fournisseurs d’IA lorsqu’elles sont disponibles.',
        },
      ],
    },
    {
      title: '7. Feuille de route de conformité',
      blocks: [
        {
          type: 'p',
          text: 'Dutiva travaille vers une conformité SOC 2 Type II. Nous mettrons cette page à jour au fur et à mesure que les étapes de conformité seront franchies. Notre programme de sécurité actuel s’appuie sur les critères des services de confiance SOC 2 (sécurité, disponibilité, confidentialité et vie privée) comme cadre.',
        },
        {
          type: 'p',
          text: 'Les clients d’affaires qui ont besoin de réponses à un questionnaire de sécurité, d’une entente de traitement des données ou de preuves de contrôles précis peuvent écrire à security@dutiva.ca.',
        },
      ],
    },
    {
      title: '8. Contact',
      blocks: [
        {
          type: 'p',
          text: 'Questions de sécurité et signalements de vulnérabilités : security@dutiva.ca. Questions sur la vie privée et le traitement des données : privacy@dutiva.ca. Questions générales : support@dutiva.ca.',
        },
      ],
    },
  ],
} satisfies PolicyEdition
