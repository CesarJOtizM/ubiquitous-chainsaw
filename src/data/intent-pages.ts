/**
 * Single source for the bilingual intent (guide) pages. One record drives the
 * real HTML routes, the generated /info/<slug>.md endpoints and llms.txt.
 *
 * Only the UNIQUE prose lives here (lead, what-it-is, who-for, what-is-included).
 * The Prices / Turnaround / Where sections are generated from src/lib/price-text.ts
 * so numbers and the "current as of ..." date never drift or go stale.
 *
 * Prose is the page voice, in the first person. Prices and dates stay in src/lib/price-text.ts.
 */
import { withPriceTokens } from '../lib/price-text';
import { intentSlugs, intentTopics, type IntentTopic, type Lang } from '../i18n/paths';

export type PriceVariant = 'bullets' | 'bulletsSuggested' | 'summaryHow';
export type WhereVariant = 'studio' | 'colombia';

/** Catalog photo, `/img/<line>/<nn>.jpg`. Width and height are the upright original's. */
interface PhotoFile {
  src: string;
  width: number;
  height: number;
}

export interface IntentPhoto extends PhotoFile {
  alt: string;
  caption?: string;
}

export interface IntentEntry {
  /** On a Spanish-only page (`altSlug: null`), the topic it belongs to. */
  topic: IntentTopic;
  lang: Lang;
  /** Route slug in this language, e.g. 'retratos-de-mascotas'. */
  slug: string;
  /** Route slug in the other language (for reciprocal hreflang). Null: Spanish-only page. */
  altSlug: string | null;
  /** Singular animal noun in this language, fed to the price helpers. */
  noun: string;
  priceVariant: PriceVariant;
  whereVariant: WhereVariant;
  /** Short label used by footer links, related links and llms.txt. */
  linkLabel: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  lead: string;
  /** Skip the "painted by" sentence the template appends to the lead. */
  omitMaker?: boolean;
  /** Short answer with price and turnaround, shown after the lead under "En resumen" / "In short". */
  summary?: string;
  whatItIs: string;
  whoFor: string;
  included: string[];
  /** When true, `included` is an ordered (numbered) list. */
  includedOrdered?: boolean;
  /** Trailing note paragraph after the included list (used by the `how` topic). */
  includedNote?: string;
  /** Extra sections unique to this page. Headings are real search questions. */
  sections?: IntentSection[];
  /** Finished pieces shown after the first section. */
  photos?: IntentPhoto[];
  /** Related topic keys for internal links. */
  related: IntentTopic[];
}

export interface IntentSection {
  heading: string;
  paragraphs: string[];
  links?: { href: string; label: string }[];
}

type Content = Pick<
  IntentEntry,
  | 'linkLabel'
  | 'h1'
  | 'metaTitle'
  | 'metaDescription'
  | 'lead'
  | 'summary'
  | 'whatItIs'
  | 'whoFor'
  | 'included'
  | 'includedOrdered'
  | 'includedNote'
  | 'sections'
>;

interface TopicConfig {
  noun: Record<Lang, string>;
  priceVariant: PriceVariant;
  whereVariant: WhereVariant;
  related: IntentTopic[];
  photos?: (PhotoFile & { alt: Record<Lang, string>; caption?: Record<Lang, string> })[];
  content: Record<Lang, Content>;
}

