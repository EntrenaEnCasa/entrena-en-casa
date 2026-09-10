<template>
    <div>
        <Teleport to="body">
            <CommonModal ref="modal">
                <div class="w-full text-center">
                    <div
                        class="mx-auto mb-8 mt-5 grid w-10/12 grid-cols-1 place-items-center justify-center text-center lg:grid-cols-2 lg:text-start"
                    >
                        <div class="mb-5 space-y-2 px-1">
                            <h3 class="text-gray-500">Nombre</h3>
                            <p
                                class="text-2xl font-medium text-gray-700"
                                v-if="student?.first_name"
                            >
                                {{ student?.first_name }}
                                {{ student?.last_name }}
                            </p>
                            <p class="text-2xl font-medium text-gray-700" v-else>Sin datos</p>
                        </div>

                        <div class="mb-5 space-y-2 px-1">
                            <h3 class="text-gray-500">Correo electrónico</h3>
                            <p class="text-2xl font-medium text-gray-700">
                                {{ student?.email }}
                            </p>
                        </div>
                    </div>
                    <div class="overflow-hidden px-10 lg:w-full">
                        <div class="mb-5 flex items-center justify-between">
                            <h3 class="mx-auto text-2xl">Modificar Plan</h3>
                        </div>
                        <table
                            class="mx-auto mb-7 table-auto bg-white text-center text-sm"
                            v-if="plan"
                        >
                            <thead class="text-gray-400">
                                <tr>
                                    <th scope="col" class="font-medium"></th>
                                    <th scope="col" class="font-medium"></th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td class="px-6 py-2">
                                        <div class="mx-auto mb-5 grid w-5/6 grid-cols-2 gap-5">
                                            <p class="text-right font-light">Plan</p>
                                            <p class="text-left font-bold">
                                                {{
                                                    getFormattedCreditType(
                                                        plan.credit_type,
                                                        plan.format_credit,
                                                    )
                                                }}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td class="mx-auto mb-5 grid w-4/6 grid-cols-2 gap-5">
                                        <p class="text-right font-light">
                                            Cantidad de sesiones compradas
                                        </p>
                                        <div class="flex items-center">
                                            <div
                                                v-if="
                                                    plan.credit_type === 'PP' &&
                                                    plan.format_credit === 'Dupla'
                                                "
                                            >
                                                <div class="whitespace-nowrap text-primary">
                                                    <Icon
                                                        name="material-symbols:supervisor-account-rounded"
                                                        class="text-3xl"
                                                    />
                                                    <Icon
                                                        name="mdi:weight-lifter"
                                                        class="text-3xl"
                                                    />
                                                </div>
                                            </div>
                                            <div
                                                v-else-if="
                                                    plan.credit_type === 'PP' &&
                                                    plan.format_credit === 'Individual'
                                                "
                                            >
                                                <div class="whitespace-nowrap text-primary">
                                                    <Icon name="ion:person" class="text-2xl" />
                                                    <Icon
                                                        name="mdi:weight-lifter"
                                                        class="text-3xl"
                                                    />
                                                </div>
                                            </div>
                                            <div v-else-if="plan.credit_type === 'GP'">
                                                <div class="whitespace-nowrap text-primary">
                                                    <Icon
                                                        name="mdi:account-multiple-plus"
                                                        class="text-2xl"
                                                    />
                                                    <Icon
                                                        name="mdi:weight-lifter"
                                                        class="text-3xl"
                                                    />
                                                </div>
                                            </div>
                                            <div
                                                v-else-if="
                                                    plan.credit_type === 'PO' &&
                                                    plan.format_credit === 'Dupla'
                                                "
                                            >
                                                <div class="whitespace-nowrap text-primary">
                                                    <Icon
                                                        name="material-symbols:supervisor-account-rounded"
                                                        class="text-2xl"
                                                    />
                                                    <Icon
                                                        name="material-symbols:laptop-mac-outline"
                                                        class="text-3xl"
                                                    />
                                                </div>
                                            </div>
                                            <div
                                                v-else-if="
                                                    plan.credit_type === 'PO' &&
                                                    plan.format_credit === 'Individual'
                                                "
                                            >
                                                <div class="whitespace-nowrap text-primary">
                                                    <Icon name="ion:person" class="text-2xl" />
                                                    <Icon
                                                        name="material-symbols:laptop-mac-outline"
                                                        class="text-3xl"
                                                    />
                                                </div>
                                            </div>
                                            <div v-else-if="plan.credit_type === 'GO'">
                                                <div class="whitespace-nowrap text-primary">
                                                    <Icon
                                                        name="mdi:account-multiple-plus"
                                                        class="text-2xl"
                                                    />
                                                    <Icon
                                                        name="material-symbols:laptop-mac-outline"
                                                        class="text-3xl"
                                                    />
                                                </div>
                                            </div>
                                            <p class="ml-3 font-bold">
                                                {{ plan?.available_credits + plan?.used_credits }}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td class="mx-auto mb-5 grid w-4/6 grid-cols-2 gap-5">
                                        <p class="text-right font-light">
                                            Cantidad de créditos restantes disponibles
                                        </p>
                                        <div class="flex items-center">
                                            <div
                                                v-if="
                                                    plan.credit_type === 'PP' &&
                                                    plan.format_credit === 'Dupla'
                                                "
                                            >
                                                <div class="whitespace-nowrap text-primary">
                                                    <Icon
                                                        name="material-symbols:supervisor-account-rounded"
                                                        class="text-3xl"
                                                    />
                                                    <Icon
                                                        name="mdi:weight-lifter"
                                                        class="text-3xl"
                                                    />
                                                </div>
                                            </div>
                                            <div
                                                v-else-if="
                                                    plan.credit_type === 'PP' &&
                                                    plan.format_credit === 'Individual'
                                                "
                                            >
                                                <div class="whitespace-nowrap text-primary">
                                                    <Icon name="ion:person" class="text-2xl" />
                                                    <Icon
                                                        name="mdi:weight-lifter"
                                                        class="text-3xl"
                                                    />
                                                </div>
                                            </div>
                                            <div v-else-if="plan.credit_type === 'GP'">
                                                <div class="whitespace-nowrap text-primary">
                                                    <Icon
                                                        name="mdi:account-multiple-plus"
                                                        class="text-2xl"
                                                    />
                                                    <Icon
                                                        name="mdi:weight-lifter"
                                                        class="text-3xl"
                                                    />
                                                </div>
                                            </div>
                                            <div
                                                v-else-if="
                                                    plan.credit_type === 'PO' &&
                                                    plan.format_credit === 'Dupla'
                                                "
                                            >
                                                <div class="whitespace-nowrap text-primary">
                                                    <Icon
                                                        name="material-symbols:supervisor-account-rounded"
                                                        class="text-2xl"
                                                    />
                                                    <Icon
                                                        name="material-symbols:laptop-mac-outline"
                                                        class="text-3xl"
                                                    />
                                                </div>
                                            </div>
                                            <div
                                                v-else-if="
                                                    plan.credit_type === 'PO' &&
                                                    plan.format_credit === 'Individual'
                                                "
                                            >
                                                <div class="whitespace-nowrap text-primary">
                                                    <Icon name="ion:person" class="text-2xl" />
                                                    <Icon
                                                        name="material-symbols:laptop-mac-outline"
                                                        class="text-3xl"
                                                    />
                                                </div>
                                            </div>
                                            <div v-else-if="plan.credit_type === 'GO'">
                                                <div class="whitespace-nowrap text-primary">
                                                    <Icon
                                                        name="mdi:account-multiple-plus"
                                                        class="text-2xl"
                                                    />
                                                    <Icon
                                                        name="material-symbols:laptop-mac-outline"
                                                        class="text-3xl"
                                                    />
                                                </div>
                                            </div>
                                            <p class="ml-3 font-bold">
                                                {{ plan?.available_credits }}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td class="px-6 py-2">
                                        <div class="mx-auto mb-5 grid w-5/6 grid-cols-2 gap-5">
                                            <p class="text-right font-light">
                                                Fecha de expiración actual
                                            </p>
                                            <p class="text-left font-bold">
                                                {{ formatDate(plan?.expiration_date) }}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td class="px-6 py-2">
                                        <div class="mx-auto mb-5 grid w-5/6 grid-cols-2 gap-5">
                                            <p class="text-right font-light">
                                                Fecha de expiración actual
                                            </p>
                                            <form>
                                                <input
                                                    type="date"
                                                    class="form-input"
                                                    v-model="newExpirationDate"
                                                />
                                            </form>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="plan.format_credit === 'Dupla'">
                                    <td class="px-6 py-2">
                                        <div class="mx-auto mb-5 grid w-5/6 grid-cols-2 gap-5">
                                            <p class="text-right font-light">Dupla actual</p>
                                            <div class="text-left font-bold">
                                                <p v-if="currentPartnerEmail">
                                                    {{ currentPartnerEmail }}
                                                </p>
                                                <p v-else class="font-normal text-gray-500">
                                                    No hay beneficiario asociado
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="plan.format_credit === 'Dupla'">
                                    <td class="px-6 py-2">
                                        <div class="mx-auto mb-5 grid w-5/6 grid-cols-2 gap-5">
                                            <p class="text-right font-light">Nuevo beneficiario</p>
                                            <div class="text-left">
                                                <div class="relative w-full">
                                                    <div
                                                        class="box-border w-full rounded-lg border bg-white px-5 py-3.5 text-sm text-gray-800"
                                                        :class="{ 'ring-2 ring-inset ring-primary': partnerSearchFocused }"
                                                    >
                                                        <input
                                                            type="text"
                                                            v-model="partnerSearchTerm"
                                                            placeholder="Busca por correo o nombre"
                                                            class="w-full outline-none"
                                                            @focus="partnerSearchFocused = true"
                                                            @blur="partnerSearchFocused = false"
                                                            @input="delayedSearchPartners"
                                                        />
                                                    </div>
                                                    <div
                                                        v-if="partnerSearchFocused && partnerSearchTerm"
                                                        class="absolute left-0 right-0 top-[110%] z-40 rounded-md border bg-white p-3 shadow-lg"
                                                    >
                                                        <CommonLoading v-if="partnerSearchLoading" text="Buscando" />
                                                        <ul v-else>
                                                            <li
                                                                v-if="partnerSearchResults.length === 0 && !partnerSearchLoading"
                                                                class="px-3 py-2 text-gray-500"
                                                            >
                                                                No se encontraron resultados
                                                            </li>
                                                            <li
                                                                v-for="result in partnerSearchResults"
                                                                :key="result.user_id"
                                                                class="cursor-pointer rounded px-3 py-2 hover:bg-gray-100"
                                                                @mousedown="selectPartner(result)"
                                                            >
                                                                <p v-if="result.first_name" class="font-medium">
                                                                    {{ result.first_name }} {{ result.last_name }}
                                                                </p>
                                                                <p v-else class="font-medium">
                                                                    {{ result.email }}
                                                                </p>
                                                                <p class="text-xs">{{ result.email }}</p>
                                                            </li>
                                                        </ul>
                                                    </div>
                                                </div>
                                                <div v-if="newPartner" class="mt-3">
                                                    <span class="inline-flex items-center rounded-full bg-secondary px-2.5 py-1.5 text-xs font-medium text-white">
                                                        <Icon
                                                            @click="removePartner"
                                                            class="mr-1 cursor-pointer text-lg"
                                                            name="fa6-solid:circle-xmark"
                                                        />
                                                        <span v-if="newPartner.first_name">
                                                            {{ newPartner.first_name }} {{ newPartner.last_name }}
                                                        </span>
                                                        <span v-else>
                                                            {{ newPartner.email }}
                                                        </span>
                                                    </span>
                                                </div>
                                                <div v-if="!newPartner" class="mt-3 w-full text-left">
                                                    <CommonInput
                                                        v-model="newPartnerEmail"
                                                        name="newPartnerEmail"
                                                        label="Correo del nuevo beneficiario si no existe"
                                                        placeholder="correo@ejemplo.com"
                                                    />
                                                    <p class="mt-1 text-xs text-gray-500">
                                                        Si no encuentras al beneficiario, escribe su correo y se creará un estudiante con ese correo.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="flex flex-col-reverse gap-2 p-5 sm:flex-row sm:justify-center">
                        <CommonButton bg-color="tertiary" class="px-4 py-2" @click="closeModal()">
                            Cancelar
                        </CommonButton>
                        <CommonButton class="px-4 py-2" @click="modifyPlan()">
                            Continuar
                        </CommonButton>
                    </div>
                </div>
            </CommonModal>
        </Teleport>
    </div>
