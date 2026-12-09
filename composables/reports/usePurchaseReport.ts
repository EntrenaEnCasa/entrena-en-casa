import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
    REPORT_COLORS,
    REPORT_MARGIN,
    creditLabel,
    drawReportFooter,
    drawReportHeader,
    reportFileName,
    reportTableStyles,
    toChileDate,
} from "~/composables/reports/usePdfReport";

// Reporte PDF del historial de compras de un estudiante. Lo usan el propio estudiante (Créditos → Historial)
// y el administrador (ficha del estudiante). El precio pagado no se guarda en purchases: pendiente de agregar.

export type PurchaseStatus = "Vigente" | "Agotado" | "Vencido";

export interface PurchaseRecord {
    transaction_id: number;
    purchase_date: string;
    credit_type: string;
    format_credit: string;
    purchase_credits: number;
    used_credits: number;
    available_credits: number;
    expiration_date: string;
    status?: PurchaseStatus;
    unused_credits?: number;
    linked_user?: { email: string; first_name?: string | null; last_name?: string | null } | null;
}

const STATUS_COLORS: Record<PurchaseStatus, [number, number, number]> = {
    Vigente: [22, 128, 61],
    Agotado: [102, 112, 122],
    Vencido: [185, 28, 28],
};

// Si la compra no trae estado (respuesta del admin), se calcula con la fecha de hoy.
export const purchaseStatus = (p: PurchaseRecord): PurchaseStatus => {
    if (p.status) return p.status;
    const today = new Date().toISOString().slice(0, 10);
    if (String(p.expiration_date).slice(0, 10) <= today) return "Vencido";
    return Number(p.available_credits) > 0 ? "Vigente" : "Agotado";
};

export const purchaseStatusDetail = (p: PurchaseRecord) => {
    const status = purchaseStatus(p);
    const unused = p.unused_credits ?? (status === "Vencido" ? Number(p.available_credits) : 0);
    return status === "Vencido" && unused > 0 ? `Vencido (${unused} sin usar)` : status;
};

const personLabel = (p?: PurchaseRecord["linked_user"]) =>
    p ? [p.first_name, p.last_name].filter(Boolean).join(" ") || p.email : "";

export const buildPurchaseReportPdf = async (
    purchases: PurchaseRecord[],
    student: { first_name?: string | null; last_name?: string | null; email?: string | null },
) => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const name = [student.first_name, student.last_name].filter(Boolean).join(" ");
    const y = await drawReportHeader(doc, "Historial de compras", [
        ["Estudiante", name || student.email],
        ["Correo", name ? student.email : null],
    ]);

    // Resumen
    const totals = purchases.reduce(
        (acc, p) => {
            acc.bought += Number(p.purchase_credits) || 0;
            acc.used += Number(p.used_credits) || 0;
            if (purchaseStatus(p) === "Vigente") acc.available += Number(p.available_credits) || 0;
            return acc;
        },
        { bought: 0, used: 0, available: 0 },
    );
    autoTable(doc, {
        startY: y,
        margin: { left: REPORT_MARGIN, right: REPORT_MARGIN },
        head: [["Compras", "Sesiones compradas", "Sesiones usadas", "Disponibles hoy"]],
        body: [[purchases.length, totals.bought, totals.used, totals.available]],
        ...reportTableStyles,
        columnStyles: { 0: { halign: "right" }, 1: { halign: "right" }, 2: { halign: "right" }, 3: { halign: "right" } },
        didParseCell: (data) => {
            if (data.section === "head") data.cell.styles.halign = "right";
        },
    });

    // Detalle: de la compra más reciente a la más antigua
    autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 8,
        margin: { left: REPORT_MARGIN, right: REPORT_MARGIN },
        head: [["Fecha", "Plan", "Compradas", "Usadas", "Restantes", "Vence", "Estado"]],
        body: purchases.map((p) => [
            toChileDate(p.purchase_date),
            creditLabel(p.credit_type, p.format_credit) + (p.linked_user ? `\nCon ${personLabel(p.linked_user)}` : ""),
            p.purchase_credits,
            p.used_credits,
            purchaseStatus(p) === "Vigente" ? p.available_credits : 0,
            toChileDate(p.expiration_date),
            purchaseStatusDetail(p),
        ]),
        ...reportTableStyles,
        styles: { ...reportTableStyles.styles, valign: "top" },
        columnStyles: {
            0: { cellWidth: 22 },
            2: { halign: "right", cellWidth: 23 },
            3: { halign: "right", cellWidth: 17 },
            4: { halign: "right", cellWidth: 21 },
            5: { cellWidth: 22 },
            6: { cellWidth: 36, fontStyle: "bold" },
        },
        didParseCell: (data) => {
            if (data.section === "body" && data.column.index === 6) {
                data.cell.styles.textColor = STATUS_COLORS[purchaseStatus(purchases[data.row.index])];
            }
            if (data.section === "head" && data.column.index >= 2 && data.column.index <= 4) {
                data.cell.styles.halign = "right";
            }
        },
    });

    drawReportFooter(doc, "Historial de compras");
    doc.setTextColor(...REPORT_COLORS.text);
    doc.save(reportFileName("Historial_compras", student.first_name || student.email, student.last_name, new Date().toISOString().slice(0, 10)));
};
