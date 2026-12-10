<template class="p-4">
    <div>
        <div class="mb-4 flex items-center justify-start gap-5">
            <h3 class="text-xl font-medium">Nueva sesión</h3>
        </div>
        <form v-if="sessionInfo" class="mx-auto px-5">
            <div class="flex flex-col items-start justify-between gap-4 sm:flex-row">
                <div>
                    <span class="mb-2 text-sm font-medium">Fecha</span>
                    <input
                        type="date"
                        name="date"
                        id="date"
                        v-model="sessionInfo.date"
                        :min="getTodayFormatted()"
                        class="mt-2 block rounded-md border border-gray-200 px-4 py-3 text-sm shadow"
                    />
                </div>
                <div>
                    <span class="mb-2 text-sm font-medium">Horario</span>
                    <ProfessionalDashboardCalendarTimeRange class="min-w-max" :isManual="false" />
                </div>
            </div>
            <div class="grid space-y-5">
                <div class="">
                    <label class="flex w-full flex-col">
                        <span class="text-sm font-medium">Profesional</span>
                        <AdminDashboardProfessionalSearchInput
                            v-model:professionals="professionals"
                        />
                    </label>
                </div>
                <div class="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                    <label class="flex w-full flex-col">
                        <span class="mb-2 text-sm font-medium">Formato</span>
                        <select
                            v-model="sessionInfo.format"
                            class="w-full rounded-md border bg-white px-5 py-3.5 text-sm text-gray-800 outline-primary"
                        >
                            <option value="Personalizado">Personalizado</option>
                            <option value="Grupal">Grupal</option>
                        </select>
                    </label>
                    <label class="flex w-full flex-col">
                        <span class="mb-2 text-sm font-medium">Modalidad</span>
                        <select
                            v-model="sessionInfo.modality"
                            class="w-full rounded-md border bg-white px-5 py-3.5 text-sm text-gray-800 outline-primary"
                        >
                            <option value="Online">Online</option>
                            <option value="Presencial">Presencial</option>
                        </select>
                    </label>
                </div>
                <div class="">
                    <label class="flex w-full flex-col">
                        <span class="mb-2 text-sm font-medium">Clientes</span>
                        <AdminDashboardStudentSearchInput
                            v-model:clients="sessionInfo.students"
                            :selectedFormat="sessionInfo.format"
                            :validationPending="validationPending"
                        />
                    </label>
                    <CommonAvailableToggle
                        v-model="available"
                        :disabled="availableLocked"
                        :hint="availableHint"
                        class="mt-3"
                    />
                </div>
                <div class="min-w-full">
                    <div
                        v-show="sessionInfo.modality === 'Online'"
                        class="col-span-full flex flex-col"
                    >
                        <span class="mb-2 text-sm font-medium">Link</span>
                        <input
                            v-model="sessionInfo.link"
                            type="text"
                            placeholder="https://"
                            class="w-full rounded-md border px-5 py-3.5 text-sm text-gray-800 outline-none ring-primary focus:ring-2"
                        />
                    </div>
                    <div
                        v-show="sessionInfo.modality === 'Presencial'"
                        class="col-span-full flex w-full flex-col"
                    >
                        <span class="mb-2 text-sm font-medium">Ubicación</span>
                        <MapsMapboxGeocoder ref="geocoderRef" @locationSelected="flyToLocation" />
                        <div
                            class="lg:min-w-100 relative mt-5 flex h-full min-h-[250px] w-full justify-center"
                        >
                            <MapboxMap
                                :map-id="mapID"
                                class="h-full w-full rounded-xl"
                                :options="{
                                    style: 'mapbox://styles/mapbox/streets-v12',
                                    center: DEFAULT_COORDINATES,
                                    zoom: DEFAULT_ZOOM,
                                }"
                            >
                                <MapboxDefaultMarker
                                    :marker-id="markerID"
                                    :options="{ draggable: isDraggable }"
                                    :lnglat="markerCoordinates"
                                    @dragend="onMarkerDragEnd"
                                >
                                </MapboxDefaultMarker>
                                <MapboxNavigationControl />
                            </MapboxMap>
                        </div>
                        <div
                            v-show="!isDraggable"
                            class="mt-3 flex flex-col items-center text-secondary"
                        >
                            <p>¿El pin no coincide con la ubicación?</p>
                            <button
                                class="font-medium underline"
                                @click.prevent="isDraggable = true"
                            >
                                Ajustar ubicación
                            </button>
                        </div>
                        <div
                            v-show="isDraggable"
                            class="mt-3 flex flex-col items-center text-secondary"
                        >
                            <button
                                class="font-medium underline"
                                @click.prevent="isDraggable = false"
                            >
                                Dejar de ajustar ubicación
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div class="my-8 flex justify-between">
                <CommonButton type="button" @click="resetForm" bg-color="secondary" class="px-4 py-2">
                    Reiniciar
                </CommonButton>

                <CommonButton
                    type="button"
                    @click="createSession"
                    :loading="loadingResponse"
                    class="px-4 py-2"
                >
                    Crear sesión
                </CommonButton>
            </div>
        </form>
    </div>
