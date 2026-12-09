<template>
    <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
                <NuxtLink to="/user/dashboard/credits" class="mb-2 inline-flex items-center text-sm font-medium text-secondary">
                    <Icon name="material-symbols:chevron-left-rounded" class="text-xl" />
                    Volver a créditos
                </NuxtLink>
                <h3 class="text-xl font-semibold">Historial de compras</h3>
                <p class="text-sm text-gray-500">Todas tus compras: vigentes, agotadas y vencidas.</p>
            </div>
            <CommonButton
                class="px-4 py-2 text-white"
                bg-color="primary"
                :disabled="!purchases.length || downloading"
                :loading="downloading"
                @click="downloadReport"
            >
                <Icon name="fa6-solid:file-pdf" class="mr-2" />
                Descargar PDF
            </CommonButton>
        </div>

        <div class="rounded-xl border bg-white px-4 py-5 shadow-[0px_4px_50px_-16px_rgba(0,0,0,0.1)] sm:px-6">
            <CommonLoading v-if="pending" text="Cargando compras" />
            <p v-else-if="error || !data?.success" class="text-center text-red-500">
                No se pudo cargar el historial de compras. Intenta de nuevo más tarde.
            </p>
            <p v-else-if="purchases.length === 0" class="text-center text-gray-600">Aún no tienes compras registradas.</p>

            <div v-else class="overflow-x-auto">
                <table class="w-full min-w-[720px] text-left text-sm text-gray-600">
                    <thead class="border-b text-xs uppercase text-gray-400">
                        <tr>
                            <th class="px-3 py-3 font-medium">Fecha</th>
                            <th class="px-3 py-3 font-medium">Plan</th>
                            <th class="px-3 py-3 text-right font-medium">Compradas</th>
                            <th class="px-3 py-3 text-right font-medium">Usadas</th>
                            <th class="px-3 py-3 text-right font-medium">Restantes</th>
                            <th class="px-3 py-3 font-medium">Vence</th>
                            <th class="px-3 py-3 font-medium">Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="purchase in purchases" :key="purchase.transaction_id" class="border-b last:border-0">
                            <td class="whitespace-nowrap px-3 py-3">{{ toChileDate(purchase.purchase_date) }}</td>
                            <td class="px-3 py-3">
                                <p class="font-medium text-gray-800">
                                    {{ creditLabel(purchase.credit_type, purchase.format_credit) }}
                                </p>
                                <p v-if="purchase.linked_user" class="text-xs text-gray-500">
                                    Dupla con {{ purchase.linked_user.email }}
                                </p>
                            </td>
                            <td class="px-3 py-3 text-right">{{ purchase.purchase_credits }}</td>
                            <td class="px-3 py-3 text-right">{{ purchase.used_credits }}</td>
                            <td class="px-3 py-3 text-right">
                                {{ purchaseStatus(purchase) === "Vigente" ? purchase.available_credits : 0 }}
                            </td>
                            <td class="whitespace-nowrap px-3 py-3">{{ toChileDate(purchase.expiration_date) }}</td>
                            <td class="px-3 py-3">
                                <span
                                    class="inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium"
                                    :class="statusClass[purchaseStatus(purchase)]"
                                >
                                    {{ purchaseStatusDetail(purchase) }}
                                </span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { creditLabel, toChileDate } from "~/composables/reports/usePdfReport";
import {
    buildPurchaseReportPdf,
    purchaseStatus,
    purchaseStatusDetail,
    type PurchaseRecord,
    type PurchaseStatus,
} from "~/composables/reports/usePurchaseReport";

const config = useRuntimeConfig();
const toast = useToast();
const userStore = useUserStore();

// El backend toma al estudiante de la sesión: no se envía su id.
const { data, pending, error } = await useFetch<{ success: boolean; message: string; purchases: PurchaseRecord[] }>(
    `${config.public.apiBase}/student/purchases`,
    { method: "GET", credentials: "include", lazy: true },
);

const purchases = computed(() => data.value?.purchases ?? []);

const statusClass: Record<PurchaseStatus, string> = {
    Vigente: "bg-emerald-100 text-emerald-700",
    Agotado: "bg-gray-100 text-gray-600",
    Vencido: "bg-red-100 text-red-700",
};

const downloading = ref(false);
const downloadReport = async () => {
    if (!purchases.value.length) return;
    downloading.value = true;
    try {
        const user = userStore.user as (Student & { first_name?: string; last_name?: string }) | null;
        await buildPurchaseReportPdf(purchases.value, {
            first_name: user?.first_name,
            last_name: user?.last_name,
            email: user?.email,
        });
    } catch (e) {
        console.error(e);
        toast.error("No se pudo generar el PDF del historial de compras");
    } finally {
        downloading.value = false;
    }
};

const { setSEO } = useSEO();
setSEO({
    title: "Historial de compras - Entrena en Casa",
    description: "Revisa todas tus compras de sesiones y descarga el historial en PDF.",
    keywords: ["historial de compras", "planes de entrenamiento", "créditos entrena en casa"],
    image: "/SEO/user/dashboard/credits.png",
    type: "website",
});
</script>
