<template>
    <div>
        <Teleport to="body">
            <CommonModal ref="modal">
                <div class="mt-3 w-full">
                    <CommonLoading v-if="!professional || pastSessionsLoading || futureSessionsLoading" />
                    <div v-else>
                        <h2 class="mb-5 text-center text-2xl font-semibold">Entrenador</h2>

                        <div class="mx-auto mb-10 w-10/12 space-y-5 text-center">
                            <div class="space-y-1 px-1">
                                <h3 class="text-gray-500">Nombre</h3>
                                <p class="text-2xl font-medium text-gray-700" v-if="professional.first_name">
                                    {{ professional.first_name }}
                                    {{ professional.last_name }}
                                </p>
                                <p class="text-2xl font-medium text-gray-700" v-else>Sin datos</p>
                            </div>
                                                            <!-- <CommonButton @click="deleteUser()" 
                                    class="mx-auto mb-5 px-3 py-2 text-white bg-red-600 hover:bg-red-700">
                                    Eliminar usuario</CommonButton> -->
                            <div class="space-y-1 px-1">
                                <h3 class="text-gray-500">Correo electrónico</h3>
                                <p class="text-2xl font-medium text-gray-700">
                                    {{ professional.email }}
                                </p>
                            </div>
                            <div class="flex">

                                <CommonButton @click="disableUser()" bg-color="tertiary"
                                    class="mx-auto  px-3 py-2 text-white"
                                    v-if="professional && professional.enabled">
                                    Deshabilitar usuario</CommonButton>
                                
                                <CommonButton @click="enableUser()" bg-color="primary"
                                    class="mx-auto  px-3 py-2 text-white"
                                    v-else-if="professional && !professional.enabled">
                                    Habilitar usuario</CommonButton>
                                <!-- Botón para restablecer contraseña -->
                                <CommonButton @click="resetPassword()" bg-color="secondary"
                                    class="mx-auto  px-3 py-2 text-white">
                                    Restablecer contraseña
                                </CommonButton>
                            </div>

                            <div class=" flex justify-center">
                                <CommonButton @click="toggleVisibility()" bg-color="secondary"
                                    class="mx-auto  px-3 py-2 text-white"
                                    v-if="professional && !professional.visibility">
                                    Hacer visible en Inicio</CommonButton>
                                <CommonButton @click="toggleVisibility()" bg-color="tertiary"
                                    class="mx-auto  px-3 py-2 text-white"
                                    v-else-if="professional && professional.visibility">
                                    Hacer no visible en Inicio</CommonButton>

                                </div>
                            <div class="mt-5 flex justify-center">
                                <CommonButton @click="showReportModal" bg-color="primary" class="px-3 py-2 text-white">
                                    Crear reporte
                                </CommonButton>
                                
                            </div>
                        </div>
                        <div class="mb-6 space-y-6">
                            <div class="flex items-center justify-between rounded-lg border px-5 py-3"
                                id="futureSessionsToggle" @click="toggleFutureSessions">
                                <!-- //toggle de sesiones próximas -->
                                <p class="text-lg">Sesiones próximas</p>
                                <Icon :name="isFutureSessionsVisible
                                    ? 'fa6-solid:chevron-down'
                                    : 'fa6-solid:chevron-right'
                                    " />
                            </div>
                            <div class="overflow-x-auto" id="futureSessions" v-show="isFutureSessionsVisible">
                                <div v-if="futureSessionsLoading">
                                    <CommonLoading />
                                </div>
                                <table v-else-if="futureSessions.length > 0"
                                    class="w-full table-auto bg-white text-left text-sm text-gray-500">
                                    <thead class="text-gray-400">
                                        <tr>
                                            <th scope="col" class="p-6 font-medium">Fecha</th>
                                            <th scope="col" class="p-6 font-medium">Hora</th>
                                            <th scope="col" class="p-6 font-medium">Modalidad</th>
                                            <th scope="col" class="p-6 font-medium">Formato</th>
                                            <th scope="col" class="p-6 font-medium">Alumnos</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr class="border-b" v-for="session in futureSessions">
                                            <td class="whitespace-nowrap px-6 py-4">
                                                {{ session.date }}
                                            </td>
                                            <td class="whitespace-nowrap px-6 py-4">
                                                {{ session.time }} hrs
                                            </td>
                                            <td class="whitespace-nowrap px-6 py-4">
                                                {{ session.modality }}
                                            </td>
                                            <td class="whitespace-nowrap px-6 py-4">
                                                {{ session.format }}
                                            </td>
                                            <td class="whitespace-nowrap px-6 py-4">
                                                {{ session.actual_assistant }}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                                <div v-else class="text-center text-gray-400">
                                    <p>No hay sesiones próximas</p>
                                </div>
                            </div>
                            <div class="flex items-center justify-between rounded-lg border px-5 py-3"
                                id="pastSessionsToggle" @click="togglePastSessions">
                                <!-- //toggle de sesiones pasadas -->
                                <p class="text-lg">Sesiones pasadas</p>
                                <Icon :name="isPastSessionsVisible
                                    ? 'fa6-solid:chevron-down'
                                    : 'fa6-solid:chevron-right'
                                    " />
                            </div>
                            <div class="overflow-x-auto" id="pastSessions" v-show="isPastSessionsVisible">
                                <div v-if="pastSessionsLoading">
                                    <CommonLoading />
                                </div>
                                <table v-else-if="pastSessions.length > 0"
                                    class="w-full table-auto bg-white text-left text-sm text-gray-500">
                                    <thead class="text-gray-400">
                                        <tr>
                                            <th scope="col" class="p-6 font-medium">Fecha</th>
                                            <th scope="col" class="p-6 font-medium">Hora</th>
                                            <th scope="col" class="p-6 font-medium">Modalidad</th>
                                            <th scope="col" class="p-6 font-medium">Formato</th>
                                            <th scope="col" class="p-6 font-medium">Alumnos</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr class="border-b" v-for="session in pastSessions">
                                            <td class="whitespace-nowrap px-6 py-4">
                                                {{ session.date }}
                                            </td>
                                            <td class="whitespace-nowrap px-6 py-4">
                                                {{ session.time }} hrs
                                            </td>
                                            <td class="whitespace-nowrap px-6 py-4">
                                                {{ session.modality }}
                                            </td>
                                            <td class="whitespace-nowrap px-6 py-4">
                                                {{ session.format }}
                                            </td>
                                            <td class="whitespace-nowrap px-6 py-4">
                                                {{ session.actual_assistant }}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                                <div v-else class="text-center text-gray-400">
                                    <p>No hay sesiones pasadas</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </CommonModal>
        </Teleport>
        <Teleport to="body">
            <!-- Modal para seleccionar fechas del reporte -->
            <CommonModal ref="reportModal">
                <div class="p-5">
                    <h3 class="mb-4 text-xl font-semibold">Generar Reporte</h3>
                    <div class="mb-4">
                        <label class="mb-2 block">Fecha de inicio:</label>
                        <input type="date" v-model="startDate" class="w-full rounded border p-2" />
                    </div>
                    <div class="mb-4">
                        <label class="mb-2 block">Fecha de término:</label>
                        <input type="date" v-model="endDate" class="w-full rounded border p-2" />
                    </div>
                    <div class="flex flex-col items-center gap-5 align-baseline sm:flex-row sm:justify-center">
                        <CommonButton @click="closeReportModal()" bg-color="secondary"
                            class="block w-full px-3 py-2 text-white">
                            Cancelar
                        </CommonButton>
                        <CommonButton @click="generateReport" bg-color="primary"
                            class="block w-full px-3 py-2 text-white">
                            Generar y Descargar Reporte
                        </CommonButton>
                    </div>
                </div>
            </CommonModal>
        </Teleport>
    </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const toast = useToast();
