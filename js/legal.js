// Aviso legal.
import { TABLA_INFANTIL } from './ajustes.js';
export const CORREO = 'jinfama@ugr.es';

const LEGAL = {
  es: [
    'Esta es una web de investigación, gratuita y sin publicidad. Reúne datos históricos de muchas fuentes. Cada cifra dice de dónde sale y si es un dato, un modelo de la fuente o una estimación nuestra. Los errores de cálculo son nuestros, no de las fuentes, y ninguna de ellas respalda esta web.',
    'Los datos de otros siguen siendo de quien los publicó y conservan sus condiciones.' + (TABLA_INFANTIL ? '' : ' Algunos se ven aquí, pero su tabla no se descarga: pídalos a su editor.'),
    'Lo que hemos calculado nosotros se puede usar citándonos, con licencia CC BY 4.0. Esa licencia no cubre los datos de otros.',
    `Si usted tiene derechos sobre algo que aparece aquí, o ve un error de cita, escriba a ${CORREO}. Diga qué página es y qué derecho tiene. Lo quitaremos de la vista en un máximo de 7 días mientras lo revisamos.`,
  ],
  en: [
    'This is a free research website with no advertising. It brings together historical data from many sources. Each figure states where it comes from and whether it is data, a model by the source or our own estimate. Any calculation errors are ours, not the sources\', and none of them endorses this website.',
    'Third-party data remain the property of their publishers and keep their own terms.' + (TABLA_INFANTIL ? '' : ' Some are shown here but their table cannot be downloaded: please request them from the publisher.'),
    'What we have calculated ourselves may be used under a CC BY 4.0 licence, citing us. That licence does not cover third-party data.',
    `If you hold rights in anything shown here, or find a citation error, write to ${CORREO}. Tell us which page it is and what right you hold. We will take it down within 7 days while we look into it.`,
  ],
};
export const legal = lang => LEGAL[lang];