const topicConfig: Record<IntentTopic, TopicConfig> = {
  pets: {
    noun: { es: 'mascota', en: 'pet' },
    priceVariant: 'bulletsSuggested',
    whereVariant: 'studio',
    related: ['dogs', 'cats', 'memorial'],
    photos: [
      {
        src: '/img/cuadros-mascotas/13.jpg',
        width: 768,
        height: 1024,
        alt: {
          es: 'Lienzo en un caballete pequeño con una gata tricolor y tres perros pintados en acrílico, cada uno con su nombre, sobre fondo lila y azul',
          en: 'Canvas on a small easel with a calico cat and three dogs painted in acrylic, each with its name, on a lilac and blue background',
        },
        caption: {
          es: 'Una gata y tres perros en un solo lienzo.',
          en: 'One cat and three dogs on a single canvas.',
        },
      },
      {
        src: '/img/cuadros-mascotas/11.jpg',
        width: 960,
        height: 1280,
        alt: {
          es: 'Lienzo con la gata Princesa y el perro Coco pintados en acrílico, junto a las fotos reales de cada uno',
          en: 'Canvas with Princesa the cat and Coco the dog painted in acrylic, next to the real photo of each one',
        },
        caption: { es: 'Princesa y Coco, junto a sus fotos.', en: 'Princesa and Coco, next to their photos.' },
      },
    ],
    content: {
      es: {
        linkLabel: 'Cuadros de mascotas',
        h1: 'Pinto cuadros y retratos de mascotas personalizados, a mano y desde tu foto',
        metaTitle: 'Cuadros de mascotas personalizados desde {canvas-12x18} | Sac_Artx',
        metaDescription:
          'Cuadros de tu mascota pintados a mano en acrílico desde tu foto: perro, gato u otra. Boceto antes de pintar y envío a Bogotá, Medellín, Cali y toda Colombia.',
        lead: 'Me mandas la foto y pinto a tu mascota a mano en acrílico. Perro, gato, loro, conejo, caballo, hámster, paloma o la que sea: la pinto desde tu foto.',
        omitMaker: true,
        summary:
          'Un cuadro de tu mascota pintado a mano en acrílico cuesta desde {canvas-12x18} en lienzo de 12×18 cm, con 1 mascota, y desde {base-10x15} en base acrílica. Pinto perros, gatos, loros, conejos, caballos, hámsters y palomas desde tu foto. El plazo es de 15 a 20 días hábiles desde el primer abono, con envío a toda Colombia.',
        whatItIs:
          'La pinto sobre lienzo o sobre base de acrílico (metacrilato). Me escribes por WhatsApp con la foto y, antes de pintar, te mando un boceto. Los cambios del boceto no se cobran.',
        whoFor:
          'Para ti, si quieres el retrato de tu mascota, regalarlo o tenerlo cerca. También pinto a quienes ya no están, con las fotos que todavía guardas.',
        included: [
          'Retrato pintado a mano en acrílico sobre lienzo o base acrílica, desde tu foto.',
          'Boceto por WhatsApp antes de pintar.',
          'Los cambios del boceto no se cobran.',
          'Una foto del trabajo terminado, antes de enviarlo.',
          'Embalaje y número de seguimiento dentro de Colombia.',
        ],
        sections: [
          {
            heading: '¿Lienzo o base acrílica para el retrato de tu mascota?',
            paragraphs: [
              'El lienzo es acrílico sobre tela. El de 12×18 cm cuesta {canvas-12x18} por 1 mascota. Siguen 20×25 cm ({canvas-20x25}), 28×35 cm ({canvas-28x35}), 40×50 cm ({canvas-40x50}) y el corazón de 20×20 cm ({canvas-heart-20x20}).',
              'La base es metacrilato con resina, efecto vidrio, y el nombre en la madera. Mide 10×15 cm ({base-10x15}) o 12×18 cm ({base-12x18}) e incluye un llavero corazón. La funda de celular con la mascota cuesta {case-pet}. Una mascota adicional suma {extra-canvas-min} a {extra-canvas-max} en el cuadro, {extra-base} en la base y {extra-case} en la funda.',
            ],
            links: [
              { href: '/producto/cuadros-en-acrilico/', label: 'Cuadros en acrílico' },
              { href: '/producto/bases-acrilicas/', label: 'Bases acrílicas' },
              {
                href: '/blog/retrato-mascota-acrilico-vs-digital/',
                label: 'Retrato en acrílico o digital: cuál elegir',
              },
              {
                href: '/blog/convertir-foto-de-mascota-en-obra-de-arte/',
                label: '5 razones para convertir su foto en arte',
              },
              {
                href: '/regalos-para-amantes-de-mascotas/',
                label: 'Regalos personalizados para dueños de mascotas',
              },
            ],
          },
          {
            heading: '¿Qué animales pinto además de perro y gato?',
            paragraphs: [
              'Pinto loro, conejo, caballo, hámster, paloma y cualquier animal del que tengas una foto de la cara. Los ojos y las orejas salen de esa toma. Perro y gato tienen guía propia, con piezas reales del catálogo.',
            ],
            links: [
              { href: '/blog/como-pinto-el-retrato-de-tu-perro/', label: 'Cómo pinto un retrato de perro' },
              { href: '/blog/como-pinto-el-retrato-de-tu-gato/', label: 'Cómo pinto un retrato de gato' },
            ],
          },
          {
            heading: '¿Envías cuadros de mascotas personalizados a toda Colombia?',
            paragraphs: [
              'Sí. Todo el encargo se hace por WhatsApp, así que no importa en qué ciudad vivas: Bogotá, Medellín, Cali, Barranquilla, Bucaramanga, Cartagena, Pereira o un municipio pequeño. Me mandas la foto, apruebas el boceto y te envío el cuadro terminado.',
              'Lo despacho con transportadoras aliadas, con embalaje seguro y número de seguimiento. El envío va contra entrega: lo pagas a la transportadora cuando llega a tu casa, y el valor depende de la ciudad.',
            ],
          },
        ],
      },
      en: {
        linkLabel: 'Pet portraits',
        h1: 'I paint pet portraits by hand in acrylic, from your photo',
        metaTitle: 'Custom acrylic pet portraits from your photo | Sac_Artx',
        metaDescription:
          'I paint your pet by hand in acrylic, from your photo: dog, cat, or another. A sketch before I paint, and shipping across Colombia.',
        lead: 'Send me the photo and I paint your pet by hand in acrylic. Dog, cat, parrot, rabbit, horse, hamster, pigeon, or whichever is yours: I paint it from your photo.',
        whatItIs:
          'I paint it on canvas or on an acrylic (methacrylate) base. You message me on WhatsApp with the photo, and before I paint I send a sketch. Sketch changes are free.',
        whoFor:
          'For you, if you want a portrait of your pet, a gift, or to keep them close. I also paint pets who are no longer here, from the photos you still have.',
        included: [
          'A portrait painted by hand in acrylic on canvas or an acrylic base, from your photo.',
          'A WhatsApp sketch before I paint.',
          'Sketch changes are free.',
          'A photo of the finished piece before I ship it.',
          'Packaging and a tracking number within Colombia.',
        ],
        sections: [
          {
            heading: 'Canvas or an acrylic base for your pet’s portrait?',
            paragraphs: [
              'The canvas is acrylic on cloth. The 12×18 cm size is {canvas-12x18} for 1 pet. Then 20×25 cm ({canvas-20x25}), 28×35 cm ({canvas-28x35}), 40×50 cm ({canvas-40x50}), and the 20×20 cm heart ({canvas-heart-20x20}).',
              'The base is methacrylate with resin, a glass effect, and the name on the wood. It is 10×15 cm ({base-10x15}) or 12×18 cm ({base-12x18}) and includes a heart keychain. A phone case with the pet is {case-pet}. An extra pet adds {extra-canvas-to} on a canvas, {extra-base} on a base, and {extra-case} on a case.',
            ],
            links: [
              { href: '/en/product/acrylic-paintings/', label: 'Acrylic paintings' },
              { href: '/en/product/acrylic-bases/', label: 'Acrylic bases' },
              {
                href: '/en/product/custom-phone-cases/',
                label: 'Hand-painted phone cases with your pet',
              },
            ],
          },
          {
            heading: 'Which animals do I paint besides dogs and cats?',
            paragraphs: [
              'I paint parrots, rabbits, horses, hamsters, pigeons, and any animal you have a face photo of. The eyes and the ears come from that shot. Dogs and cats each have their own guide, with real pieces from the catalog.',
            ],
            links: [
              { href: '/en/blog/how-i-paint-your-dog-portrait/', label: 'How I paint a dog portrait' },
              { href: '/en/blog/how-i-paint-your-cat-portrait/', label: 'How I paint a cat portrait' },
            ],
          },
        ],
      },
    },
  },
  dogs: {
    noun: { es: 'perro', en: 'dog' },
    priceVariant: 'bullets',
    whereVariant: 'studio',
    related: ['cats', 'pets', 'memorial'],
    photos: [
      {
        src: '/img/cuadros-mascotas/01.jpg',
        width: 3024,
        height: 4032,
        alt: {
          es: 'Cuadro en acrílico sobre lienzo de Toby, un perro café de hocico negro, echado sobre fondo azul con su nombre arriba',
          en: 'Acrylic on canvas of Toby, a brown dog with a black muzzle, lying down on a blue background with his name above',
        },
        caption: { es: 'Toby, en lienzo.', en: 'Toby, on canvas.' },
      },
      {
        src: '/img/bases-acrilicas/13.jpg',
        width: 960,
        height: 1280,
        alt: {
          es: 'Base acrílica con los perros Mia y Azul, negros con marcas café, pintados sobre corazones lila y azul y con sus nombres en la madera',
          en: 'Acrylic base with the dogs Mia and Azul, black with tan markings, painted over lilac and blue hearts, their names on the wood',
        },
        caption: { es: 'Mia y Azul, juntos en una base.', en: 'Mia and Azul, together on one base.' },
      },
    ],
    content: {
      es: {
        linkLabel: 'Cuadros de perros',
        h1: 'Cuadros de perros personalizados, pintados a mano en acrílico',
        metaTitle: 'Cuadros de perros personalizados, envío a Bogotá | Sac_Artx',
        metaDescription:
          'Cuadros de perros personalizados pintados a mano en acrílico, desde tu foto. Envío a Bogotá y toda Colombia, boceto sin costo y lienzos desde {canvas-12x18}.',
        lead: 'Me mandas la foto de tu perro y lo pinto a mano en acrílico. Sirve cualquier raza o mestizo, un solo perro o varios en la misma pieza, con envío a Bogotá y a toda Colombia.',
        whatItIs:
          'Lo pinto sobre lienzo o sobre base de acrílico (metacrilato). En la base, el nombre va en la madera. Antes de pintar te mando un boceto por WhatsApp y los cambios de ese boceto no se cobran.',
        whoFor:
          'Para ti, si quieres el retrato de tu perro, regalárselo a alguien o tener cerca a uno que ya no está. En una misma base caben dos: Mia y Azul van juntos, y en la de Fionita hay dos perros negros, uno con alas de ángel.',
        included: [
          'Retrato de tu perro pintado a mano en acrílico sobre lienzo o base acrílica, desde tu foto.',
          'Boceto por WhatsApp antes de pintar. Los cambios del boceto no se cobran.',
          'El nombre en la madera, cuando la pieza es una base.',
          'Una foto del trabajo terminado, antes de enviarlo.',
          'Embalaje y número de seguimiento dentro de Colombia.',
        ],
        sections: [
          {
            heading: '¿Qué foto necesito para pintar a mi perro?',
            paragraphs: [
              'La foto tiene que dejar ver los ojos, el hocico y la forma de las orejas, con luz de día. Si el perro sale muy lejos o la toma está borrosa, no alcanzo el pelaje ni la expresión. Acércate y, si en la primera se pierde la cara, manda una segunda.',
              'Si van dos perros en la misma pieza, necesito la cara de cada uno. No hace falta que salgan juntos: puedo unir tomas distintas. Así están Mia y Azul en una base, y los dos perros de Fionita en otra.',
            ],
            links: [
              {
                href: '/blog/como-elegir-la-mejor-foto-mascota/',
                label: 'Guía para elegir la foto',
              },
              {
                href: '/blog/como-pinto-el-retrato-de-tu-perro/',
                label: 'Cómo pinto un retrato de perro, con fotos',
              },
            ],
          },
          {
            heading: '¿Se puede pintar a un perro que ya no está?',
            paragraphs: [
              'Sí. Uso las fotos que todavía guardas, aunque no sean recientes. En la base de Fionita uno de los dos perros lleva alas de ángel y el nombre queda en la madera. El proceso es el mismo que cuando tu perro sigue en casa: foto, boceto y después la pintura.',
            ],
          },
          {
            heading: '¿Puedo encargar el cuadro de mi perro desde Bogotá, Medellín, Cali o Barranquilla?',
            paragraphs: [
              'Sí, desde Bogotá o cualquier otra ciudad o municipio de Colombia. No necesitas venir a ningún lado: la foto, el boceto y los ajustes van por WhatsApp. Cuando el cuadro de tu perro está listo, te mando una foto y lo despacho con una transportadora aliada, con embalaje seguro y número de seguimiento.',
              'El envío va contra entrega y lo pagas cuando llega a tu casa. El valor cambia según la ciudad.',
            ],
          },
        ],
      },
      en: {
        linkLabel: 'Dog portraits',
        h1: 'Hand-painted acrylic dog portraits in Colombia',
        metaTitle: 'Custom dog portraits from photo | Sac_Artx',
        metaDescription:
          'Your dog hand-painted in acrylic from a photo. Any breed, free sketch before painting, and shipping across Colombia. Memorial portraits available.',
        lead: 'Send me a photo of your dog and I paint it by hand in acrylic. Any breed or mix works, one dog or several on the same piece, with shipping across Colombia.',
        whatItIs:
          'I paint it on canvas or on an acrylic (methacrylate) base. On a base, the name goes on the wood. Before I paint I send a WhatsApp sketch, and sketch changes are free.',
        whoFor:
          'For you, if you want a portrait of your dog, a gift, or a dog who is no longer here. Two dogs can share one base: Mia and Azul are together, and Fionita’s base has two black dogs, one with angel wings.',
        included: [
          'Your dog painted by hand in acrylic on canvas or an acrylic base, from your photo.',
          'A WhatsApp sketch before I paint. Sketch changes are free.',
          'The name on the wood, when the piece is a base.',
          'A photo of the finished piece before I ship it.',
          'Packaging and a tracking number within Colombia.',
        ],
        sections: [
          {
            heading: 'What photo do I need to paint my dog?',
            paragraphs: [
              'The photo has to show the eyes, the muzzle and the shape of the ears, in daylight. If the dog is far away or the shot is blurry, I cannot read the fur or the expression. Step closer and, if the face is lost in the first shot, send a second one.',
              'If two dogs share one piece, I need each face. They do not have to be in the same photo: I can combine separate shots. That is how Mia and Azul share a base, and how the two dogs on Fionita’s base were painted.',
            ],
            links: [
              {
                href: '/en/blog/how-to-choose-the-best-photo/',
                label: 'Guide to choosing the photo',
              },
              {
                href: '/en/blog/how-i-paint-your-dog-portrait/',
                label: 'How I paint a dog portrait, with photos',
              },
            ],
          },
          {
            heading: 'Can you paint a dog who has passed away?',
            paragraphs: [
              'Yes. I use the photos you still have, even if they are not recent. On Fionita’s base one of the two black dogs has angel wings, and the name is on the wood. The process is the same as when your dog is still at home: photo, sketch, then the painting.',
            ],
          },
        ],
      },
    },
  },
  cats: {
    noun: { es: 'gato', en: 'cat' },
    priceVariant: 'bullets',
    whereVariant: 'studio',
    related: ['dogs', 'pets', 'memorial'],
    photos: [
      {
        src: '/img/bases-acrilicas/02.jpg',
        width: 960,
        height: 1280,
        alt: {
          es: 'Base acrílica con el retrato de Amelia, una gata tricolor de ojos verdes, sobre un corazón azul, con su nombre en la madera y su foto al lado',
          en: 'Acrylic base with the portrait of Amelia, a green-eyed calico cat, over a blue heart, with her name on the wood and her photo beside it',
        },
        caption: { es: 'Amelia, en una base acrílica.', en: 'Amelia, on an acrylic base.' },
      },
      {
        src: '/img/cuadros-mascotas/06.jpg',
        width: 3072,
        height: 4096,
        alt: {
          es: 'Cuadro en acrílico sobre lienzo de un gato naranja atigrado, con fondo de franjas moradas, rosadas y azules, junto a su foto',
          en: 'Acrylic on canvas of an orange tabby cat against purple, pink and blue stripes, next to its photo',
        },
        caption: { es: 'Un gato naranja, junto a su foto.', en: 'An orange cat, next to its photo.' },
      },
    ],
    content: {
      es: {
        linkLabel: 'Cuadros de gatos',
        h1: 'Cuadros de gatos personalizados, pintados a mano en acrílico',
        metaTitle: 'Cuadros de gatos personalizados desde {canvas-12x18} | Sac_Artx',
        metaDescription:
          'Cuadro de tu gato pintado a mano en acrílico desde una foto. Cualquier raza, boceto sin costo y envío a Bogotá, Medellín, Cali y toda Colombia.',
        lead: 'Me mandas la foto de tu gato y lo pinto a mano en acrílico. Sirve pelo corto o largo: los ojos, los bigotes y las manchas salen de tu foto, no de una raza genérica.',
        whatItIs:
          'Lo pinto sobre lienzo o sobre base de acrílico (metacrilato). En la base de Amelia, gata tricolor, el retrato va sobre un corazón azul y el nombre queda en la madera. Antes de pintar te mando un boceto por WhatsApp.',
        whoFor:
          'Para ti, si quieres el retrato de tu gato en casa, regalárselo a alguien o pintar a uno que ya no está con las fotos que guardas. El color de los ojos y el dibujo del pelaje se respetan toma por toma.',
        included: [
          'Retrato de tu gato pintado a mano en acrílico sobre lienzo o base acrílica, desde tu foto.',
          'Boceto por WhatsApp antes de pintar. Los cambios del boceto no se cobran.',
          'El nombre en la madera, cuando la pieza es una base.',
          'Una foto del trabajo terminado, antes de enviarlo.',
          'Embalaje y número de seguimiento dentro de Colombia.',
        ],
        sections: [
          {
            heading: '¿Qué foto necesito para pintar a mi gato?',
            paragraphs: [
              'Necesito los ojos, las orejas y los bigotes con luz de día. Una foto desde muy arriba aplasta la cara. Si el gato es tricolor, como Amelia, el negro, el naranja y el blanco tienen que verse en la toma: esas manchas no se adivinan.',
              'Si se mueve y sale borroso, manda otra. El pelaje y el color de los ojos salen de esa foto. Una segunda toma, más cerca, alcanza cuando la primera se queda en el ambiente y no en la cara.',
            ],
            links: [
              {
                href: '/blog/como-elegir-la-mejor-foto-mascota/',
                label: 'Guía para elegir la foto',
              },
              {
                href: '/blog/como-pinto-el-retrato-de-tu-gato/',
                label: 'Cómo pinto un retrato de gato, con fotos',
              },
            ],
          },
          {
            heading: '¿Se puede pintar a un gato que ya no está?',
            paragraphs: [
              'Sí, con las fotos que todavía guardas, aunque no sean recientes. El proceso no cambia: boceto por WhatsApp antes de pintar y envío a toda Colombia. Si quieres el nombre en la pieza, la base lo lleva en la madera, como en la de Amelia.',
            ],
          },
          {
            heading: '¿Llega el cuadro de mi gato a cualquier ciudad de Colombia?',
            paragraphs: [
              'Sí. Pinto por encargo y envío a Bogotá, Medellín, Cali, Barranquilla y al resto del país, también a municipios. La foto y el boceto van por WhatsApp, así que no hace falta que estemos en la misma ciudad.',
              'El cuadro viaja con embalaje seguro y número de seguimiento, por transportadoras aliadas. El envío es contra entrega: lo pagas cuando llega, según la ciudad.',
            ],
          },
        ],
      },
      en: {
        linkLabel: 'Cat portraits',
        h1: 'Hand-painted acrylic cat portraits in Colombia',
        metaTitle: 'Custom cat portraits from photo | Sac_Artx',
        metaDescription:
          'Your cat hand-painted in acrylic from a photo. Any breed, free sketch before painting, and shipping across Colombia. Memorial portraits available.',
        lead: 'Send me a photo of your cat and I paint it by hand in acrylic. Short or long fur both work: the eyes, the whiskers and the markings come from your photo, not from a generic breed.',
        whatItIs:
          'I paint it on canvas or on an acrylic (methacrylate) base. On Amelia’s base, a calico cat, the portrait sits on a blue heart and the name is on the wood. Before I paint I send a WhatsApp sketch.',
        whoFor:
          'For you, if you want your cat’s portrait at home, as a gift, or painted from the photos you kept after they were gone. Eye color and the pattern of the fur are taken from the shot you send.',
        included: [
          'Your cat painted by hand in acrylic on canvas or an acrylic base, from your photo.',
          'A WhatsApp sketch before I paint. Sketch changes are free.',
          'The name on the wood, when the piece is a base.',
          'A photo of the finished piece before I ship it.',
          'Packaging and a tracking number within Colombia.',
        ],
        sections: [
          {
            heading: 'What photo do I need to paint my cat?',
            paragraphs: [
              'I need the eyes, the ears and the whiskers in daylight. A photo from high above flattens the face. If the cat is calico, like Amelia, the black, orange and white have to show in the shot: those patches cannot be guessed.',
              'If the cat moves and the photo is blurry, send another. The fur and the eye color come from that photo. A second, closer shot is enough when the first one stays on the room instead of the face.',
            ],
            links: [
              {
                href: '/en/blog/how-to-choose-the-best-photo/',
                label: 'Guide to choosing the photo',
              },
              {
                href: '/en/blog/how-i-paint-your-cat-portrait/',
                label: 'How I paint a cat portrait, with photos',
              },
            ],
          },
          {
            heading: 'Can you paint a cat who has passed away?',
            paragraphs: [
              'Yes, from the photos you still have, even if they are not recent. The process does not change: a WhatsApp sketch before I paint, and shipping across Colombia. If you want the name on the piece, the base carries it on the wood, as on Amelia’s.',
            ],
          },
        ],
      },
    },
  },
  memorial: {
    noun: { es: 'mascota', en: 'pet' },
    priceVariant: 'bullets',
    whereVariant: 'studio',
    related: ['pets', 'how', 'dogs'],
    photos: [
      {
        src: '/img/cuadros-mascotas/08.jpg',
        width: 960,
        height: 1280,
        alt: {
          es: 'Retrato en acrílico de un gato negro con aureola dorada, pintado sobre un lienzo rosado en forma de corazón',
          en: 'Acrylic portrait of a black cat with a golden halo, painted on a pink heart-shaped canvas',
        },
        caption: { es: 'Un gato negro, con su aureola.', en: 'A black cat, with its halo.' },
      },
      {
        src: '/img/cuadros-mascotas/09.jpg',
        width: 1202,
        height: 1600,
        alt: {
          es: 'Retrato en acrílico de un perrito blanco con aureola dorada, pintado sobre un lienzo lila en forma de corazón',
          en: 'Acrylic portrait of a small white dog with a golden halo, painted on a lilac heart-shaped canvas',
        },
        caption: { es: 'Un perrito blanco, sobre un corazón lila.', en: 'A small white dog, on a lilac heart.' },
      },
    ],
    content: {
      es: {
        linkLabel: 'Cuadros para mascotas fallecidas',
        h1: 'Cuadro para tu mascota fallecida: lo pinto a mano, desde las fotos que guardas',
        metaTitle: 'Cuadros de mascotas fallecidas, pintados a mano | Sac_Artx',
        metaDescription:
          'Cuadros de mascotas fallecidas pintados a mano en acrílico, desde las fotos que guardas. Apruebas el boceto antes de pintar y envío a toda Colombia.',
        lead: 'Si ya no está contigo, la pinto con las fotos que todavía guardas. Me escribes por WhatsApp, te mando un boceto antes de pintar y te envío el cuadro a toda Colombia.',
        summary:
          'Sí, puedo pintar a tu mascota fallecida con las fotos que todavía guardas, aunque sean viejas o tengan mala luz: corrijo la iluminación o uno varias tomas. El cuadro va pintado a mano en acrílico y cuesta desde {canvas-12x18} en lienzo de 12×18 cm. Ves el boceto por WhatsApp antes de que pinte, los cambios no se cobran y lo envío a toda Colombia.',
        whatItIs:
          'Lo pinto sobre lienzo o sobre base de acrílico (metacrilato). Sirve la foto que tengas, aunque no sea reciente. Si la luz es mala o tienes varias tomas, puedo mejorar la iluminación o unirlas antes de pintar.',
        whoFor:
          'Para ti, si perdiste a tu perro, gato u otra mascota y quieres tenerlo cerca. También si el cuadro es un recuerdo para otra persona. El proceso es el mismo que cuando tu mascota sigue en casa, con el cuidado que merece el recuerdo.',
        included: [
          'Retrato pintado a mano en acrílico sobre lienzo o base acrílica, desde las fotos que todavía guardas.',
          'Boceto por WhatsApp antes de pintar.',
          'Los cambios del boceto no se cobran.',
          'Una foto del trabajo terminado, antes de enviarlo.',
          'Embalaje y número de seguimiento dentro de Colombia.',
        ],
        sections: [
          {
            heading: '¿Sirve una foto vieja o incompleta de la mascota que ya no está?',
            paragraphs: [
              'Sí. Uso la foto que guardas, aunque no sea reciente. Si la luz es mala, la corrijo. Si tienes varias tomas, las uno para ver la cara completa antes de pintar. En la base de Fionita, uno de los dos perros negros lleva alas de ángel y el nombre queda en la madera. El boceto llega por WhatsApp y los cambios de ese boceto no se cobran.',
            ],
          },
          {
            heading: '¿Puedo encargar el cuadro de mi mascota fallecida si vivo en otra ciudad?',
            paragraphs: [
              'Sí. Todo se hace por WhatsApp, a tu ritmo: me mandas las fotos que guardas, revisamos juntos el boceto y, cuando el cuadro está listo, te mando una foto antes de enviarlo. Llega a cualquier ciudad o municipio de Colombia.',
              'Lo envío con embalaje seguro y número de seguimiento, por transportadoras aliadas. El envío va contra entrega y su valor depende de la ciudad.',
            ],
          },
        ],
      },
      en: {
        linkLabel: 'Memorial pet portrait',
        h1: 'A memorial pet portrait: I paint it by hand, from the photos you kept',
        metaTitle: 'Memorial pet portrait from a photo · Sac_Artx',
        metaDescription:
          'I paint the portrait of your pet who is no longer here, in acrylic, from the photos you still have. I send a sketch before I paint, and I ship across Colombia.',
        lead: 'If they are no longer with you, I paint them from the photos you still have. You message me on WhatsApp, I send a sketch before I paint, and I ship the piece across Colombia.',
        whatItIs:
          'I paint it on canvas or on an acrylic (methacrylate) base. The photo you have is enough, even if it is not recent. If the light is poor or you have several shots, I can improve the lighting or combine them before I paint.',
        whoFor:
          'For you, if you lost your dog, cat, or another pet and want them close. Also if the painting is a keepsake for someone else. The process is the same as when your pet is still at home, with the care the memory deserves.',
        included: [
          'A portrait painted by hand in acrylic on canvas or an acrylic base, from the photos you still have.',
          'A WhatsApp sketch before I paint.',
          'Sketch changes are free.',
          'A photo of the finished piece before I ship it.',
          'Packaging and a tracking number within Colombia.',
        ],
        sections: [
          {
            heading: 'Does an old or incomplete photo work for a pet who is gone?',
            paragraphs: [
              'Yes. I use the photo you kept, even if it is not recent. If the light is poor, I correct it. If you have several shots, I join them so I can see the whole face before I paint. On Fionita’s base, one of the two black dogs has angel wings and the name is on the wood. The sketch arrives on WhatsApp, and changes to that sketch are free.',
            ],
          },
        ],
      },
    },
  },
  how: {
    noun: { es: 'mascota', en: 'pet' },
    priceVariant: 'summaryHow',
    whereVariant: 'studio',
    related: ['pets'],
    content: {
      es: {
        linkLabel: 'Cómo funciona',
        h1: '¿Cómo encargar tu retrato de mascota personalizado?',
        metaTitle: '¿Cómo encargar tu retrato en acrílico? | Sac_Artx',
        metaDescription:
          'Foto, boceto en menos de 48 horas y retrato pintado a mano. El plazo corre desde el primer abono. Envío contra entrega en Colombia.',
        lead: 'Hacer tu pedido en Sac_Artx es muy sencillo. Sigue estos pasos y pronto tendrás una obra de arte creada especialmente para ti.',
        whatItIs:
          'El proceso de Sac_Artx tiene cinco pasos: enviar la foto, recibir un boceto digital, aprobar el diseño, pintar la obra y recibir el envío. Sitio: https://sacartx.art/',
        whoFor:
          'Quien quiere encargar un retrato de perro, gato u otra mascota, una base acrílica o una funda personalizada, con seguimiento por WhatsApp e Instagram.',
        included: [
          'Manda tu foto: envías la mejor foto de tu mascota por WhatsApp o Instagram. Sac_Artx ayuda a elegir la mejor toma. Guía: [cómo tomar la foto](/blog/como-elegir-la-mejor-foto-mascota/).',
          'Boceto en menos de 48 horas: recibes un boceto digital de cómo puede quedar.',
          'Apruebas el diseño: se ajusta lo necesario sin cargo extra por revisiones.',
          'Se pinta: cada retrato es pintado a mano en acrílico. Al terminar, recibes fotografías por WhatsApp para revisar el resultado final.',
          'Recibes tu obra: envío a toda Colombia, a cualquier parte del país, por transportadoras aliadas, con embalaje seguro y seguimiento. El costo del envío lo pagas a la transportadora cuando llega a tu casa.',
        ],
        includedOrdered: true,
        includedNote:
          'También se puede mejorar la imagen con inteligencia artificial antes de pintar: corregir la iluminación o unir varias fotos.',
      },
      en: {
        linkLabel: 'How it works',
        h1: 'How do you commission your custom pet portrait?',
        metaTitle: 'How do you commission your custom pet portrait? | Sac_Artx',
        metaDescription:
          'A photo, a sketch in under 48 hours, and a hand-painted portrait. Time runs from the first payment. Cash on delivery in Colombia.',
        lead: 'Ordering from Sac_Artx is simple. Follow these steps and you will soon have a work of art made just for you.',
        whatItIs:
          'The Sac_Artx process has five steps: send the photo, receive a digital sketch, approve the design, paint the piece, and receive the shipment. Website: https://sacartx.art/en/',
        whoFor:
          'Anyone commissioning a dog, cat, or other pet portrait, an acrylic base, or a personalized phone case, with follow-up on WhatsApp and Instagram.',
        included: [
          'Send your photo: you send the best photo of your pet on WhatsApp or Instagram. Sac_Artx helps you choose the best shot. Guide: [how to take the photo](/en/blog/how-to-choose-the-best-photo/).',
          'Sketch in under 48 hours: you receive a digital sketch of how it might turn out.',
          'Approve the design: whatever is needed gets adjusted, with no extra charge for revisions.',
          'Painting: each portrait is painted by hand in acrylic. When it is finished, you receive photos on WhatsApp to review the final result.',
          'Delivery: shipping anywhere in Colombia through partner carriers, with protective packaging and tracking. You pay the shipping cost to the carrier when it arrives at your home.',
        ],
        includedOrdered: true,
        includedNote:
          'The image can also be improved with artificial intelligence before painting: fixing the lighting or combining several photos.',
      },
    },
  },
};

