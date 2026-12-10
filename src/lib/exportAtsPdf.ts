import type { AtsRewrite } from "@/types/roast";

export async function downloadAtsResumePdf(resume: AtsRewrite): Promise<void> {
  const [{ pdf }, { AtsResumePdfDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@/components/AtsResumePdf"),
  ]);

  const docElement = AtsResumePdfDocument({ resume });
  const blob = await pdf(docElement).toBlob();

  const safeName = (resume.full_name || "ATS_Resume")
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${safeName}_ATS_Resume.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
