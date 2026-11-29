import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';

const A4_WIDTH_PX = 794;
const A4_MIN_HEIGHT_PX = 1123;

export async function downloadResumeAsPdf(
  element: HTMLElement,
  fileNameBase: string
): Promise<void> {
  const safeName =
    (fileNameBase || 'AI_Resume_Studio_Resume')
      .trim()
      .replace(/[^a-z0-9\-_]+/gi, '_')
      .replace(/^_+|_+$/g, '') || 'Resume';

  // Wait for custom web fonts before rasterizing to ensure crisp A4 typography
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  // Capture at unscaled A4 dimensions matching the @media print rules in index.css
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
    width: A4_WIDTH_PX,
    windowWidth: 1440,
    onclone: (clonedDoc, clonedElement) => {
      // Unwrap any zoom transforms or mobile hidden states on ancestor containers
      // so the cloned #resume-print-sheet matches index.css @media print geometry.
      let parent: HTMLElement | null = clonedElement.parentElement;
      while (parent && parent !== clonedDoc.body) {
        parent.style.display = 'block';
        parent.style.visibility = 'visible';
        parent.style.transform = 'none';
        parent.style.width = 'auto';
        parent.style.maxWidth = 'none';
        parent.style.minHeight = '0';
        parent.style.height = 'auto';
        parent.style.margin = '0';
        parent.style.padding = '0';
        parent.style.overflow = 'visible';
        parent.style.boxShadow = 'none';
        parent.style.border = 'none';
        parent.style.background = '#ffffff';
        parent = parent.parentElement;
      }

      clonedElement.style.width = `${A4_WIDTH_PX}px`;
      clonedElement.style.minHeight = `${A4_MIN_HEIGHT_PX}px`;
      clonedElement.style.margin = '0';
      clonedElement.style.transform = 'none';
      clonedElement.style.boxShadow = 'none';
      clonedElement.style.border = 'none';
      clonedElement.style.backgroundColor = '#ffffff';
    },
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  while (heightLeft > 2) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  pdf.save(`${safeName}.pdf`);
}

export function downloadCoverLetterAsPdf(
  coverLetterText: string,
  fileNameBase: string
): void {
  const safeName =
    (fileNameBase || 'Cover_Letter')
      .trim()
      .replace(/[^a-z0-9\-_]+/gi, '_')
      .replace(/^_+|_+$/g, '') || 'Cover_Letter';

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);

  const marginLeft = 20;
  const maxWidth = 170;
  const lines = pdf.splitTextToSize(coverLetterText, maxWidth);

  let y = 24;
  const lineHeight = 6;
  const pageLimit = 275;

  for (const line of lines) {
    if (y > pageLimit) {
      pdf.addPage();
      y = 24;
    }
    pdf.text(line, marginLeft, y);
    y += lineHeight;
  }

  pdf.save(`${safeName}_Cover_Letter.pdf`);
}

export function downloadTextFile(text: string, fileName: string): void {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
