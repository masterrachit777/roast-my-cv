import { extractTextItems } from "unpdf";

interface PositionedItem {
  str: string;
  x: number;
  y: number;
}

/**
 * Reconstructs clean line-by-line resume text using PDF (x, y) coordinates
 * so job titles, company names, and date ranges stay aligned on their lines.
 */
export async function extractStructuredResumeText(
  bytes: Uint8Array
): Promise<{ text: string; totalPages: number }> {
  const { totalPages, items } = await extractTextItems(bytes);

  const pageTexts = items.map((pageItems, pageIdx) => {
    const rows: { y: number; cells: PositionedItem[] }[] = [];

    for (const raw of pageItems) {
      const str = raw.str.trim();
      if (!str) continue;

      const existingRow = rows.find((r) => Math.abs(r.y - raw.y) <= 3);
      if (existingRow) {
        existingRow.cells.push({ str: raw.str, x: raw.x, y: raw.y });
      } else {
        rows.push({
          y: raw.y,
          cells: [{ str: raw.str, x: raw.x, y: raw.y }],
        });
      }
    }

    // Top-to-bottom (PDF y origin is bottom-left)
    rows.sort((a, b) => b.y - a.y);

    const lines = rows
      .map((row) => {
        row.cells.sort((a, b) => a.x - b.x);
        return row.cells
          .map((c) => c.str)
          .join(" ")
          .replace(/[ \t]+/g, " ")
          .trim();
      })
      .filter(Boolean);

    return `--- PAGE ${pageIdx + 1} ---\n${lines.join("\n")}`;
  });

  const combined = pageTexts.join("\n\n").trim();
  return { text: combined, totalPages };
}
