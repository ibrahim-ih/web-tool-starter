import type { LegalContent } from './types.ts';

const de: LegalContent = {
  privacy: {
    title: 'Datenschutzerklärung',
    description:
      'Was {name} mit deinen Daten macht: Das Tool läuft auf deinem Gerät, Serverfunktionen löschen Ergebnisse nach einer Stunde, ein Cookie, kein Tracking.',
    intro:
      '{name} hat keine Konten, fragt nach keiner E-Mail-Adresse und verkauft nichts. Hier steht genau, was mit deinen Eingaben geschieht und welche wenigen Daten der Dienst zum Betrieb braucht. {name} ist ein privates, nicht kommerzielles Open-Source-Projekt; der Code ist öffentlich unter {repo}.',
    sections: [
      {
        heading: 'Was du in das Tool eingibst',
        body: [
          'Das Tool läuft in deinem Browser: Was du eintippst oder öffnest, wird auf deinem Gerät verarbeitet und nie an uns gesendet – außer du wählst eine Funktion, die ausdrücklich unseren Server nutzt.',
          'Nutzt du eine Serverfunktion, wird deine Eingabe über eine verschlüsselte Verbindung an unseren Server übertragen, sofort verarbeitet, und:',
          {
            list: [
              'das Ergebnis wird spätestens nach {ttl} Minuten gelöscht, und das Tool löscht es, sobald es dir angezeigt wurde;',
              'Aufträge werden unter zufälligen Kennungen gespeichert, nie mit dir verknüpft, und niemand sieht sie sich an;',
              'deine Eingabe wird nur für das verwendet, worum du gebeten hast: keine Analyse, kein Training, keine Weitergabe.',
            ],
          },
        ],
      },
      {
        heading: 'Daten für den Betrieb des Dienstes',
        body: [
          'Zum Schutz des Servers vor Missbrauch wird deine IP-Adresse eine Minute lang im Arbeitsspeicher genutzt, um die Zahl der Anfragen zu begrenzen. Das kostenlose Tageslimit von {quota} Serveraufträgen wird über einen Hash deiner IP-Adresse gezählt, gemischt mit einem täglich wechselnden Geheimnis: Er lässt sich weder dir zuordnen noch von einem Tag zum nächsten verknüpfen.',
          'Unsere Serverprotokolle erfassen Fehler und technische Ereignisse. Sie enthalten nie deine Eingaben, Download-Links oder deine IP-Adresse.',
        ],
      },
      {
        heading: 'Cookies und Speicher in deinem Browser',
        body: [
          '{name} verwendet ein einziges Cookie, NEXT_LOCALE, und auch nur, wenn du über die Sprachauswahl eine Sprache wählst. Es merkt sich diese Wahl ein Jahr lang. Es ist rein funktional, deshalb gibt es kein Cookie-Banner. Es gibt keine Werbe- oder Tracking-Cookies.',
          'Dein Browser speichert außerdem dein helles oder dunkles Design, nur auf deinem Gerät. Du kannst es jederzeit in den Browsereinstellungen löschen.',
        ],
      },
      {
        heading: 'Reichweitenmessung und Fehlerberichte',
        body: [
          'Wir können Seitenaufrufe und die Nutzung von Funktionen (zum Beispiel „das Tool wurde verwendet“) mit einem Analysedienst zählen, der keine Cookies setzt, keine IP-Adressen speichert und uns nur zusammengefasste Zahlen liefert. Deine Eingaben und alles, was dich identifizieren könnte, werden nie übertragen.',
          'Tritt auf der Website oder dem Server ein Fehler auf, kann ein technischer Bericht (Fehler, Seite, Browserversion) an unseren Dienst zur Fehlerüberwachung gesendet werden, damit wir ihn beheben können. Diese Berichte enthalten nichts von deinen Eingaben und keine IP-Adresse.',
        ],
      },
      {
        heading: 'Dienstleister',
        body: [
          'Diese Unternehmen verarbeiten Daten in unserem Auftrag, nur um den Dienst bereitzustellen. Die Tabelle nennt sie mit dem Land, in dem die Daten verarbeitet werden.',
        ],
        processors: true,
      },
      {
        heading: 'Rechtsgrundlage und deine Rechte',
        body: [
          'Nach der DSGVO beruhen Serveraufträge auf deiner Anfrage (du startest sie), Missbrauchsschutz, Statistiken und Fehlerberichte auf unserem berechtigten Interesse an einem zuverlässigen Dienst.',
          'Da wir weder Konten noch Profile führen, haben wir in der Regel nichts, was dich identifiziert. Du hast dennoch das Recht auf Auskunft, Berichtigung, Löschung und Widerspruch: Schreib an {email}. Du kannst dich auch bei deiner Datenschutzbehörde beschweren (in Frankreich bei der CNIL).',
        ],
      },
      {
        heading: 'Änderungen',
        body: [
          'Ändert sich diese Erklärung, wird die neue Fassung hier mit Datum veröffentlicht. Letzte Aktualisierung: {updated}.',
        ],
      },
    ],
  },
  terms: {
    title: 'Nutzungsbedingungen',
    description:
      'Die Regeln für {name}: ein kostenloses Tool ohne Konto, deine Rechte an deinen Inhalten, faire Nutzung des Servers und unsere Grenzen.',
    intro:
      '{name} ist ein kostenloses Online-Tool ohne Konto und ohne Abo. Wenn du es nutzt, akzeptierst du diese bewusst einfach gehaltenen Bedingungen.',
    sections: [
      {
        heading: 'Der Dienst',
        body: [
          '{name} läuft in deinem Browser, einige optionale Funktionen nutzen unseren Server. Der Dienst ist kostenlos, ohne Registrierung, ohne Werbung und ohne kostenpflichtige Optionen.',
          'Serverfunktionen sind auf {quota} Aufträge pro Tag und Verbindung begrenzt. Was in deinem Browser läuft, ist unbegrenzt.',
        ],
      },
      {
        heading: 'Deine Inhalte',
        body: [
          'Alle Rechte an deinen Eingaben bleiben bei dir, wir beanspruchen keine. Du bist dafür verantwortlich, sie verwenden zu dürfen. Ergebnisse von Serveraufträgen werden wie in der Datenschutzerklärung beschrieben spätestens nach {ttl} Minuten gelöscht: Behalte eigene Kopien.',
        ],
      },
      {
        heading: 'Faire Nutzung',
        body: [
          'Bitte nicht:',
          {
            list: [
              'rechtswidrige oder fremde Rechte verletzende Inhalte verarbeiten;',
              'die Grenzen umgehen, den Server überlasten oder Anfragen massenhaft automatisieren;',
              'den Dienst, seine Sicherheit oder die Daten anderer angreifen.',
            ],
          },
          'Wir können den Zugang einer Verbindung, die gegen diese Regeln verstößt, ohne Vorwarnung sperren.',
        ],
      },
      {
        heading: 'Keine Gewährleistung',
        body: [
          'Wir geben unser Bestes für genaue und zuverlässige Ergebnisse, aber der Dienst wird so bereitgestellt, wie er ist, ohne Gewähr für Verfügbarkeit oder Ergebnisse.',
          'Soweit gesetzlich zulässig, haften wir nicht für mittelbare Schäden, Datenverluste oder entgangenen Gewinn aus der Nutzung des Dienstes. Deine Rechte als Verbraucher bleiben von diesen Bedingungen unberührt.',
        ],
      },
      {
        heading: 'Open Source',
        body: [
          '{name} ist ein privates, nicht kommerzielles Open-Source-Projekt einer Privatperson, keines Unternehmens. Der Quellcode ist unter der MIT-Lizenz unter {repo} veröffentlicht: Jeder kann nachlesen, wie er funktioniert. Name und Logo von {name} fallen nicht unter diese Lizenz.',
        ],
      },
      {
        heading: 'Änderungen und anwendbares Recht',
        body: [
          'Diese Bedingungen können sich ändern; es gilt die hier veröffentlichte Fassung ab ihrem Datum. Letzte Aktualisierung: {updated}. Es gilt französisches Recht. Bei Fragen schreib an {email}.',
        ],
      },
    ],
  },
  local: {
    privacy: {
      0: [
        'Das Tool läuft vollständig in deinem Browser: Was du eintippst oder öffnest, wird auf deinem Gerät verarbeitet und nie an uns gesendet. Es wird nichts hochgeladen, also gibt es für uns nichts zu speichern, anzusehen oder zu löschen.',
        'Funktionen, die einen Server bräuchten, sind als „bald verfügbar“ angekündigt, und bis dahin wird nirgendwohin etwas gesendet.',
      ],
      1: [
        '{name} hat keinen Server, der deine Eingaben empfängt. Wie bei jeder Website werden die Seiten von unserem Hoster und seinem Netzwerk ausgeliefert, die technische Daten wie deine IP-Adresse nur verarbeiten, um die Seiten auszuliefern und vor Angriffen zu schützen.',
      ],
      5: [
        'Nach der DSGVO beruhen Statistiken und Fehlerberichte auf unserem berechtigten Interesse an einem zuverlässigen Dienst. Deine Eingaben im Tool verarbeiten wir nie.',
        'Da wir weder Konten noch Profile führen, haben wir nichts, was dich identifiziert. Du hast dennoch das Recht auf Auskunft, Berichtigung, Löschung und Widerspruch: Schreib an {email}. Du kannst dich auch bei deiner Datenschutzbehörde beschweren (in Frankreich bei der CNIL).',
      ],
    },
    terms: {
      0: [
        '{name} läuft in deinem Browser. Der Dienst ist kostenlos, ohne Registrierung, ohne Werbung, ohne kostenpflichtige Optionen und ohne Limit.',
        'Funktionen, die einen Server brauchen, folgen bald.',
      ],
      1: [
        'Alle Rechte an deinen Eingaben bleiben bei dir, wir beanspruchen keine. Du bist dafür verantwortlich, sie verwenden zu dürfen. Deine Inhalte bleiben auf deinem Gerät: Wir erhalten sie nie.',
      ],
    },
  },
};

export default de;
