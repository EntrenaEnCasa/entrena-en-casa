<template>
    <div>
        <Teleport to="body">
            <CommonModal ref="modal">
                <div class="w-full p-5 text-center">
                    <CommonLoading v-if="props.loading" />
                    <form class="grid gap-y-5" v-if="sessionInfo">
                        <div>
                            <h2 class="mb-2 text-2xl font-medium">Modificar sesión</h2>
                        </div>
                        <div class="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                            <div>
                                <label class="flex w-full flex-col">
                                    <span class="mb-2 text-sm font-medium">Fecha</span>
                                    <input
                                        v-model="sessionInfo.date"
                                        type="date"
                                        class="w-full rounded-md border px-5 py-3.5 text-sm text-gray-800 outline-none ring-primary focus:ring-2"
                                    />
                                </label>
                            </div>
                            <div>
                                <label class="flex w-full flex-col">
                                    <span class="mb-2 text-sm font-medium">Hora de inicio</span>
                                    <input
                                        v-model="sessionInfo.time"
                                        type="time"
                                        class="w-full rounded-md border px-5 py-3.5 text-sm text-gray-800 outline-none ring-primary focus:ring-2"
                                    />
                                </label>
                            </div>
                            <div>
                                <label class="flex w-full flex-col">
                                    <span class="mb-2 text-sm font-medium">Hora de término</span>
                                    <input
                                        v-model="sessionInfo.end_time"
                                        type="time"
                                        class="w-full rounded-md border px-5 py-3.5 text-sm text-gray-800 outline-none ring-primary focus:ring-2"
                                    />
                                </label>
                            </div>
                        </div>
                        <div class="">
                            <label class="flex w-full flex-col">
                                <span class="mb-2 text-sm font-medium">Profesional</span>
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
                                />
                            </label>
                            <CommonAvailableToggle
                                v-model="available"
                                :disabled="availableLocked"
                                :hint="availableHint"
                                class="mt-3"
                            />
                        </div>
                        <div class=" ">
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
                                class="col-span-full flex flex-col"
                            >
                                <span class="mb-2 text-sm font-medium">Ubicación</span>
                                <MapsMapboxGeocoder
                                    ref="geocoderRef"
                                    @locationSelected="flyToLocation"
                                />
                                <div
                                    class="relative mt-5 flex h-full min-h-[250px] w-full justify-center lg:min-w-[400px]"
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
                                            :options="{
                                                draggable: isDraggable,
                                            }"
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
                    </form>
                    <div class="mt-5 flex justify-between gap-4">
                        <CommonButton
                            @click="openModalDeleteSession"
                            bg-color="tertiary"
                            class="rounded-lg px-4 py-2 font-medium text-white outline"
                            >Borrar sesión</CommonButton
                        >
                        <CommonButton
                            @click="updateSession"
                            bg-color="primary"
                            class="rounded-lg px-4 py-2 font-medium text-white outline"
                            :loading="updateLoading"
                            >Modificar sesión
                        </CommonButton>
                    </div>
                </div>
            </CommonModal>
        </Teleport>
        <AdminDashboardHomeDeleteSessionModal ref="modalDeleteSession" :sessionInfo="sessionInfo" />
    </div>
</template>
<script lang="ts" setup>
import { useGeocoding } from "@/composables/maps/useGeocoding";
import { useMapInteraction } from "@/composables/maps/useMapInteraction";
import { useAvailableToggle } from "@/composables/sessions/useAvailableToggle";

import { useToast } from "vue-toastification";

const toast = useToast();
const emit = defineEmits(["refresh-data"]);

interface AdminSessionStudent {
    user_id: number;
    first_name?: string;
    last_name?: string;
    email?: string;
    is_valid?: boolean | null;
    error_message?: string;
    valid_transactions?: Array<{
        transaction_id: number;
        credit_type?: string;
        format_credit?: string;
        available_credits?: number;
        linked_user?: {
            id: number;
            first_name: string | null;
            last_name: string | null;
            email: string;
        } | null;
    }>;
    selected_transaction_id?: number | null;
    is_dupla?: boolean;
    dupla_parent_user_id?: number | null;
    dupla_user?: {
        user_id: number;
        first_name: string | null;
        last_name: string | null;
        email: string;
    } | null;
}