</template>
<script setup lang="ts">
const modal = ref<Modal | null>(null);
const runtimeConfig = useRuntimeConfig();
import { useToast } from "vue-toastification";
const toast = useToast();
const userStore = useUserStore();

const newExpirationDate = ref(null as string | null);
const currentPartnerEmail = ref<string>("");
const newPartner = ref<Student | null>(null);
const newPartnerEmail = ref<string>("");
const partnerSearchTerm = ref("");
const partnerSearchFocused = ref(false);
const partnerSearchLoading = ref(false);
const partnerSearchResults = ref<Student[]>([]);
let partnerSearchTimeout: NodeJS.Timeout | null = null;

const modifyPlanLoading = ref(false);

const sendDuplaCreationEmail = async (recipientEmail: string) => {
    await $fetch(`${runtimeConfig.public.nuxtApiBase}/api/dupla/add-user/send-new-user-email`, {
        method: "POST",
        body: {
            sender_name: `${props.student?.first_name ?? "Administrador"} ${props.student?.last_name ?? ""}`.trim(),
            sender_email: props.student?.email ?? userStore.user?.email ?? "",
            recipient_email: recipientEmail,
            credit_quantity: props.plan?.available_credits ?? 0,
            format: props.plan?.format_credit ?? "",
            modality: props.plan?.credit_type ?? "",
            expiration_date: newExpirationDate.value,
            has_account: false,
        },
    });
};