const runtimeConfig = useRuntimeConfig();
const isPastSessionsVisible = ref(false);
const isFutureSessionsVisible = ref(false);
const reportModal = ref<Modal | null>(null);
const startDate = ref("");
const endDate = ref("");

const showReportModal = () => {
    reportModal.value?.openModal();
};

const closeReportModal = () => {
    reportModal.value?.closeModal();
};

const toggleFutureSessions = () => {
    isFutureSessionsVisible.value = !isFutureSessionsVisible.value;
};
const togglePastSessions = () => {
    isPastSessionsVisible.value = !isPastSessionsVisible.value;
};

interface ReportStudent {
    first_name: string | null;
    last_name: string | null;
    email: string | null;
    phone: string | null;
}

interface ReportSession {
    session_id: number;
    date: string;
    time: string;
    format: string;
    modality: string;
    type: string; // Grupal, Personalizado Individual o Personalizado Dupla
    credits: number;
    groups: { dupla: boolean; students: ReportStudent[] }[];
}

interface ApiResponseReport {
    success: boolean;
    message?: string;
    data: {
        professional: { user_id: number; first_name: string; last_name: string; title: string | null; email: string };
        start_date: string;
        end_date: string;
        total_sessions: number;
        total_credits: number;
        summary: { type: string; modality: string; sessions: number; credits: number }[];
        sessions: ReportSession[];
    };
}

