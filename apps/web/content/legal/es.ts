import type { LegalContent } from './types.ts';

const es: LegalContent = {
  privacy: {
    title: 'Política de privacidad',
    description:
      'Qué hace {name} con tus datos: la herramienta funciona en tu dispositivo, lo enviado al servidor se borra en una hora, una cookie funcional, sin rastreo.',
    intro:
      '{name} no tiene cuentas, no pide ningún correo electrónico y no vende nada. Esta página explica exactamente qué ocurre con lo que introduces y con los pocos datos que el servicio necesita para funcionar. {name} es un proyecto de código abierto personal y sin ánimo de lucro; su código es público en {repo}.',
    sections: [
      {
        heading: 'Lo que introduces en la herramienta',
        body: [
          'La herramienta funciona en tu navegador: lo que escribes o abres se procesa en tu dispositivo y nunca se nos envía, salvo que elijas una función que indique que usa nuestro servidor.',
          'Cuando usas una función de servidor, lo que introduces viaja por una conexión cifrada hasta nuestro servidor, se procesa al momento y:',
          {
            list: [
              'el resultado se borra en {ttl} minutos como máximo, y la herramienta lo borra en cuanto te lo ha mostrado;',
              'los trabajos se guardan con identificadores aleatorios, nunca vinculados a ti, y nadie los mira;',
              'lo que introduces solo se usa para lo que pediste: ni análisis, ni entrenamiento, ni cesión.',
            ],
          },
        ],
      },
      {
        heading: 'Datos necesarios para el servicio',
        body: [
          'Para proteger el servidor frente a abusos, tu dirección IP se usa en memoria durante un minuto para limitar el número de peticiones. El límite gratuito de {quota} trabajos de servidor al día se cuenta con un hash de tu IP mezclado con un secreto que cambia cada día, así que no permite identificarte ni enlazar un día con otro.',
          'Los registros del servidor anotan errores y eventos técnicos. Nunca contienen lo que introdujiste, enlaces de descarga ni tu dirección IP.',
        ],
      },
      {
        heading: 'Cookies y almacenamiento en tu navegador',
        body: [
          '{name} usa una sola cookie, NEXT_LOCALE, y solo si eliges un idioma con el botón de idioma. Recuerda esa elección durante un año. Es estrictamente funcional, por eso no hay banner de cookies. No hay cookies publicitarias ni de rastreo.',
          'Tu navegador también guarda tu tema claro u oscuro, solo en tu dispositivo. Puedes borrarlo cuando quieras desde los ajustes del navegador.',
        ],
      },
      {
        heading: 'Medición de audiencia e informes de errores',
        body: [
          'Podemos contar visitas y el uso de funciones (por ejemplo «se usó la herramienta») con un servicio de analítica sin cookies, que no guarda direcciones IP y solo nos da cifras agregadas. Lo que introduces en la herramienta y cualquier dato que pueda identificarte nunca se envían.',
          'Cuando el sitio o el servidor encuentra un error, se puede enviar un informe técnico (el error, la página, la versión del navegador) a nuestro servicio de seguimiento de errores para poder corregirlo. Estos informes no contienen nada de lo que introdujiste ni direcciones IP.',
        ],
      },
      {
        heading: 'Proveedores',
        body: [
          'Estas empresas tratan datos por cuenta nuestra, solo para prestar el servicio. La tabla siguiente los enumera con el país donde se tratan los datos.',
        ],
        processors: true,
      },
      {
        heading: 'Base legal y tus derechos',
        body: [
          'Según el RGPD, los trabajos de servidor se basan en tu solicitud (los inicias tú), y la protección frente a abusos, las estadísticas y los informes de errores en nuestro interés legítimo en ofrecer un servicio fiable.',
          'Como no guardamos cuentas ni perfiles, normalmente no tenemos nada que te identifique. Aun así tienes derecho de acceso, rectificación, supresión y oposición: escribe a {email}. También puedes reclamar ante tu autoridad de protección de datos (en Francia, la CNIL).',
        ],
      },
      {
        heading: 'Cambios',
        body: [
          'Si esta política cambia, la nueva versión se publica aquí con su fecha. Última actualización: {updated}.',
        ],
      },
    ],
  },
  terms: {
    title: 'Condiciones de uso',
    description:
      'Las reglas de {name}: una herramienta gratuita sin cuenta, tus derechos sobre tus contenidos, un uso justo del servidor y nuestros límites.',
    intro:
      '{name} es una herramienta en línea gratuita, sin cuenta ni suscripción. Al usarla aceptas estas condiciones, que hemos querido que sean sencillas.',
    sections: [
      {
        heading: 'El servicio',
        body: [
          '{name} funciona en tu navegador, y algunas funciones opcionales usan nuestro servidor. Es gratuito, sin registro, sin publicidad ni opciones de pago.',
          'Las funciones de servidor están limitadas a {quota} trabajos al día por conexión. Lo que se ejecuta en tu navegador no tiene límite.',
        ],
      },
      {
        heading: 'Tus contenidos',
        body: [
          'Conservas todos los derechos sobre lo que introduces en la herramienta y no reclamamos ninguno. Eres responsable de tener derecho a usarlo. Los resultados de los trabajos de servidor se borran como describe la política de privacidad, en {ttl} minutos como máximo: guarda tus propias copias.',
        ],
      },
      {
        heading: 'Uso justo',
        body: [
          'Por favor, no:',
          {
            list: [
              'proceses contenido ilegal o que vulnere derechos de terceros;',
              'intentes saltarte los límites, sobrecargar el servidor o automatizar peticiones a gran escala;',
              'ataques el servicio, su seguridad o los datos de otras personas.',
            ],
          },
          'Podemos bloquear sin aviso el acceso de una conexión que incumpla estas reglas.',
        ],
      },
      {
        heading: 'Sin garantía',
        body: [
          'Hacemos lo posible por dar resultados exactos y fiables, pero el servicio se ofrece tal cual, sin garantía de disponibilidad ni de resultados.',
          'En la medida en que lo permita la ley, no respondemos de daños indirectos, pérdidas de datos o lucro cesante derivados del uso del servicio. Nada en estas condiciones limita tus derechos como consumidor.',
        ],
      },
      {
        heading: 'Código abierto',
        body: [
          '{name} es un proyecto de código abierto personal y sin ánimo de lucro, llevado por un particular y no por una empresa. Su código fuente se publica con licencia MIT en {repo}: cualquiera puede ver cómo funciona. El nombre y el logotipo de {name} no están cubiertos por esa licencia.',
        ],
      },
      {
        heading: 'Cambios y ley aplicable',
        body: [
          'Estas condiciones pueden cambiar; la versión publicada aquí se aplica desde su fecha. Última actualización: {updated}. Se rigen por la ley francesa. Para cualquier pregunta, escribe a {email}.',
        ],
      },
    ],
  },
  local: {
    privacy: {
      0: [
        'La herramienta funciona por completo en tu navegador: lo que escribes o abres se procesa en tu dispositivo y nunca se nos envía. No se sube nada, así que no tenemos nada que guardar, mirar ni borrar.',
        'Las funciones que necesitarían un servidor se anuncian como próximamente, y mientras tanto no se envía nada a ningún sitio.',
      ],
      1: [
        '{name} no tiene ningún servidor que reciba lo que introduces. Como cualquier sitio web, las páginas las entrega nuestro proveedor de alojamiento y su red, que tratan datos técnicos como tu dirección IP solo para servir las páginas y protegerlas de ataques.',
      ],
      5: [
        'Según el RGPD, las estadísticas y los informes de errores se basan en nuestro interés legítimo en ofrecer un servicio fiable. Nunca tratamos lo que introduces en la herramienta.',
        'Como no guardamos cuentas ni perfiles, no tenemos nada que te identifique. Aun así tienes derecho de acceso, rectificación, supresión y oposición: escribe a {email}. También puedes reclamar ante tu autoridad de protección de datos (en Francia, la CNIL).',
      ],
    },
    terms: {
      0: [
        '{name} funciona en tu navegador. Es gratuito, sin registro, sin publicidad ni opciones de pago, y sin límites.',
        'Las funciones que necesitan un servidor llegarán pronto.',
      ],
      1: [
        'Conservas todos los derechos sobre lo que introduces en la herramienta y no reclamamos ninguno. Eres responsable de tener derecho a usarlo. Tus contenidos se quedan en tu dispositivo: nunca los recibimos.',
      ],
    },
  },
};

export default es;
