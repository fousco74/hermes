/** Texte comparable sans tenir compte de la casse, des accents ni des espaces. */
export const normalizeText = (value: string) =>
  value
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .replaceAll(/\s/g, "")
    .toLowerCase();