interface EditableSessionInfo extends Omit<SessionInfo, "students"> {
    end_time?: string;
    students: AdminSessionStudent[];
}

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
    if (props.sessionInfo) {
        props.sessionInfo.coordinates = JSON.stringify(coordinates);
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

const modal = ref<Modal | null>(null);
const modalDeleteSession = ref<Modal | null>(null);
const runtimeConfig = useRuntimeConfig();
const originalStudents = ref<AdminSessionStudent[]>([]);
const updateLoading = ref(false);

const props = defineProps<{
    sessionInfo: EditableSessionInfo | null;
    loading: boolean;
}>();

// "Admite más estudiantes": cuentan los inscritos que se mantienen y los nuevos ya validados.
const validStudentCount = computed(() => {
    const originalIds = new Set(originalStudents.value.map((student) => student.user_id));
    return (props.sessionInfo?.students ?? []).filter(
        (student) => originalIds.has(student.user_id) || student.is_valid === true,
    ).length;
});
const {
    available,
    locked: availableLocked,
    hint: availableHint,
    reset: resetAvailable,
} = useAvailableToggle(
    computed(() => props.sessionInfo?.format ?? ""),
    validStudentCount,
    computed(() => props.sessionInfo?.students.length ?? 0),
);

const addHour = (time: string) => {
    const [hours = 0, minutes = 0] = time.split(":").map(Number);
    const totalMinutes = (hours * 60 + minutes + 60) % (24 * 60);
    const nextHours = Math.floor(totalMinutes / 60);
    const nextMinutes = totalMinutes % 60;
    return `${String(nextHours).padStart(2, "0")}:${String(nextMinutes).padStart(2, "0")}`;
};

const parseCoordinates = (coordinates: string | null): TupleCoordinate | null => {
    if (!coordinates) return null;

    try {
        const parsed = JSON.parse(coordinates);
        return Array.isArray(parsed) && parsed.length === 2 ? parsed : null;
    } catch {
        return null;
    }
};

watch(
    () => props.sessionInfo?.session_id,
    () => {
        const info = props.sessionInfo;
        if (!info?.session_id) return;

        originalStudents.value = info.students.map((student) => ({ ...student }));
        resetAvailable(Number(info.available ?? 1) === 1);
        if (!info.end_time) info.end_time = addHour(info.time);

        const coordinates = parseCoordinates(info.coordinates);
        if (coordinates) {
            setMarkerCoordinates(coordinates);
            updateInputValue();
            flyToCenter();
        }
    },
    { immediate: true },
);

// Estudiantes agregados en esta edición (no estaban inscritos y no son la pareja automática de una dupla).
const addedPrimaries = () => {
    const originalIds = new Set(originalStudents.value.map((student) => student.user_id));
    return (props.sessionInfo?.students ?? []).filter(
        (student) => !originalIds.has(student.user_id) && !student.dupla_parent_user_id,
    );
};

// Si cambia el formato o la modalidad, los créditos ya validados de los estudiantes nuevos dejan de servir:
// se borra su validación (y su pareja) para que se validen de nuevo al guardar.
watch(
    () => [props.sessionInfo?.format, props.sessionInfo?.modality],
    (current, previous) => {
        const info = props.sessionInfo;
        if (!info || !previous?.[0] || (current[0] === previous[0] && current[1] === previous[1])) return;
        const added = new Set(addedPrimaries().map((student) => student.user_id));
        info.students = info.students
            .filter((student) => !student.dupla_parent_user_id || !added.has(student.dupla_parent_user_id))
            .map((student) =>
                added.has(student.user_id)
                    ? { ...student, is_valid: null, error_message: "", valid_transactions: [], selected_transaction_id: null, is_dupla: false, dupla_user: null }
                    : student,
            );
    },
);

// Al elegir o cambiar el crédito de un estudiante nuevo, aparece o desaparece su pareja de dupla.
watch(
    () => addedPrimaries().map((student) => `${student.user_id}:${student.selected_transaction_id ?? ""}`).join("|"),
    () => {
        const info = props.sessionInfo;
        if (!info) return;
        const added = addedPrimaries();
        const partnerFor = new Map<number, AdminSessionStudent>();
        added.forEach((student) => {
            const linkedUser = student.valid_transactions?.find(
                (transaction) => transaction.transaction_id === student.selected_transaction_id,
            )?.linked_user;
            student.is_dupla = Boolean(linkedUser);
            student.dupla_user = linkedUser
                ? { user_id: linkedUser.id, first_name: linkedUser.first_name, last_name: linkedUser.last_name, email: linkedUser.email }
                : null;
            if (linkedUser) {
                partnerFor.set(student.user_id, {
                    user_id: linkedUser.id,
                    first_name: linkedUser.first_name ?? "",
                    last_name: linkedUser.last_name ?? "",
                    email: linkedUser.email,
                    is_valid: true,
                    valid_transactions: [],
                    selected_transaction_id: student.selected_transaction_id,
                    is_dupla: true,
                    dupla_parent_user_id: student.user_id,
                });
            }
        });
        const addedIds = new Set(added.map((student) => student.user_id));
        // Se quitan las parejas de estudiantes nuevos y se agregan las que corresponden al crédito elegido.
        const next = info.students.filter(
            (student) => !student.dupla_parent_user_id || !addedIds.has(student.dupla_parent_user_id),
        );
        partnerFor.forEach((partner) => {
            if (!next.some((student) => student.user_id === partner.user_id)) next.push(partner);
        });
        if (next.map((s) => s.user_id).join(",") !== info.students.map((s) => s.user_id).join(",")) {
            info.students = next;
        }
    },
);

watch(
    () => props.sessionInfo?.time,
    (time, previousTime) => {
        const info = props.sessionInfo;
        if (!info || !time || !previousTime || info.end_time !== addHour(previousTime)) return;
        info.end_time = addHour(time);
    },
);

watch(
    () => props.sessionInfo?.coordinates,
    (coordinates) => {
        const parsed = parseCoordinates(coordinates ?? null);
        if (!parsed) return;
        setMarkerCoordinates(parsed);
        updateInputValue();
        flyToCenter();
    },
);

const resetModal = () => {
    if (props.sessionInfo) {
        props.sessionInfo.session_id = null;
        props.sessionInfo.format = "";
        props.sessionInfo.modality = "";
        props.sessionInfo.link = "";
        props.sessionInfo.students = [];
        props.sessionInfo.professional = {} as SessionProfessional;
        props.sessionInfo.end_time = "";
        props.sessionInfo.coordinates = null;
    }
    originalStudents.value = [];
};

const openModal = () => {
    modal.value?.openModal();
    resetModal();
};

const openModalDeleteSession = () => {
    modal.value?.closeModal();
    modalDeleteSession.value?.openModal();
};

const updateSession = async () => {
    const info = props.sessionInfo;
    if (!info) return;

    updateLoading.value = true;

    try {
        const originalIds = new Set(originalStudents.value.map((student) => student.user_id));
        let addedStudents = info.students.filter(
            (student) => !originalIds.has(student.user_id) && !student.dupla_parent_user_id,
        );
        const needsValidation = addedStudents.some(
            (student) => !student.valid_transactions?.length || student.is_valid !== true,
        );

        if (addedStudents.length > 0 && needsValidation) {
            const validation = await $fetch<{
                success: boolean;
                message: string;
                student_validation: AdminSessionStudent[];
            }>(`${runtimeConfig.public.apiBase}/admin/session/validate-students`, {
                method: "POST",
                credentials: "include",
                body: {
                    professional_id: info.professional.user_id,
                    format: info.format,
                    modality: info.modality,
                    date: info.date,
                    time: info.time.slice(0, 5),
                    session_id: info.session_id,
                    clients: addedStudents.map((student) => student.user_id),
                },
            });

            if (!validation.success) {
                toast.error(validation.message);
                return;
            }

            const validatedStudents = (validation.student_validation || []).map((student) => {
                const currentStudent = addedStudents.find((item) => item.user_id === student.user_id);
                const selectedTransactionId =
                    currentStudent?.selected_transaction_id ??
                    (student.valid_transactions?.length === 1
                        ? student.valid_transactions[0].transaction_id
                        : null);

                return {
                    ...student,
                    valid_transactions: student.valid_transactions || [],
                    selected_transaction_id: selectedTransactionId,
                };
            });

            if (validatedStudents.length !== addedStudents.length) {
                toast.error("No se pudieron validar todos los estudiantes nuevos");
                return;
            }

            const updatedStudents = info.students.filter(
                (student) => !addedStudents.some((added) => added.user_id === student.user_id),
            );

            validatedStudents.forEach((student) => {
                updatedStudents.push(student);
                const selectedTransaction = student.valid_transactions?.find(
                    (transaction) => transaction.transaction_id === student.selected_transaction_id,
                );
                const linkedUser = selectedTransaction?.linked_user;

                if (linkedUser && !updatedStudents.some((item) => item.user_id === linkedUser.id)) {
                    updatedStudents.push({
                        user_id: linkedUser.id,
                        first_name: linkedUser.first_name ?? "",
                        last_name: linkedUser.last_name ?? "",
                        email: linkedUser.email,
                        is_valid: true,
                        valid_transactions: [],
                        selected_transaction_id: student.selected_transaction_id,
                        is_dupla: true,
                        dupla_parent_user_id: student.user_id,
                    });
                }
            });

            info.students = updatedStudents;
            addedStudents = validatedStudents;

            const unresolvedStudents = validatedStudents.filter(
                (student) =>
                    student.is_valid === false ||
                    !student.selected_transaction_id ||
                    !student.valid_transactions?.some(
                        (transaction) => transaction.transaction_id === student.selected_transaction_id,
                    ),
            );

            if (unresolvedStudents.length > 0) {
                toast.error("Selecciona un crédito válido para cada estudiante nuevo");
                return;
            }
        }

        const currentStudents = info.students;
        const currentIds = new Set(currentStudents.map((student) => student.user_id));
        const removedClients = originalStudents.value
            .filter((student) => !currentIds.has(student.user_id))
            .filter(
                (student) =>
                    !student.dupla_parent_user_id || currentIds.has(student.dupla_parent_user_id),
            )
            .map((student) => ({ user_id: student.user_id }));
        const addedClients = currentStudents
            .filter((student) => !originalIds.has(student.user_id) && !student.dupla_parent_user_id)
            .map((student) => {
                const transactionId =
                    student.selected_transaction_id ??
                    (student.valid_transactions?.length === 1
                        ? student.valid_transactions[0].transaction_id
                        : null);
                const transaction = student.valid_transactions?.find(
                    (item) => item.transaction_id === transactionId,
                );

                return {
                    user_id: student.user_id,
                    transaction_id: transactionId,
                    is_dupla: Boolean(transaction?.linked_user),
                };
            });

        if (addedClients.some((client) => !client.transaction_id)) {
            toast.error("Selecciona un crédito válido para cada estudiante nuevo");
            return;
        }

        const isOnline = info.modality === "Online";
        const coordinates = !isOnline ? parseCoordinates(info.coordinates) : null;
        const body = {
            user_id: info.professional.user_id,
            session_id: info.session_id,
            date: info.date,
            start_time: info.time.slice(0, 5),
            end_time: info.end_time?.slice(0, 5) || addHour(info.time),
            format: info.format,
            modality: info.modality,
            link: isOnline ? info.link?.trim() || null : null,
            coordinates,
            timezone: "America/Santiago",
            added_clients: addedClients,
            removed_clients: removedClients,
            available: available.value,
        };

        const response = await $fetch<APIResponse>(
            `${runtimeConfig.public.apiBase}/admin/session/edit`,
            {
                method: "PUT",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body,
            },
        );

        if (response.success) {
            toast.success(response.message);
            emit("refresh-data");
            closeModal();
        } else {
            toast.error(response.message);
        }
    } catch (error: any) {
        console.error(error);
        toast.error(error?.data?.message || error?.response?._data?.message || "Error al modificar la sesión");
    } finally {
        updateLoading.value = false;
    }
};

const closeModal = () => {
    modal.value?.closeModal();
};
const professionals = computed(() => [props.sessionInfo?.professional]);

defineExpose({
    openModal,
    closeModal,
});
</script>