interface Session {
    session_id: number;
    date: string;
    time: string;
    available: boolean;
    modality: string;
    format: string;
    link: string;
    actual_assistant: number;
    type: string;
    coordinates: string | null;
    professional: Professional;
}
interface Professional {
    user_id: number;
    first_name: string;
    last_name: string;
    title: string;
    phone: string | null;
    email: string;
    enabled: boolean;
    visibility: boolean;
}

const modal = ref<Modal | null>(null);

const openModal = () => {
    modal.value?.openModal();
};

const props = defineProps<{
    professional: Professional | null;
    futureSessions: Session[];
    pastSessions: Session[];
    futureSessionsLoading: boolean;
    pastSessionsLoading: boolean;
}>();

defineExpose({
    openModal,
});

const disableUser = async () => {
    if (!props.professional) return;
    const response = await $fetch<APIResponse>(
        `${runtimeConfig.public.apiBase}/admin/disable-account`,
        {
            method: "POST",
            credentials: "include",
            body: {
                user_id: props.professional.user_id,
            },
        },
    );
    if (response.success) {
        toast.success("Usuario deshabilitado");
        modal.value?.closeModal();
        reloadNuxtApp();
    } else {
        toast.error("Error al deshabilitar usuario");
    }
};
const enableUser = async () => {
    if (!props.professional) return;
    const response = await $fetch<APIResponse>(
        `${runtimeConfig.public.apiBase}/admin/enable-account`,
        {
            method: "POST",
            credentials: "include",
            body: {
                user_id: props.professional.user_id,
            },
        },
    );
    if (response.success) {
        toast.success("Usuario habilitado");
        modal.value?.closeModal();
        reloadNuxtApp();
    } else {
        toast.error("Error al habilitar usuario");
    }
};

const toggleVisibility = async () => {
    if (!props.professional) return;
    const response = await $fetch<APIResponse>(
        `${runtimeConfig.public.apiBase}/admin/toggle-visibility`,
        {
            method: "PUT",
            credentials: "include",
            body: {
                user_id: props.professional.user_id,
                visibility: !props.professional.visibility
            },
        },
    );
    if (response.success) {
        toast.success("Visibilidad del perfil actualizada");
        modal.value?.closeModal();
        reloadNuxtApp();
    } else {
        toast.error("Error al actualizar la visibilidad del perfil");
    }
};