</template>

<script setup lang="ts">
import { nextTick } from "vue";

import { useTimeRangeStore } from "~/stores/professional/dashboard/calendar/TimeRangeStore";
const { formattedStartTime } = storeToRefs(useTimeRangeStore());

import type { Credit } from "~/types/models/credit";

import { useToast } from "vue-toastification";
const toast = useToast();

import { useGeocoding } from "~/composables/maps/useGeocoding";
import { useMapInteraction } from "~/composables/maps/useMapInteraction";
import { useAvailableToggle } from "~/composables/sessions/useAvailableToggle";

interface CustomGeocoder {
    updateSearchTerm: (term: string) => void;
}

const DEFAULT_COORDINATES: TupleCoordinate = [-70.6506, -33.4372];
const DEFAULT_ZOOM = 13;

const markerCoordinates = ref<TupleCoordinate>(DEFAULT_COORDINATES);
const isDraggable = ref(false);

const mapID = "editEmptySessionMap";
const mapRef = useMapboxRef(mapID);

const markerID = "editEmptySessionMarker";
const markerRef = useMapboxMarkerRef(markerID);

const currentZoom = computed(() => mapRef.value?.getZoom());
const getMarkerCoordinates = () => markerCoordinates.value;

const geocoderRef = ref<CustomGeocoder | null>(null);

const getTodayFormatted = (): string => {
    return new Date().toISOString().split("T")[0];
};

const { getReverseGeocodingData } = useGeocoding();
const { flyTo, calculateDistance, calculateDurationBasedOnDistance } = useMapInteraction(mapRef);

const onMarkerDragEnd = () => {
    if (!markerRef.value) return;
    const coordinates = markerRef.value.getLngLat().toArray();
    setMarkerCoordinates(coordinates);
    flyToCenter();
    updateInputValue();
};

const setMarkerCoordinates = (coordinates: TupleCoordinate) => {
    markerCoordinates.value = coordinates;
    if (sessionInfo && sessionInfo.value) {
        sessionInfo.value.coordinates = JSON.stringify(coordinates);
    }
};

const flyToCenter = () => {
    const zoom = currentZoom.value;
    const coordinates = getMarkerCoordinates();
    flyTo(coordinates, zoom, {
        speed: 1,
    });
};

const updateInputValue = async () => {
    const geocodingData = await getReverseGeocodingData(getMarkerCoordinates());
    const address = geocodingData.place_name;
    geocoderRef.value?.updateSearchTerm(address);
};

const flyToLocation = (location: any) => {
    const newCoordinates = location.center;
    const currentLocation = mapRef.value?.getCenter().toArray();
    const distance = calculateDistance(currentLocation, newCoordinates);
    const duration = calculateDurationBasedOnDistance(distance);
    const zoom = DEFAULT_ZOOM;

    flyTo(newCoordinates, zoom, { duration });

    setMarkerCoordinates(newCoordinates);
};

const runtimeConfig = useRuntimeConfig();
const loadingResponse = ref(false);
const professionals = ref([] as Professional[]);
const validationPending = ref(false);
const syncingValidation = ref(false);

type CreditValidation = Credit;