const sendDuplaAddedEmail = async (recipientEmail: string, partnerName: string) => {
    await $fetch(`${runtimeConfig.public.nuxtApiBase}/api/email/send`, {
        method: "POST",
        body: {
            data: {
                from: "Entrena en casa <noreply@entrenaencasa.cl>",
                to: [recipientEmail],
                subject: "Se agregó un plan dupla a tu cuenta",
                html: `
                    <html>
                      <body style="margin:0;padding:0;background:#f6f6f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
                        <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;padding:24px;text-align:center;">
                          <img src="https://res.cloudinary.com/deg11anix/image/upload/v1710952923/logo-horizontal_rrgbm0.png" width="180" style="margin-bottom:24px;" />
                          <h1 style="font-size:28px;color:#333;margin:0 0 16px;">Se agregó un plan dupla a tu cuenta</h1>
                          <p style="font-size:16px;color:#333;margin:0 0 12px;">Ahora formas parte de un plan dupla asociado a <strong>${partnerName}</strong>.</p>
                          <p style="font-size:16px;color:#333;margin:0 0 12px;">Plan: <strong>${props.plan?.credit_type ?? ""} ${props.plan?.format_credit ?? ""}</strong></p>
                          <p style="font-size:16px;color:#333;margin:0 0 12px;">Vigencia hasta <strong>${newExpirationDate.value}</strong>.</p>
                        </div>
                      </body>
                    </html>
                `,
            },
        },
    });
};

