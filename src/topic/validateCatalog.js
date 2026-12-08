// Checks the catalog (subjects + topics) and returns a list of problems in Spanish, like validateTopic.
// Each topic is still checked on its own by validateTopic when it is opened.
const isText = value => typeof value === "string" && value.trim() !== "";

/**
 * @param {{topics: object[], subjects: object[]}} catalog  subjects may be empty (single-topic build)
 * @returns {string[]}
 */
export function validateCatalog({ topics, subjects }) {
  const errors = [];
  if (!Array.isArray(topics) || !topics.length) return ["El catálogo no tiene temas."];

  const subjectIds = new Set();
  (subjects ?? []).forEach((subject, i) => {
    const where = `Asignatura ${i + 1}${subject?.id ? ` (${subject.id})` : ""}`;
    if (!/^[a-z0-9-]+$/.test(subject?.id ?? "")) errors.push(`${where}: "id" debe usar solo minúsculas, números y guiones.`);
    else if (subjectIds.has(subject.id)) errors.push(`${where}: el id está repetido.`);
    subjectIds.add(subject?.id);
    if (!isText(subject?.name)) errors.push(`${where}: falta "name".`);
    if (!isText(subject?.emoji)) errors.push(`${where}: falta "emoji".`);
  });

  const topicIds = new Set();
  topics.forEach((topic, i) => {
    const where = `Tema ${i + 1}${topic?.id ? ` (${topic.id})` : ""}`;
    if (topicIds.has(topic?.id)) errors.push(`${where}: el id está repetido en el catálogo.`);
    topicIds.add(topic?.id);
    if (subjects?.length && !subjectIds.has(topic?.area)) {
      errors.push(`${where}: "area" debe ser una asignatura del catálogo. Opciones: ${[...subjectIds].join(", ")}.`);
    }
  });
  return errors;
}

/** Topics of one subject, in catalog order. */
export const topicsOfSubject = (topics, subjectId) => topics.filter(topic => topic.area === subjectId);
