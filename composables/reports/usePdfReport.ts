import type { jsPDF } from "jspdf";

// Diseño común de los reportes PDF (profesional, compras del alumno y compras desde el admin):
// logo, título, datos de cabecera, pie con número de página y nombre de archivo seguro.

export const REPORT_COLORS = {
    brand: [0, 164, 232] as [number, number, number],
    text: [38, 50, 58] as [number, number, number],
    muted: [102, 112, 122] as [number, number, number],
    footFill: [241, 246, 248] as [number, number, number],
};

export const REPORT_MARGIN = 14;

// "2026-03-25" -> "25-03-2026"
export const toChileDate = (iso: string | null | undefined) => (iso ? iso.slice(0, 10).split("-").reverse().join("-") : "");

// PP / PO / GP / GO + formato -> "Personalizado Presencial Dupla", "Grupal Online", etc.
export const creditLabel = (creditType: string, formatCredit?: string | null) => {
    const kind = creditType?.[0] === "G" ? "Grupal" : "Personalizado";
    const modality = creditType?.[1] === "P" ? "Presencial" : "Online";
    const suffix = kind === "Personalizado" && formatCredit === "Dupla" ? " Dupla" : "";
    return `${kind} ${modality}${suffix}`;
};

const loadLogo = async (): Promise<{ data: string; ratio: number } | null> => {
    try {
        const blob = await (await fetch("/logo-horizontal.png")).blob();
        const data = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const i = new Image();
            i.onload = () => resolve(i);
            i.onerror = reject;
            i.src = data;
        });
        return { data, ratio: img.height / img.width };
    } catch {
        return null; // sin logo el reporte se genera igual
    }
};

// Dibuja logo, fecha de emisión, título y filas "Etiqueta: valor". Devuelve la altura (mm) donde seguir.
export const drawReportHeader = async (doc: jsPDF, title: string, info: [string, string | null | undefined][]) => {
    const pageW = doc.internal.pageSize.getWidth();
    const margin = REPORT_MARGIN;
    let y = 14;

    const logo = await loadLogo();
    if (logo) doc.addImage(logo.data, "PNG", margin, y, 42, 42 * logo.ratio);

    doc.setTextColor(...REPORT_COLORS.muted);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(
        `Emitido el ${new Date().toLocaleString("es-CL", { dateStyle: "long", timeStyle: "short" })}`,
        pageW - margin,
        y + 4,
        { align: "right" },
    );
    y += logo ? 42 * logo.ratio + 8 : 6;

    doc.setTextColor(...REPORT_COLORS.text);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(title, margin, y);
    y += 7;

    doc.setFontSize(10);
    for (const [label, value] of info.filter(([, v]) => v)) {
        doc.setFont("helvetica", "bold");
        doc.text(`${label}:`, margin, y);
        doc.setFont("helvetica", "normal");
        doc.text(String(value), margin + 24, y);
        y += 5;
    }
    return y + 3;
};

// Pie en todas las páginas: nombre del reporte a la izquierda y "Página x de y" a la derecha.
export const drawReportFooter = (doc: jsPDF, label: string) => {
    const pageW = doc.internal.pageSize.getWidth();
    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
        doc.setPage(p);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(...REPORT_COLORS.muted);
        const footY = doc.internal.pageSize.getHeight() - 8;
        doc.text(`Entrena en Casa · ${label}`, REPORT_MARGIN, footY);
        doc.text(`Página ${p} de ${pages}`, pageW - REPORT_MARGIN, footY, { align: "right" });
    }
};

// Estilos de tabla comunes para autoTable.
export const reportTableStyles = {
    theme: "grid" as const,
    styles: { fontSize: 9, textColor: REPORT_COLORS.text, cellPadding: 2 },
    headStyles: { fillColor: REPORT_COLORS.brand, textColor: 255 },
    footStyles: { fillColor: REPORT_COLORS.footFill, textColor: REPORT_COLORS.text, fontStyle: "bold" as const },
};

// Nombre de archivo sin tildes ni espacios: "Reporte_Ana_Perez_2026-12-07.pdf"
export const reportFileName = (...parts: (string | null | undefined)[]) =>
    `${parts
        .filter(Boolean)
        .map((part) => String(part).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w-]+/g, "_"))
        .join("_")}.pdf`;