const langs: Lang[] = ['es', 'en'];

function buildEntry(topic: IntentTopic, lang: Lang): IntentEntry {
  const cfg = topicConfig[topic];
  const content = cfg.content[lang];
  const otherLang: Lang = lang === 'en' ? 'es' : 'en';
  return {
    topic,
    lang,
    slug: intentSlugs[topic][lang],
    altSlug: intentSlugs[topic][otherLang],
    noun: cfg.noun[lang],
    priceVariant: cfg.priceVariant,
    whereVariant: cfg.whereVariant,
    related: cfg.related,
    photos: cfg.photos?.map(({ alt, caption, ...file }) => ({
      ...file,
      alt: alt[lang],
      caption: caption?.[lang],
    })),
    ...withPriceTokens(content, lang),
  };
}

/** Gift page. Spanish only, so it has no entry in `intentSlugs`, which pairs both languages. */
export const giftEntry: IntentEntry = withPriceTokens<IntentEntry>(
  {
    topic: 'pets',
    lang: 'es',
    slug: 'regalos-para-amantes-de-mascotas',
    altSlug: null,
    noun: 'mascota',
    priceVariant: 'bullets',
    whereVariant: 'studio',
    related: ['pets', 'dogs', 'cats', 'memorial'],
    linkLabel: 'Regalos para dueños de mascotas',
    h1: 'Regalos personalizados para dueños de mascotas, pintados a mano desde una foto',
    metaTitle: 'Regalos personalizados para dueños de mascotas | Sac_Artx',
    metaDescription:
      'Regalos personalizados para dueños de mascotas: cuadros, bases, fundas e imanes pintados a mano desde una foto. Desde {magnet}, con envío a toda Colombia.',
    lead: 'Regálale a su mascota pintada a mano: en un cuadro, una base acrílica, una funda de celular o un minilienzo con imán. Me mandas la foto por WhatsApp y la pinto en acrílico, desde {magnet}.',
    whatItIs:
      'Es un regalo hecho por encargo, con la cara de su perro, su gato o la mascota que tenga. Antes de pintar te mando un boceto por WhatsApp para que lo apruebes, y los cambios de ese boceto no se cobran.',
    whoFor:
      'Para ti, si quieres darle algo personal a alguien que adora a su mascota: tu pareja, tu mamá, un amigo. También si esa persona perdió a su perro o a su gato y quieres regalarle un recuerdo.',
    included: [
      'La mascota pintada a mano en acrílico, desde la foto que me mandes.',
      'Boceto por WhatsApp antes de pintar. Los cambios del boceto no se cobran.',
      'Un llavero en forma de corazón con el nombre que quieras, cuando la pieza es una base.',
      'Una foto del trabajo terminado, antes de enviarlo.',
      'Embalaje y número de seguimiento dentro de Colombia.',
    ],
    photos: [
      {
        src: '/img/bases-acrilicas/01.jpg',
        width: 960,
        height: 1280,
        alt: 'Base acrílica con el retrato de Cassiel, un perro café de ojos azules, sobre un corazón rosado, junto a un llavero de corazón con su nombre',
        caption: 'Cassiel, con su llavero.',
      },
      {
        src: '/img/cuadros-mascotas/03.jpg',
        width: 3024,
        height: 4032,
        alt: 'Cuadro en acrílico sobre lienzo de un perro dorado de pelo largo con la lengua afuera, sobre fondo lila, en un caballete pequeño de madera',
        caption: 'Un perro dorado, en lienzo.',
      },
    ],
    sections: [
      {
        heading: '¿Qué regalarle a alguien que ama a su mascota?',
        paragraphs: [
          'Un cuadro, si tiene una pared o una repisa para ponerlo: el lienzo de 12×18 cm cuesta {canvas-12x18} y el corazón de 20×20 cm, {canvas-heart-20x20}. Una base acrílica, si prefieres algo para el escritorio: cuesta desde {base-10x15}, lleva el nombre en la madera y trae un llavero corazón.',
          'Para usar todos los días está la funda de celular con su mascota, por {case-pet}. Para eso necesito el modelo del celular. El minilienzo con imán, para la nevera, cuesta {magnet}, o {magnet-addon} si lo pides junto con otro producto.',
        ],
        links: [
          { href: '/producto/cuadros-en-acrilico/', label: 'Cuadros en acrílico' },
          { href: '/producto/bases-acrilicas/', label: 'Bases acrílicas' },
          { href: '/producto/fundas-personalizadas/', label: 'Fundas personalizadas' },
          { href: '/producto/imanes-de-lienzo/', label: 'Minilienzos con imán' },
          { href: '/precios/', label: 'Todos los precios' },
        ],
      },
      {
        heading: '¿Qué regalo personalizado sirve para los amantes de los perros?',
        paragraphs: [
          'Uno con su propio perro, no con uno genérico. Lo pinto de cualquier raza o mestizo, y si tiene varios pueden ir en la misma pieza. No hace falta que salgan juntos en la foto: puedo unir tomas distintas. En el catálogo hay perros y gatos ya terminados para que compares formatos.',
        ],
        links: [
          { href: '/retratos-perros/', label: 'Cuadros de perros personalizados' },
          { href: '/catalogo/', label: 'Ver el catálogo' },
        ],
      },
      {
        heading: '¿Cómo consigo la foto si el regalo es sorpresa?',
        paragraphs: [
          'Reúne varias fotos que ya tengas de su mascota y mándamelas. No tienes que escoger por tu cuenta: las comparo y te ayudo a elegir la que mejor funcione. Sirven más las que dejan ver los ojos, las orejas y el color real del pelaje.',
        ],
        links: [{ href: '/blog/como-elegir-la-mejor-foto-mascota/', label: 'Guía para elegir la foto' }],
      },
      {
        heading: '¿Con cuánto tiempo encargo el regalo?',
        paragraphs: [
          'El plazo es de 15 a 20 días hábiles desde el primer abono, y a eso súmale el envío. Si es para un cumpleaños, un aniversario o Navidad, cuenta esos días hacia atrás desde la fecha.',
          'El envío llega a toda Colombia y va contra entrega: quien recibe el paquete le paga a la transportadora, según la ciudad. Tenlo en cuenta si lo mandas directo a la otra persona.',
        ],
      },
      {
        heading: '¿Viene empacado para regalo?',
        paragraphs: [
          'Hay opciones de empaque especial para regalo. Escríbeme por WhatsApp que es para regalar y te cuento cuáles están disponibles.',
        ],
      },
    ],
  },
  'es',
);

/** All intent entries keyed by `${topic}-${lang}`, plus the Spanish-only gift page. */
export const intentPages: Record<string, IntentEntry> = {
  ...Object.fromEntries(
    intentTopics.flatMap((topic) => langs.map((lang) => [`${topic}-${lang}`, buildEntry(topic, lang)]))
  ),
  'gifts-es': giftEntry,
};

/** Typed accessor for a single entry. */
export function intentEntry(topic: IntentTopic, lang: Lang): IntentEntry {
  return intentPages[`${topic}-${lang}`]!;
}

export { intentTopics };
export type { IntentTopic, Lang };
