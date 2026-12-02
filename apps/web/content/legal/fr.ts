import type { LegalContent } from './types.ts';

const fr: LegalContent = {
  privacy: {
    title: 'Politique de confidentialité',
    description:
      'Ce que {name} fait de vos données : outil sur votre appareil, fonctions serveur optionnelles effacées en une heure, un cookie fonctionnel, aucun pistage.',
    intro:
      '{name} n’a pas de comptes, ne demande aucune adresse e-mail et ne vend rien. Cette page explique précisément ce que deviennent les contenus que vous saisissez et le peu de données dont le service a besoin pour fonctionner. {name} est un projet open source personnel, sans activité commerciale ; son code est public sur {repo}.',
    sections: [
      {
        heading: 'Ce que vous saisissez dans l’outil',
        body: [
          'L’outil fonctionne dans votre navigateur : ce que vous tapez ou ouvrez est traité sur votre appareil et ne nous est jamais envoyé, sauf si vous choisissez une fonction qui indique utiliser notre serveur.',
          'Quand vous utilisez une fonction serveur, votre saisie transite par une connexion chiffrée jusqu’à notre serveur, est traitée immédiatement, et :',
          {
            list: [
              'le résultat est supprimé au bout de {ttl} minutes au plus, et l’outil le supprime dès qu’il vous a été affiché ;',
              'les traitements sont enregistrés sous des identifiants aléatoires, jamais rattachés à vous, et personne ne les consulte ;',
              'votre saisie ne sert jamais à autre chose que ce que vous avez demandé : ni analyse, ni entraînement, ni partage.',
            ],
          },
        ],
      },
      {
        heading: 'Données nécessaires au fonctionnement',
        body: [
          'Pour protéger le serveur contre les abus, votre adresse IP est utilisée en mémoire pendant une minute pour limiter le nombre de requêtes. La limite gratuite de {quota} traitements serveur par jour est comptée à partir d’une empreinte de votre adresse IP mélangée à un secret qui change chaque jour : elle ne permet ni de vous identifier ni de relier un jour au suivant.',
          'Les journaux du serveur enregistrent les erreurs et les événements techniques. Ils ne contiennent jamais ce que vous avez saisi, les liens de téléchargement ni votre adresse IP.',
        ],
      },
      {
        heading: 'Cookies et stockage dans votre navigateur',
        body: [
          '{name} utilise un seul cookie, NEXT_LOCALE, et uniquement si vous choisissez une langue avec le bouton prévu à cet effet. Il mémorise ce choix pendant un an. Il est strictement fonctionnel, c’est pourquoi il n’y a pas de bandeau cookies. Aucun cookie publicitaire ni de pistage.',
          'Votre navigateur conserve aussi votre thème clair ou sombre, uniquement sur votre appareil. Vous pouvez l’effacer à tout moment depuis les réglages de votre navigateur.',
        ],
      },
      {
        heading: 'Mesure d’audience et rapports d’erreur',
        body: [
          'Nous pouvons compter les visites et l’usage des fonctions (par exemple « l’outil a été utilisé ») avec un service de mesure d’audience sans cookie, qui ne conserve pas les adresses IP et ne nous donne que des chiffres agrégés. Ce que vous saisissez dans l’outil et tout ce qui pourrait vous identifier ne sont jamais envoyés.',
          'Quand le site ou le serveur rencontre une erreur, un rapport technique (l’erreur, la page, la version du navigateur) peut être envoyé à notre service de suivi des erreurs pour que nous puissions la corriger. Ces rapports ne contiennent rien de ce que vous avez saisi ni aucune adresse IP.',
        ],
      },
      {
        heading: 'Prestataires',
        body: [
          'Ces sociétés traitent des données pour notre compte, uniquement pour fournir le service. Le tableau ci-dessous les liste avec le pays où les données sont traitées.',
        ],
        processors: true,
      },
      {
        heading: 'Base légale et vos droits',
        body: [
          'Au sens du RGPD, les traitements serveur reposent sur votre demande (c’est vous qui les lancez), et la protection contre les abus, les statistiques et les rapports d’erreur sur notre intérêt légitime à faire fonctionner un service fiable.',
          'Comme nous ne gardons ni compte ni profil, nous ne détenons en général rien qui vous identifie. Vous disposez néanmoins d’un droit d’accès, de rectification, d’effacement et d’opposition : écrivez à {email}. Vous pouvez aussi introduire une réclamation auprès de la CNIL.',
        ],
      },
      {
        heading: 'Modifications',
        body: [
          'Si cette politique change, la nouvelle version est publiée ici avec sa date. Dernière mise à jour : {updated}.',
        ],
      },
    ],
  },
  terms: {
    title: 'Conditions d’utilisation',
    description:
      'Les règles de {name} : un outil gratuit sans compte, vos droits sur vos contenus, un usage loyal du serveur et nos limites.',
    intro:
      '{name} est un outil en ligne gratuit, sans compte ni abonnement. En l’utilisant, vous acceptez ces conditions, volontairement simples.',
    sections: [
      {
        heading: 'Le service',
        body: [
          '{name} fonctionne dans votre navigateur, et certaines fonctions optionnelles utilisent notre serveur. Il est proposé gratuitement, sans inscription, sans publicité ni option payante.',
          'Les fonctions serveur sont limitées à {quota} traitements par jour et par connexion. Ce qui s’exécute dans votre navigateur n’a pas de limite.',
        ],
      },
      {
        heading: 'Vos contenus',
        body: [
          'Vous gardez tous vos droits sur ce que vous saisissez dans l’outil, et nous n’en revendiquons aucun. Il vous appartient d’avoir le droit de l’utiliser. Les résultats des traitements serveur sont supprimés comme décrit dans la politique de confidentialité, sous {ttl} minutes au plus : gardez vos propres copies.',
        ],
      },
      {
        heading: 'Usage loyal',
        body: [
          'Merci de ne pas :',
          {
            list: [
              'traiter des contenus illicites ou portant atteinte aux droits d’autrui ;',
              'contourner les limites, surcharger le serveur ou automatiser des requêtes à grande échelle ;',
              'attaquer le service, sa sécurité ou les données d’autres personnes.',
            ],
          },
          'Nous pouvons bloquer sans préavis l’accès d’une connexion qui ne respecte pas ces règles.',
        ],
      },
      {
        heading: 'Absence de garantie',
        body: [
          'Nous faisons de notre mieux pour fournir des résultats exacts et fiables, mais le service est fourni en l’état, sans garantie de disponibilité ni de résultat.',
          'Dans les limites permises par la loi, nous ne pouvons être tenus responsables des dommages indirects, pertes de données ou manques à gagner liés à l’utilisation du service. Rien dans ces conditions ne limite vos droits de consommateur.',
        ],
      },
      {
        heading: 'Open source',
        body: [
          '{name} est un projet open source personnel, sans activité commerciale, mené par un particulier et non par une entreprise. Son code source est publié sous licence MIT sur {repo} : chacun peut vérifier son fonctionnement. Le nom et le logo de {name} ne sont pas couverts par cette licence.',
        ],
      },
      {
        heading: 'Modifications et droit applicable',
        body: [
          'Ces conditions peuvent évoluer ; la version publiée ici s’applique à partir de sa date. Dernière mise à jour : {updated}. Elles sont régies par le droit français. Pour toute question, écrivez à {email}.',
        ],
      },
    ],
  },
  local: {
    privacy: {
      0: [
        'L’outil fonctionne entièrement dans votre navigateur : ce que vous tapez ou ouvrez est traité sur votre appareil et ne nous est jamais envoyé. Rien n’est téléversé, nous n’avons donc rien à conserver, consulter ou supprimer.',
        'Les fonctions qui demanderaient un serveur sont annoncées comme bientôt disponibles, et rien n’est envoyé nulle part en attendant.',
      ],
      1: [
        '{name} n’a pas de serveur qui reçoit ce que vous saisissez. Comme pour tout site web, les pages sont distribuées par notre hébergeur et son réseau, qui traitent des données techniques comme votre adresse IP uniquement pour servir les pages et les protéger contre les attaques.',
      ],
      5: [
        'Au sens du RGPD, les statistiques et les rapports d’erreur reposent sur notre intérêt légitime à faire fonctionner un service fiable. Ce que vous saisissez dans l’outil n’est jamais traité par nous.',
        'Comme nous ne gardons ni compte ni profil, nous ne détenons rien qui vous identifie. Vous disposez néanmoins d’un droit d’accès, de rectification, d’effacement et d’opposition : écrivez à {email}. Vous pouvez aussi introduire une réclamation auprès de la CNIL.',
      ],
    },
    terms: {
      0: [
        '{name} fonctionne dans votre navigateur. Il est proposé gratuitement, sans inscription, sans publicité ni option payante, et sans limite.',
        'Les fonctions qui demandent un serveur arrivent bientôt.',
      ],
      1: [
        'Vous gardez tous vos droits sur ce que vous saisissez dans l’outil, et nous n’en revendiquons aucun. Il vous appartient d’avoir le droit de l’utiliser. Vos contenus restent sur votre appareil : nous ne les recevons jamais.',
      ],
    },
  },
};

export default fr;