const resetPassword = async () => {
    if (!props.professional || !props.professional.email) return;
    try {
        const response = await $fetch("/api/auth/send-reset-password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: {
                email: props.professional?.email,
            },
        });

        if (response.success) {
            toast.success(
                "Correo de verificación enviado. Se ha enviado un correo para restablecer la contraseña a la dirección de correo del profesional",
            );
        } else {
            toast.error(response.message);
        }
    } catch (error) {
        console.log(error);
        toast.error("No se pudo enviar el correo de verificación");
    }
};
// ---------- Reporte en PDF ----------
const BRAND: [number, number, number] = [0, 164, 232];
const TEXT: [number, number, number] = [38, 50, 58];
const MUTED: [number, number, number] = [102, 112, 122];
const CHIP = { individual: [232, 246, 253], dupla: [238, 246, 221], border: [205, 220, 228] };
const DUPLA_TAG: [number, number, number] = [92, 112, 10];

// "2026-03-25" -> "25-03-2026"
const toChileDate = (iso: string) => iso.split("-").reverse().join("-");

const fullName = (s: ReportStudent) => [s.first_name, s.last_name].filter(Boolean).join(" ");

// En una dupla, cada integrante va en una tarjeta interior con este margen respecto del chip.
const MEMBER_INSET = 1.4;

type ChipLine = { text: string; bold: boolean; tag?: boolean; member?: number };