interface SessionStudentSelection {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    is_valid: boolean;
    error_message: string;
    valid_transactions: CreditValidation[];
    selected_transaction_id: number | null;
    is_dupla: boolean;
    dupla_parent_user_id?: number | null;
    dupla_user: null | {
        user_id: number;
        first_name: string | null;
        last_name: string | null;
        email: string;
    };
}

type ValidationStudent = SessionStudentSelection & {
    linked_user?: {
        id: number;
        first_name: string | null;
        last_name: string | null;
        email: string;
    } | null;
};

interface SessionInfo {
    date: string;
    time: string;
    available: number;
    format: string;
    modality: string;
    link: string;
    type: string;
    coordinates: string | null;
    students: SessionStudentSelection[];
    professional: Professional;
}

interface Student {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
}
interface Professional {
    user_id: number;
    first_name: string;
    last_name: string;
    title: string;
}

const sessionInfo = ref<SessionInfo>({
    date: "",
    time: "",
    available: 0,
    format: "Personalizado",
    modality: "Online",
    link: "",
    type: "",
    coordinates: "",
    students: [],
    professional: {} as Professional,
});

onMounted(() => {
    setMarkerCoordinates(DEFAULT_COORDINATES);
    updateInputValue();
    flyToCenter();
});

const resetForm = () => {
    reloadNuxtApp();
};

const validateForm = () => {
    if (!sessionInfo || !sessionInfo.value) return false;
    const requiredFields: (keyof SessionInfo)[] = ["date", "format", "modality"];
    for (const field of requiredFields) {
        if (!sessionInfo.value[field]) {
            return false;
        }
    }

    if (professionals.value.length < 1 || !professionals.value[0].user_id) return false;
    return true;
};

// "Admite más estudiantes": solo cuentan los estudiantes ya validados y con crédito seleccionado.
const validStudentCount = computed(
    () => sessionInfo.value.students.filter((student) => student.is_valid && student.selected_transaction_id).length,
);
const {
    available,
    locked: availableLocked,
    hint: availableHint,
} = useAvailableToggle(
    computed(() => sessionInfo.value.format),
    validStudentCount,
    computed(() => sessionInfo.value.students.length),
);

const canCreateSession = computed(() => {
    if (!sessionInfo.value) return false;

    const hasValidationErrors = sessionInfo.value.students.some((student) => !student.is_valid);
    const missingTransaction = sessionInfo.value.students.some(
        (student) => !student.selected_transaction_id,
    );
    const primaryStudents = sessionInfo.value.students.filter(
        (student) => !student.dupla_parent_user_id,
    );
    const hasInvalidPersonalizedSelection =
        sessionInfo.value.format === "Personalizado" &&
        primaryStudents.length > 1 &&
        !sessionInfo.value.students.some((student) => student.dupla_parent_user_id);

    return validateForm() && !hasValidationErrors && !missingTransaction && !hasInvalidPersonalizedSelection;
});

// Marca al titular según el crédito elegido y, si es Dupla, agrega el chip de su pareja a `students`.
const appendDuplaPartner = (students: SessionStudentSelection[], student: SessionStudentSelection) => {
    const partner = buildDuplaPartner(student as ValidationStudent);
    student.is_dupla = Boolean(partner);
    student.dupla_user = partner
        ? { user_id: partner.user_id, first_name: partner.first_name, last_name: partner.last_name, email: partner.email }
        : null;

    if (partner && !students.some((current) => current.user_id === partner.user_id)) {
        students.push(partner);
    }
};

// Rehace los chips de pareja a partir del crédito elegido de cada titular (al elegir o cambiar la opción del selector).
const syncDuplaPartners = () => {
    if (!sessionInfo.value) return;

    const primaries = sessionInfo.value.students.filter((student) => !student.dupla_parent_user_id);
    const next = [...primaries];
    primaries.forEach((student) => appendDuplaPartner(next, student));

    const sameIds = next.map((s) => s.user_id).join(",") === sessionInfo.value.students.map((s) => s.user_id).join(",");
    if (sameIds) return;

    syncingValidation.value = true;
    sessionInfo.value.students = next;
    nextTick(() => {
        syncingValidation.value = false;
    });
};