const sendDuplaRemovedEmail = async (recipientEmail: string) => {
    await $fetch(`${runtimeConfig.public.nuxtApiBase}/api/email/send`, {
        method: "POST",
        body: {
            data: {
                from: "Entrena en casa <noreply@entrenaencasa.cl>",
                to: [recipientEmail],
                subject: "Fuiste removido de un plan dupla",
                html: `
                    <html>
                      <body style="margin:0;padding:0;background:#f6f6f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
                        <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;padding:24px;text-align:center;">
                          <img src="https://res.cloudinary.com/deg11anix/image/upload/v1710952923/logo-horizontal_rrgbm0.png" width="180" style="margin-bottom:24px;" />
                          <h1 style="font-size:28px;color:#333;margin:0 0 16px;">Tu dupla fue modificada</h1>
                          <p style="font-size:16px;color:#333;margin:0 0 12px;">Has sido removido/a de un plan dupla asociado a esta cuenta.</p>
                          <p style="font-size:16px;color:#333;margin:0 0 12px;">Si necesitas revisar los detalles, puedes ingresar a tu cuenta en Entrena en Casa.</p>
                        </div>
                      </body>
                    </html>
                `,
            },
        },
    });
};

const sendDuplaAdminModificationEmail = async (recipientEmail: string) => {
    const senderName = `Administrador`;

    await $fetch(`${runtimeConfig.public.nuxtApiBase}/api/email/send`, {
        method: "POST",
        body: {
            data: {
                from: "Entrena en casa <noreply@entrenaencasa.cl>",
                to: [recipientEmail],
                subject: "Tu dupla fue modificada por un administrador",
                html: `
                    <html>
                      <body style="margin:0;padding:0;background:#f6f6f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
                        <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;padding:24px;text-align:center;">
                          <img src="https://res.cloudinary.com/deg11anix/image/upload/v1710952923/logo-horizontal_rrgbm0.png" width="180" style="margin-bottom:24px;" />
                          <h1 style="font-size:28px;color:#333;margin:0 0 16px;">Tu dupla fue modificada</h1>
                          <p style="font-size:16px;color:#333;margin:0 0 12px;">Un administrador actualizó los beneficiarios asociados a tu plan dupla.</p>
                          <p style="font-size:16px;color:#333;margin:0 0 12px;">Si necesitas revisar los detalles, puedes ingresar a tu cuenta en Entrena en Casa.</p>
                        </div>
                      </body>
                    </html>
                `,
            },
        },
    });
};