// Líneas de cada chip: solo los datos que existen, sin rellenos como "null" o "Sin datos".
// En duplas, cada línea indica a qué integrante pertenece (member) y entre integrantes queda una línea libre.
const chipLines = (doc: jsPDF, group: ReportSession["groups"][number], width: number) => {
    const lines: ChipLine[] = [];
    const push = (text: string, bold: boolean, extra: Partial<ChipLine> = {}, w = width) => {
        doc.setFont("helvetica", bold ? "bold" : "normal");
        doc.setFontSize(7.5);
        for (const part of doc.splitTextToSize(text, w) as string[]) {
            if (part) lines.push({ text: part, bold, ...extra });
        }
    };
    if (group.dupla) push("DUPLA · 1 crédito para ambos", true, { tag: true });
    group.students.forEach((st, i) => {
        const member = group.dupla ? i : undefined;
        const w = group.dupla ? width - MEMBER_INSET * 2 : width;
        if (group.dupla && i > 0) lines.push({ text: "", bold: false }); // separación entre integrantes
        const name = fullName(st);
        const contact = [st.email, st.phone].filter(Boolean).join(" · ");
        if (name) push(name, true, { member }, w);
        if (contact) push(contact, false, { member }, w);
        if (!name && !contact) push("—", false, { member }, w);
    });
    doc.setFont("helvetica", "normal");
    return lines;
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

const buildReportPdf = async (report: ApiResponseReport["data"]) => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const margin = 14;
    let y = 14;

    // Cabecera
    const logo = await loadLogo();
    if (logo) {
        doc.addImage(logo.data, "PNG", margin, y, 42, 42 * logo.ratio);
    }
    doc.setTextColor(...MUTED);
    doc.setFontSize(8.5);
    doc.text(`Emitido el ${new Date().toLocaleString("es-CL", { dateStyle: "long", timeStyle: "short" })}`, pageW - margin, y + 4, { align: "right" });
    y += logo ? 42 * logo.ratio + 8 : 6;

    doc.setTextColor(...TEXT);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Reporte de sesiones realizadas", margin, y);
    y += 7;

    const { professional } = report;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const info: [string, string][] = [
        ["Profesional", [professional.first_name, professional.last_name].filter(Boolean).join(" ")],
        ["Título", professional.title ?? ""],
        ["Correo", professional.email],
        ["Período", `${toChileDate(report.start_date)} al ${toChileDate(report.end_date)}`],
    ];
    for (const [label, value] of info.filter(([, v]) => v)) {
        doc.setFont("helvetica", "bold");
        doc.text(`${label}:`, margin, y);
        doc.setFont("helvetica", "normal");
        doc.text(value, margin + 24, y);
        y += 5;
    }
    y += 3;

    // Resumen por tipo de sesión
    autoTable(doc, {
        startY: y,
        margin: { left: margin, right: margin },
        head: [["Tipo de sesión", "Modalidad", "Sesiones", "Créditos"]],
        body: report.summary.map((r) => [r.type, r.modality, r.sessions, r.credits]),
        foot: [["Total", "", report.total_sessions, report.total_credits]],
        theme: "grid",
        styles: { fontSize: 9, textColor: TEXT, cellPadding: 2 },
        headStyles: { fillColor: BRAND, textColor: 255 },
        footStyles: { fillColor: [241, 246, 248], textColor: TEXT, fontStyle: "bold" },
        columnStyles: { 2: { halign: "right", cellWidth: 25 }, 3: { halign: "right", cellWidth: 25 } },
        didParseCell: (data) => {
            if (data.column.index >= 2) data.cell.styles.halign = "right";
        },
    });

    // Detalle tipo cartola: de la sesión más antigua a la más reciente
    const studentsCol = 82;
    const chipPad = 1.6;
    const chipTextW = studentsCol - 4 - chipPad * 2;
    const lineH = (7.5 * doc.getLineHeightFactor()) / doc.internal.scaleFactor;
    const chipsByRow = report.sessions.map((s) => s.groups.map((g) => chipLines(doc, g, chipTextW)));

    autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 8,
        margin: { left: margin, right: margin },
        head: [["#", "Fecha", "Hora", "Sesión", "Alumnos", "Créditos"]],
        // La columna Alumnos lleva líneas de relleno para reservar el alto; el contenido se dibuja como chips.
        body: report.sessions.map((s, i) => [
            i + 1,
            toChileDate(s.date),
            s.time,
            `${s.type}\n${s.modality}`,
            chipsByRow[i].map((lines) => lines.map(() => " ").join("\n")).join("\n \n"),
            s.credits,
        ]),
        foot: [["", "", "", "", "Total de créditos", report.total_credits]],
        theme: "grid",
        rowPageBreak: "avoid",
        styles: { fontSize: 9, textColor: TEXT, cellPadding: 2, valign: "top" },
        headStyles: { fillColor: BRAND, textColor: 255 },
        footStyles: { fillColor: [241, 246, 248], textColor: TEXT, fontStyle: "bold" },
        columnStyles: {
            0: { cellWidth: 8, halign: "right", textColor: MUTED },
            1: { cellWidth: 22 },
            2: { cellWidth: 14 },
            4: { cellWidth: studentsCol, fontSize: 7.5, cellPadding: { top: 2, right: 2, bottom: 3.5, left: 2 } },
            5: { cellWidth: 17, halign: "right" },
        },
        didParseCell: (data) => {
            if (data.section === "foot" && data.column.index >= 4) data.cell.styles.halign = "right";
        },
        didDrawCell: (data) => {
            if (data.section !== "body" || data.column.index !== 4) return;
            const groups = report.sessions[data.row.index].groups;
            // El alto reservado es (líneas + separadores) × lineH; el margen del chip se descuenta del separador.
            let cy = data.cell.y + 2 - chipPad / 2;
            chipsByRow[data.row.index].forEach((lines, gi) => {
                const h = lines.length * lineH + chipPad;
                const fill = groups[gi].dupla ? CHIP.dupla : CHIP.individual;
                doc.setFillColor(fill[0], fill[1], fill[2]);
                doc.setDrawColor(CHIP.border[0], CHIP.border[1], CHIP.border[2]);
                doc.roundedRect(data.cell.x + 2, cy, studentsCol - 4, h, 1.5, 1.5, "FD");

                // Dupla: una tarjeta blanca por integrante dentro del chip verde.
                const top = (li: number) => cy + chipPad / 2 + lineH * li;
                const members = new Set(lines.filter((l) => l.member !== undefined).map((l) => l.member as number));
                members.forEach((m) => {
                    const first = lines.findIndex((l) => l.member === m);
                    const count = lines.filter((l) => l.member === m).length;
                    doc.setFillColor(255, 255, 255);
                    doc.roundedRect(data.cell.x + 2 + MEMBER_INSET, top(first) - 0.4, studentsCol - 4 - MEMBER_INSET * 2, count * lineH + 0.8, 1, 1, "FD");
                });

                doc.setFontSize(7.5);
                lines.forEach((line, li) => {
                    if (!line.text) return;
                    doc.setFont("helvetica", line.bold ? "bold" : "normal");
                    if (line.tag) doc.setTextColor(...DUPLA_TAG);
                    else doc.setTextColor(...TEXT);
                    const x = data.cell.x + 2 + chipPad + (line.member !== undefined ? MEMBER_INSET : 0);
                    doc.text(line.text, x, top(li) + lineH * 0.78);
                });
                doc.setTextColor(...TEXT);
                doc.setFont("helvetica", "normal");
                cy += h + Math.max(lineH - chipPad, 0.8);
            });
        },
    });

    // Pie de página en todas las hojas
    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
        doc.setPage(p);
        doc.setFontSize(8);
        doc.setTextColor(...MUTED);
        const footY = doc.internal.pageSize.getHeight() - 8;
        doc.text("Entrena en Casa · Reporte de sesiones realizadas", margin, footY);
        doc.text(`Página ${p} de ${pages}`, pageW - margin, footY, { align: "right" });
    }

    const safe = (v: string) => v.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w-]+/g, "_");
    doc.save(`Reporte_${safe(professional.first_name)}_${safe(professional.last_name)}_${report.start_date}_${report.end_date}.pdf`);
};