const buildDuplaPartner = (student: ValidationStudent): SessionStudentSelection | null => {
    const linkedUser = student.valid_transactions.find(
        (transaction) => transaction.transaction_id === student.selected_transaction_id,
    )?.linked_user;

    if (!linkedUser) return null;

    return {
        user_id: linkedUser.id,
        first_name: linkedUser.first_name ?? "",
        last_name: linkedUser.last_name ?? "",
        email: linkedUser.email,
        is_valid: true,
        error_message: "",
        valid_transactions: [],
        selected_transaction_id: student.selected_transaction_id,
        is_dupla: true,
        dupla_parent_user_id: student.user_id,
        dupla_user: null,
    };
};

const removeStudentPair = (userId: number) => {
    if (!sessionInfo.value) return;

    const targetStudent = sessionInfo.value.students.find((student) => student.user_id === userId);
    if (!targetStudent) return;

    const partnerId = targetStudent.dupla_user?.user_id ?? null;
    const parentId = targetStudent.dupla_parent_user_id ?? null;

    sessionInfo.value.students = sessionInfo.value.students.filter((student) => {
        if (student.user_id === userId) return false;
        if (partnerId && student.user_id === partnerId) return false;
        if (parentId && student.user_id === parentId) return false;
        return true;
    });
};

// Se revalida todo al cambiar formato, modalidad, fecha u hora (los créditos y choques de horario pueden ser otros),
// o al agregar/quitar un titular. Agregar o quitar la pareja de una dupla no revalida.
watch(
    () => [
        sessionInfo.value?.format,
        sessionInfo.value?.modality,
        sessionInfo.value?.date,
        formattedStartTime.value,
        sessionInfo.value?.students
            .filter((student) => !student.dupla_parent_user_id)
            .map((student) => student.user_id)
            .join(","),
    ],
    async () => {
        if (!syncingValidation.value && sessionInfo.value?.students.length) {
            await validateStudents();
        }
    },
);

// Al elegir o cambiar el crédito en el selector, aparece o desaparece la pareja de dupla.
watch(
    () =>
        sessionInfo.value?.students
            .filter((student) => !student.dupla_parent_user_id)
            .map((student) => `${student.user_id}:${student.selected_transaction_id ?? ""}`)
            .join("|"),
    () => {
        if (!syncingValidation.value) syncDuplaPartners();
    },
);

const syncValidatedStudents = (validatedStudents: SessionStudentSelection[]) => {
    if (!sessionInfo.value) return;

    syncingValidation.value = true;

    const currentStudentsById = new Map(
        sessionInfo.value.students.map((student) => [student.user_id, student]),
    );
    const primaryStudents = validatedStudents.filter((student) => !student.dupla_parent_user_id);

    sessionInfo.value.students = primaryStudents.map((student) => {
        const currentStudent = currentStudentsById.get(student.user_id);

        return {
            ...student,
            first_name: student.first_name || currentStudent?.first_name || "",
            last_name: student.last_name || currentStudent?.last_name || "",
            email: student.email || currentStudent?.email || "",
            selected_transaction_id:
                currentStudent?.selected_transaction_id ?? student.selected_transaction_id,
        };
    });

    const withPartners = [...sessionInfo.value.students];
    sessionInfo.value.students.forEach((student) => appendDuplaPartner(withPartners, student));
    sessionInfo.value.students = withPartners;

    nextTick(() => {
        syncingValidation.value = false;
    });
};

