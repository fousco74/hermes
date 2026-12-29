/** Une cellule qui commence par l'un de ces caractères serait exécutée comme formule par Excel. */
const FORMULA_START = /^[=+\-@\t\r]/;

function escapeCell(value: string | number): string {
  if (typeof value === "number") return String(value).replace(".", ",");
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return /[";\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

/** Télécharge un CSV lisible par Excel en français (séparateur « ; », UTF-8 avec BOM). */
export function downloadCsv(fileName: string, header: string[], rows: (string | number)[][]) {
  const body = [header, ...rows].map((row) => row.map(escapeCell).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", body], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
