import type { LegalContent } from './types.ts';

const en: LegalContent = {
  privacy: {
    title: 'Privacy policy',
    description:
      'How {name} handles your data: the tool runs on your device, optional server features delete results within an hour, one functional cookie, no tracking.',
    intro:
      '{name} has no accounts, asks for no email address and sells nothing. This page explains exactly what happens to what you enter and to the little data the service needs to run. {name} is a personal, non-commercial open-source project; its code is public at {repo}.',
    sections: [
      {
        heading: 'What you enter in the tool',
        body: [
          'The tool runs in your browser: what you type or open is processed on your device and never sent to us, unless you choose a feature that says it uses our server.',
          'When you use a server feature, your input travels over an encrypted connection to our server, is processed right away, and:',
          {
            list: [
              'the result is deleted after {ttl} minutes at most, and the tool deletes it as soon as it has been shown to you;',
              'jobs are stored under random identifiers, never linked to you, and nobody looks at them;',
              'your input is never used for anything other than what you asked for: no analysis, no training, no sharing.',
            ],
          },
        ],
      },
      {
        heading: 'Data needed to run the service',
        body: [
          'To protect the server against abuse, your IP address is used in memory for one minute to limit the number of requests. The free daily limit of {quota} server jobs is counted with a hash of your IP address mixed with a secret that changes every day, so it cannot be traced back to you or linked from one day to the next.',
          'Our server logs record errors and technical events. They never contain what you entered, download links or your IP address.',
        ],
      },
      {
        heading: 'Cookies and storage in your browser',
        body: [
          '{name} uses one cookie, NEXT_LOCALE, and only if you choose a language with the language button. It remembers that choice for one year. It is strictly functional, which is why there is no cookie banner. There are no advertising or tracking cookies.',
          'Your browser also keeps your light or dark theme on your device only. You can clear it at any time from your browser settings.',
        ],
      },
      {
        heading: 'Audience measurement and error reports',
        body: [
          'We may count page visits and the use of features (for example “the tool was used”) with an analytics service that uses no cookies, does not store IP addresses and gives us only aggregated numbers. What you enter in the tool and anything that could identify you are never sent.',
          'When the site or the server hits an error, a technical report (the error, the page, the browser version) may be sent to our error monitoring service so we can fix it. These reports contain nothing you entered and no IP address.',
        ],
      },
      {
        heading: 'Service providers',
        body: [
          'These companies process data on our behalf, only to provide the service. The table below lists them with the country where the data is processed.',
        ],
        processors: true,
      },
      {
        heading: 'Legal basis and your rights',
        body: [
          'Under the GDPR, server jobs are based on your request (you start them), and abuse protection, statistics and error reports on our legitimate interest in running a reliable service.',
          'Since we keep no account and no personal profile, we usually hold nothing that identifies you. You still have the right to access, correct or erase your data, and to object to its processing: write to {email}. You can also lodge a complaint with your data protection authority (in France, the CNIL).',
        ],
      },
      {
        heading: 'Changes',
        body: [
          'If this policy changes, the new version is published here with its date. Last update: {updated}.',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms of use',
    description:
      'The rules for using {name}: a free tool with no account, your rights over your content, fair use of the server and our limits.',
    intro:
      '{name} is a free online tool, without account or subscription. By using it, you accept these simple terms.',
    sections: [
      {
        heading: 'The service',
        body: [
          '{name} runs in your browser, and some optional features use our server. It is offered free of charge, without registration, advertising or paid options.',
          'Server features are limited to {quota} jobs per day per connection. What runs in your browser has no limit.',
        ],
      },
      {
        heading: 'Your content',
        body: [
          'You keep every right over what you enter in the tool, and we claim none. You are responsible for having the right to use it. Results of server jobs are deleted as described in the privacy policy, within {ttl} minutes at most: keep your own copies.',
        ],
      },
      {
        heading: 'Fair use',
        body: [
          'Please do not:',
          {
            list: [
              'process content that is illegal or infringes someone else’s rights;',
              'try to get around the limits, overload the server or automate requests at scale;',
              'attack the service, its security or other people’s data.',
            ],
          },
          'We may block access from a connection that breaks these rules, without notice.',
        ],
      },
      {
        heading: 'No warranty',
        body: [
          'We do our best to give accurate and reliable results, but the service is provided as it is, without any warranty of availability or results.',
          'To the extent permitted by law, we cannot be held liable for indirect damage, loss of data or loss of profit resulting from the use of the service. Nothing in these terms limits the rights you have as a consumer.',
        ],
      },
      {
        heading: 'Open source',
        body: [
          '{name} is a personal, non-commercial open-source project, run by a private individual rather than a company. Its source code is published under the MIT license at {repo}: anyone can read how it works. The name and logo of {name} are not covered by that license.',
        ],
      },
      {
        heading: 'Changes and applicable law',
        body: [
          'These terms may change; the version published here applies from its date. Last update: {updated}. They are governed by French law. For any question, write to {email}.',
        ],
      },
    ],
  },
  local: {
    privacy: {
      0: [
        'The tool runs entirely in your browser: what you type or open is processed on your device and never sent to us. Nothing is uploaded, so there is nothing for us to store, look at or delete.',
        'Features that would need a server are announced as coming soon, and nothing is sent anywhere in the meantime.',
      ],
      1: [
        '{name} has no server that receives what you enter. Like any website, the pages are delivered by our host and its network, which process technical data such as your IP address only to serve the pages and protect them against attacks.',
      ],
      5: [
        'Under the GDPR, statistics and error reports are based on our legitimate interest in running a reliable service. What you enter in the tool is never processed by us.',
        'Since we keep no account and no personal profile, we hold nothing that identifies you. You still have the right to access, correct or erase your data, and to object to its processing: write to {email}. You can also lodge a complaint with your data protection authority (in France, the CNIL).',
      ],
    },
    terms: {
      0: [
        '{name} runs in your browser. It is offered free of charge, without registration, advertising or paid options, and without limits.',
        'Features that need a server are coming soon.',
      ],
      1: [
        'You keep every right over what you enter in the tool, and we claim none. You are responsible for having the right to use it. Your content stays on your device: we never receive it.',
      ],
    },
  },
};

export default en;
