// Catálogo: todos los temas que trae la versión completa del juego (npm run build), en el orden en
// que se muestran dentro de cada asignatura. Los repasos de 6.º grado se arman solos con el banco.
// Al crear un tema nuevo, agrégalo a esta lista y ponle "area" con su asignatura (ver subjects.js).
import sistemaDigestivo from "./sistema-digestivo/index.js";
import sistemaSolar from "./sistema-solar/index.js";
import { REPASOS } from "./repaso.js";

export { SUBJECTS } from "./subjects.js";
export const TOPICS = [sistemaDigestivo, sistemaSolar, ...REPASOS];
