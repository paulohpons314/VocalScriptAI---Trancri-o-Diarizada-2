import jsPDF from "jspdf";
import { TranscriptData } from "../types";
import { formatTime } from "./timeUtils";

/**
 * Export transcript as clean formatted plain text (.txt) file
 */
export function exportToTXT(transcript: TranscriptData, showTimestamps: boolean) {
  let content = `====================================================\n`;
  content += `${transcript.title.toUpperCase()}\n`;
  content += `Duração: ${formatTime(transcript.durationSeconds)} | Modo: ${transcript.speakerMode === "single" ? "Um Palestrante" : "Mais de um Palestrante"}\n`;
  content += `Data da Transcrição: ${new Date().toLocaleDateString("pt-BR")}\n`;
  content += `====================================================\n\n`;

  if (transcript.summary) {
    content += `RESUMO NARRATIVO:\n${transcript.summary}\n\n`;
    content += `----------------------------------------------------\n\n`;
  }

  content += `TRANSCRIÇÃO COMPLETA:\n\n`;

  transcript.segments.forEach((segment) => {
    const timeInfo = showTimestamps ? ` [${segment.timestamp}]` : "";
    content += `${segment.speaker.toUpperCase()}${timeInfo}:\n`;
    content += `${segment.text}\n\n`;
  });

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${transcript.title.replace(/[^a-zA-Z0-9_-]/g, "_")}_transcricao.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export transcript as formatted PDF document using jsPDF
 */
export function exportToPDF(transcript: TranscriptData, showTimestamps: boolean) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  // Header banner
  doc.setFillColor(30, 41, 59); // Slate-800
  doc.rect(0, 0, pageWidth, 28, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Transcrição de Áudio & Diarização", margin, 12);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225);
  doc.text(`Arquivo: ${transcript.title} | Duração: ${formatTime(transcript.durationSeconds)}`, margin, 19);

  y = 35;

  // Metadata Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 18, 2, 2, "FD");

  doc.setTextColor(51, 65, 85);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("Modo:", margin + 5, y + 6);
  doc.setFont("helvetica", "normal");
  doc.text(transcript.speakerMode === "single" ? "Um Palestrante" : "Mais de um Palestrante (Diarizado)", margin + 22, y + 6);

  doc.setFont("helvetica", "bold");
  doc.text("Timestamps:", margin + 85, y + 6);
  doc.setFont("helvetica", "normal");
  doc.text(showTimestamps ? "Exibidos" : "Ocultos", margin + 110, y + 6);

  doc.setFont("helvetica", "bold");
  doc.text("Data:", margin + 5, y + 13);
  doc.setFont("helvetica", "normal");
  doc.text(new Date().toLocaleDateString("pt-BR"), margin + 22, y + 13);

  y += 25;

  // Summary section if present
  if (transcript.summary) {
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Resumo Narrativo", margin, y);
    y += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);

    const summaryLines = doc.splitTextToSize(transcript.summary, contentWidth);
    doc.text(summaryLines, margin, y);
    y += summaryLines.length * 5 + 8;
  }

  // Divider
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Transcript Heading
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Transcrição Completa", margin, y);
  y += 8;

  // Iterate over segments
  transcript.segments.forEach((segment) => {
    // Check if space left on page
    if (y > pageHeight - 25) {
      doc.addPage();
      y = 20;
    }

    // Speaker Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(37, 99, 235); // Blue-600

    const timeLabel = showTimestamps ? ` [${segment.timestamp}]` : "";
    doc.text(`${segment.speaker}${timeLabel}`, margin, y);
    y += 5;

    // Segment Text
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);

    const textLines = doc.splitTextToSize(segment.text, contentWidth);

    textLines.forEach((line: string) => {
      if (y > pageHeight - 15) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, margin, y);
      y += 4.8;
    });

    y += 4; // Gap between segments
  });

  // Footer page numbers
  const pageCount = (doc.internal as any).getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`Página ${i} de ${pageCount}`, pageWidth / 2, pageHeight - 8, { align: "center" });
  }

  doc.save(`${transcript.title.replace(/[^a-zA-Z0-9_-]/g, "_")}_transcricao.pdf`);
}