const validateStudents = async () => {
    if (!sessionInfo.value) return;

    try {
        validationPending.value = true;
        const currentStudentsById = new Map(
            sessionInfo.value.students.map((student) => [student.user_id, student]),
        );
        const selectedTransactionsByUserId = new Map(
            sessionInfo.value.students.map((student) => [student.user_id, student.selected_transaction_id]),
        );
        const response = await $fetch<{
            success: boolean;
            message: string;
            student_validation: SessionStudentSelection[];
        }>(`${runtimeConfig.public.apiBase}/admin/session/validate-students`, {
            method: "POST",
            credentials: "include",
            body: {
                professional_id: professionals.value[0]?.user_id ?? null,
                format: sessionInfo.value.format,
                modality: sessionInfo.value.modality,
                date: sessionInfo.value.date || null,
                time: formattedStartTime.value || null,
                // Solo titulares: si se enviara la pareja, volvería como un segundo estudiante principal.
                clients: sessionInfo.value.students
                    .filter((student) => !student.dupla_parent_user_id)
                    .map((student) => student.user_id),
            },
        });

        if (response.success) {
            const validatedStudents = response.student_validation.map((student) => {
                const currentStudent = currentStudentsById.get(student.user_id);
                const currentSelectedTransaction = selectedTransactionsByUserId.get(student.user_id);
                const singleTransaction = student.valid_transactions.length === 1;
                const selectedTransaction = singleTransaction
                    ? student.valid_transactions[0].transaction_id
                    : student.valid_transactions.find((transaction) => transaction.transaction_id === currentSelectedTransaction)
                          ?.transaction_id ?? null;

                return {
                    ...student,
                    first_name: student.first_name || currentStudent?.first_name || "",
                    last_name: student.last_name || currentStudent?.last_name || "",
                    email: student.email || currentStudent?.email || "",
                    selected_transaction_id: selectedTransaction,
                };
            });

            syncValidatedStudents(validatedStudents);
        } else {
            toast.error(response.message);
        }
    } catch (error) {
        console.error(error);
        toast.error("Error al validar los estudiantes");
    } finally {
        validationPending.value = false;
    }
};

const createSession = async () => {
    if (!sessionInfo || !sessionInfo.value) return;
    if (!validateForm()) {
        toast.error("Formulario incompleto");
        return;
    }
    if (
        sessionInfo.value.format === "Personalizado" &&
        sessionInfo.value.students.filter((student) => !student.dupla_parent_user_id).length > 1 &&
        !sessionInfo.value.students.some((student) => student.dupla_parent_user_id)
    ) {
        toast.error("En formato personalizado solo puede haber un estudiante o una dupla completa");
        return;
    }
    if (!canCreateSession.value) {
        toast.error("Hay estudiantes inválidos o sin crédito disponible");
        return;
    }
    setLinkCoordinates();
    const resolveIsDupla = (student: SessionStudentSelection) => {
        const selectedTransaction = student.valid_transactions.find(
            (transaction) => transaction.transaction_id === student.selected_transaction_id,
        );

        return Boolean(selectedTransaction?.linked_user);
    };

    const dataSession = {
        professional_id: professionals.value[0].user_id,
        date: sessionInfo.value.date,
        time: formattedStartTime.value,
        format: sessionInfo.value.format,
        modality: sessionInfo.value.modality,
        link: sessionInfo.value.link,
        // Se envía solo el titular: su crédito Dupla agenda automáticamente a la pareja
        clients: sessionInfo.value.students
            .filter((student) => !student.dupla_parent_user_id)
            .map((student) => ({
                user_id: student.user_id,
                transaction_id: student.selected_transaction_id,
                is_dupla: resolveIsDupla(student),
            })),
        coordinates: sessionInfo.value.coordinates,
        type: "session",
        available: available.value,
    };

    try {
        loadingResponse.value = true;
        const response = await $fetch<APIResponse>(
            `${runtimeConfig.public.apiBase}/admin/session/`,
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: dataSession,
            },
        );

        if (response.success) {
            toast.success(response.message);
        } else {
            toast.error(response.message);
        }
    } catch (error) {
        console.error(error);
        toast.error("Error al crear la sesión");
    } finally {
        loadingResponse.value = false;
    }
};

const setLinkCoordinates = async () => {
    if (sessionInfo && sessionInfo.value !== null && sessionInfo.value.modality === "Presencial") {
        sessionInfo.value.coordinates =
            "[" + markerCoordinates.value[0] + "," + markerCoordinates.value[1] + "]";
        const link = createGoogleMapsLink(markerCoordinates.value);
        sessionInfo.value.link = link;
    } else {
        sessionInfo.value.coordinates = "";
    }
};

const createGoogleMapsLink = (coordinates: number[]) => {
    const [lng, lat] = coordinates;
    return `https://www.google.com/maps?q=${lat},${lng}`;
};
</script>