const generateReport = async () => {
    if (!props.professional) {
        toast.error("No has seleccionado un profesional válido, reintentalo nuevamente.");
        return;
    }
    if (!startDate.value || !endDate.value) {
        toast.error("Debes seleccionar una fecha de inicio y una fecha de término.");
        return;
    }
    if (startDate.value > endDate.value) {
        toast.error("La fecha de inicio no puede ser posterior a la fecha de término.");
        return;
    }

    try {
        const response = await $fetch<ApiResponseReport>(
            `${runtimeConfig.public.apiBase}/admin/professional-report`,
            {
                method: "POST",
                credentials: "include",
                body: {
                    user_id: props.professional.user_id,
                    start_date: startDate.value,
                    end_date: endDate.value,
                },
            },
        );

        if (!response.success) {
            toast.error(response.message || "Error al generar el reporte");
            return;
        }
        if (response.data.sessions.length === 0) {
            toast.info("No hay sesiones realizadas con créditos cobrados en ese período.");
            return;
        }

        await buildReportPdf(response.data);
        toast.success("Reporte generado y descargado exitosamente");
        closeReportModal();
    } catch (error: any) {
        console.error(error);
        toast.error(error?.data?.message || "Error al generar el reporte");
    }
};
const deleteUser = async () => {
    if (!props.professional) return;
    if (!confirm(`¿Estás seguro de que deseas eliminar al usuario ${props.professional.first_name} ${props.professional.last_name}? Esta acción no se puede deshacer.`)) {
        return;
    }
    try {
        const response = await $fetch<APIResponse>(
            `${runtimeConfig.public.apiBase}/admin/delete-account`,
            {
                method: "DELETE",
                credentials: "include",
                body: {
                    user_id: props.professional.user_id,
                    user_type: 1
                },
            },
        );
        if (response.success) {
            toast.success("Usuario eliminado");
            modal.value?.closeModal();
            reloadNuxtApp();
        } else {
            toast.error("Error al eliminar usuario");
        }
    } catch (error) {
        console.error("Error al eliminar usuario:", error);
        toast.error("Error al eliminar usuario");
    }
};
</script>