interface Student {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    enabled: boolean;
    region: number;
}

interface Plan {
    transaction_id: number;
    credit_type: string;
    format_credit: string;
    used_credits: number;
    available_credits: number;
    expiration_date: string;
    linked_user?: null | {
        id: number;
        first_name: string | null;
        last_name: string | null;
        email: string;
    };
}

const props = defineProps<{
    student: Student | null;
    plan: Plan | null;
}>();

const openModal = () => {
    modal.value?.openModal();
    newExpirationDate.value = props.plan?.expiration_date ?? "";
    currentPartnerEmail.value = props.plan?.linked_user?.email ?? "";
    newPartner.value = null;
    newPartnerEmail.value = "";
    partnerSearchTerm.value = "";
    partnerSearchResults.value = [];
};

const closeModal = () => {
    cleanExpirationDate();
    modal.value?.closeModal();
};

const formatDate = (date: string): string => {
    const [year, month, day] = date.split("-").map(Number);
    const d = new Date(year, month - 1, day);
    return d.toLocaleString("es-ES", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
};

defineExpose({
    openModal,
});

const cleanExpirationDate = () => {
    newExpirationDate.value = "";
};

const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim().toLowerCase());

const delayedSearchPartners = () => {
    if (partnerSearchTimeout) clearTimeout(partnerSearchTimeout);
    partnerSearchTimeout = setTimeout(() => {
        if (partnerSearchTerm.value.trim() !== "") {
            searchPartners();
        } else {
            partnerSearchResults.value = [];
        }
    }, 500);
};

const searchPartners = async () => {
    partnerSearchLoading.value = true;
    try {
        const response = await $fetch<any>(`${runtimeConfig.public.apiBase}/admin/students/search`, {
            method: "POST",
            credentials: "include",
            body: {
                searchTerm: partnerSearchTerm.value,
            },
        });

        if (response.success) {
            partnerSearchResults.value = response.students.filter((student: Student) => student.user_id !== props.student?.user_id);
        } else {
            toast.error(response.message);
        }
    } catch (error) {
        console.error(error);
        toast.error("Error al buscar estudiantes");
    } finally {
        partnerSearchLoading.value = false;
    }
};

const selectPartner = (student: Student) => {
    newPartner.value = student;
    newPartnerEmail.value = "";
    partnerSearchTerm.value = "";
    partnerSearchResults.value = [];
};

const removePartner = () => {
    newPartner.value = null;
};

