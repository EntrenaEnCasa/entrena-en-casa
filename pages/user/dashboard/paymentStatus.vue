<template>
    <div class="space-y-4">
        <div v-if="pending">
            <CommonLoading />
            <p class="tetx-xl">Cargando información del pago</p>
        </div>
        <div v-else-if="error">
            <p>Hubo un error al consultar el estado de la transacción</p>
        </div>
        <div v-else-if="!data">
            <p>No se encontró información del pago</p>
        </div>
        <div v-else-if="data" class="mx-auto flex max-w-2xl justify-center text-center">
            <div v-if="data.response.status == 1" class="space-y-5">
                <div>
                    <h3 class="mb-2 text-4xl font-bold">¡Esperando!</h3>
                    <p>El pago está pendiente de ser procesado.</p>
                </div>
                <div class="inline-flex rounded-full bg-yellow-50 p-12">
                    <Icon name="fa6-solid:circle-exclamation" class="text-9xl text-yellow-500" />
                </div>
                <div>
                    <p class="mb-4">
                        Puedes volver a intentar comprar un plan en la página de créditos.
                    </p>
                    <CommonButton
                        @click="() => $router.push('/user/dashboard/credits')"
                        bg-color="primary"
                        class="px-4 py-2"
                    >
                        Ir a creditos
                    </CommonButton>
                </div>
            </div>
            <div v-else-if="data.response.status == 2" class="space-y-5">
                <div>
                    <h3 class="mb-2 text-4xl font-bold">¡Pago exitoso!</h3>
                    <p>Tu pago se ha procesado correctamente.</p>
                </div>
                <div class="inline-flex rounded-full bg-primary-50/30 p-12">
                    <Icon name="fa6-solid:circle-check" class="text-9xl text-primary" />
                </div>
                <div>
                    <p class="mb-4">
                        Se cargará a tu cuenta el plan contratado, puedes revisarlo en la página de
                        créditos.
                    </p>
                    <CommonButton
                        @click="() => $router.push('/user/dashboard/credits')"
                        bg-color="primary"
                        class="px-4 py-2"
                    >
                        Ir a créditos
                    </CommonButton>
                </div>
            </div>
            <div
                v-else-if="data.response.status == 3 || data.response.status == 4"
                class="space-y-5"
            >
                <div>
                    <h3 class="mb-2 text-4xl font-bold">¡Oops!</h3>
                    <p>
                        El pago no ha concluido correctamente o se ha sobrepasado el tiempo de
                        espera para efectuar transacción.
                    </p>
                </div>
                <div class="inline-flex rounded-full bg-tertiary-50/30 p-12">
                    <Icon name="fa6-solid:circle-check" class="text-9xl text-tertiary" />
                </div>
                <div>
                    <p class="mb-4">
                        Puedes volver a intentar comprar un plan en la página de créditos, o si así
                        lo deseas, también puedes consultar por ayuda a nuestro jefe de servicio al
                        cliente, Jorge.
                    </p>
                    <div class="inline-flex gap-3">
                        <CommonButton
                            @click="() => $router.push('/user/dashboard/credits')"
                            bg-color="tertiary"
                            class="px-4 py-2"
                        >
                            Volver a créditos
                        </CommonButton>
                        <CommonButton @click="goToWhatsapp" bg-color="secondary" class="px-4 py-2">
                            Hablar vía whatsapp
                        </CommonButton>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script setup lang="ts">
import { usePaymentStore } from "~/stores/PaymentStore";
import { useToast } from "vue-toastification";

const toast = useToast();
const config = useRuntimeConfig();

interface PaymentStatusResponse extends APIResponse {
    response: Payment;
}

interface PlanResponse {
    success: boolean;
    message: string;
    plan?: {
        credit_quantity: number;
        format_credit: "Individual" | "Dupla" | "Grupal";
        credit_type: "PP" | "PO" | "GP" | "GO";
        expiration_time: string;
    };
}

interface Payment {
    flowOrder: number;
    commerceOrder: string;
    requestDate: string;
    status: 1 | 2 | 3 | 4;
    subject: string;
}

const paymentStore = usePaymentStore();
const { data: planData } = await useFetch<PlanResponse>(
    `${config.public.apiBase}/user/plans/${paymentStore.flowTransaction?.plan_id}`,
    {
        method: "GET",
        lazy: true,
    },
);

const { data, error, pending } = await useFetch<PaymentStatusResponse>(
    "/api/payment/paymentStatus",
    {
        method: "GET",
        query: {
            flowOrder: paymentStore.flowTransaction?.flowOrder,
        },
        lazy: true,
    },
);

const getStatus = (status: number) => {
    switch (status) {
        case 1:
            return "Pendiente";
        case 2:
            return "Pagado";
        case 3:
            return "Rechazado";
        case 4:
            return "Anulado";
        default:
            return "Desconocido";
    }
};

const goToWhatsapp = async () => {
    await navigateTo(
        "https://wa.me/56971370313?text=Hola%20Jorge,%20necesito%20ayuda%20con%20mi%20pago%20en%20la%20plataforma.",
        {
            external: true,
            open: {
                target: "_blank",
            },
        },
    );
};

const sendDuplaEmail = async () => {
    const beneficiary = paymentStore.flowTransaction?.duplaBeneficiary;
    if (!beneficiary || !planData.value?.plan) return;

    const senderEmail = userStore.user?.email || beneficiary.email;
    const senderName = userStore.user?.email || senderEmail;

    const response = await $fetch<{ success: boolean; message?: string }>(
        "/api/dupla/add-user/send-new-user-email",
        {
            method: "POST",
            body: {
                sender_name: senderName,
                sender_email: senderEmail,
                recipient_email: beneficiary.email,
                credit_quantity: planData.value.plan.credit_quantity,
                format: getFormatLabel(planData.value.plan.credit_type, planData.value.plan.format_credit),
                modality: getModalityLabel(planData.value.plan.credit_type),
                expiration_date: planData.value.plan.expiration_time,
                has_account: !beneficiary.created,
            },
        },
    );

    if (!response.success) {
        toast.error(response.message || "No se pudo enviar el correo del beneficiario");
    }
};

const deleteCreatedDuplaUser = async () => {
    const beneficiary = paymentStore.flowTransaction?.duplaBeneficiary;
    if (!beneficiary?.created) return;

    await $fetch("/api/gift/abort-gift/delete-student", {
        method: "POST",
        body: {
            user_id: beneficiary.user_id,
        },
    });
};

const getFormatLabel = (creditType: string, creditFormat: string) => {
    if (creditType === "PP" && creditFormat === "Dupla") return "Personalizado Presencial Dupla";
    if (creditType === "PP") return "Personalizado Presencial";
    if (creditType === "GP") return "Grupal Presencial";
    if (creditType === "PO" && creditFormat === "Dupla") return "Personalizado Online Dupla";
    if (creditType === "PO") return "Personalizado Online";
    if (creditType === "GO") return "Grupal Online";
    return "";
};

const getModalityLabel = (creditType: string) => {
    return creditType === "PO" || creditType === "GO" ? "Online" : "Presencial";
};

watch(
    () => data.value?.response.status,
    async (status) => {
        if (status === 2) {
            await sendDuplaEmail();
            paymentStore.setFlowTransaction(null);
        }

        if (status === 3 || status === 4) {
            await deleteCreatedDuplaUser();
            paymentStore.setFlowTransaction(null);
        }
    },
    { immediate: true },
);
</script>