const modifyPlan = async () => {
    modifyPlanLoading.value = true;
    const planId = props.plan?.transaction_id ?? 0;
    let partnerWasCreated = false;
    const previousPartner = currentPartnerEmail.value;

    try {
        let payload: Record<string, unknown> = {
            transaction_id: planId,
            expiration_date: newExpirationDate.value,
        };

        if (props.plan?.format_credit === "Dupla") {
            if (!newPartner.value && !newPartnerEmail.value.trim()) {
                throw new Error("Debes seleccionar o ingresar el correo del nuevo beneficiario");
            }

            if (newPartnerEmail.value.trim() && !newPartner.value && !isValidEmail(newPartnerEmail.value)) {
                throw new Error("Debes ingresar un correo electrónico válido");
            }

            let resolvedPartner = newPartner.value;

            if (!resolvedPartner && newPartnerEmail.value.trim()) {
                const signUpResponse = await $fetch<{
                    success: boolean;
                    message: string;
                    created?: boolean;
                    user_id?: number;
                    email?: string;
                }>(`${runtimeConfig.public.nuxtApiBase}/api/dupla/add-user/sign-up`, {
                    method: "POST",
                    body: {
                        email: newPartnerEmail.value.trim().toLowerCase(),
                    },
                });

                if (!signUpResponse.success || !signUpResponse.user_id) {
                    throw new Error(signUpResponse.message || "No se pudo crear el beneficiario");
                }

                partnerWasCreated = Boolean(signUpResponse.created);

                resolvedPartner = {
                    user_id: signUpResponse.user_id,
                    first_name: "",
                    last_name: "",
                    email: signUpResponse.email ?? newPartnerEmail.value.trim().toLowerCase(),
                    enabled: true,
                    region: props.student?.region ?? 13,
                };
                newPartner.value = resolvedPartner;
            }

            payload = {
                ...payload,
                old_partner_id: props.plan?.linked_user?.id ?? null,
                new_partner_user_id: newPartner.value?.user_id ?? null,
                new_partner_email: resolvedPartner?.email ?? newPartnerEmail.value.trim().toLowerCase(),
            };
        }

        const response = await $fetch<APIResponse>(
            props.plan?.format_credit === "Dupla"
                ? `${runtimeConfig.public.apiBase}/admin/credit/dupla-partner`
                : `${runtimeConfig.public.apiBase}/admin/students/credits/expiration`,
            {
                method: "PUT",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            },
        );

        if (!response.success) {
            toast.error(response.message);
        } else {
            toast.success("Se actualizó correctamente");
            closeModal();

            await new Promise((resolve) => setTimeout(resolve, 250));
            if (props.plan?.format_credit === "Dupla") {
                const partnerEmail = newPartner.value?.email ?? newPartnerEmail.value.trim().toLowerCase();
                const ownerEmail = props.student?.email ?? "";
                const removedPartnerEmail = previousPartner.trim().toLowerCase();

                try {
                    if (partnerEmail) {
                        if (partnerWasCreated) {
                            await sendDuplaCreationEmail(partnerEmail);
                        } else {
                            await sendDuplaAddedEmail(
                                partnerEmail,
                                `${props.student?.first_name ?? ""} ${props.student?.last_name ?? ""}`.trim() || ownerEmail,
                            );
                        }
                    }

                    if (removedPartnerEmail && removedPartnerEmail !== partnerEmail) {
                        await sendDuplaRemovedEmail(removedPartnerEmail);
                    }

                    if (ownerEmail) {
                        await sendDuplaAdminModificationEmail(ownerEmail);
                    }
                } catch (emailError) {
                    console.error("Error al enviar correos de dupla:", emailError);
                }
            }
        }
    } catch (error) {
        console.error(error);
        toast.error("Ocurrió un error al actualizar la dupla");
    } finally {
        modifyPlanLoading.value = false;
    }
};

const getFormattedCreditType = (creditType: string, creditFormat: string) => {
    if (creditType === "PP" && creditFormat === "Dupla") {
        return "Personalizado Presencial Dupla";
    }
    if (creditType === "PP") {
        return "Personalizado Presencial";
    }
    if (creditType === "GP") {
        return "Grupal Presencial";
    }
    if (creditType === "PO" && creditFormat === "Dupla") {
        return "Personalizado Online Dupla";
    }
    if (creditType === "PO") {
        return "Personalizado Online";
    }
    if (creditType === "GO") {
        return "Grupal Online";
    }
};

watch(
    () => props.plan,
    (newPlan) => {
        newExpirationDate.value = newPlan?.expiration_date ?? "";
        currentPartnerEmail.value = newPlan?.linked_user?.email ?? "";
    },
    { immediate: true },
);
</script>
