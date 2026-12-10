<template>
    <div>
        <Teleport to="body">
            <CommonModal ref="modalRef" @modal-closed="emit('modal-closed')">
                <div class="px-4 py-4 sm:px-6">
                    <ProfessionalDashboardCalendarDayNavigation />
                    <form action="">
                        <label class="w-full">
                            <select
                                class="mb-6 w-full rounded-md border bg-white px-5 py-3.5 text-sm text-gray-800"
                                v-model="modal.data.selectedEventType"
                            >
                                <option value="Nuevo entrenamiento">Nuevo entrenamiento</option>
                                <option value="Evento personal">Evento personal</option>
                            </select>
                        </label>
                        <div
                            v-show="modal.data.selectedEventType == 'Evento personal'"
                            class="mb-6 grid gap-6 md:grid-cols-2"
                        >
                            <label class="col-span-2 flex flex-col items-center">
                                <span class="mb-2 text-sm font-medium">Horario</span>
                                <ProfessionalDashboardCalendarTimeRange :isManual="true" />
                            </label>
                            <label class="col-span-2 flex w-full flex-col">
                                <label class="flex w-full flex-col">
                                    <span class="mb-2 text-sm font-medium"
                                        >Clientes (opcional)</span
                                    >
                                    <ProfessionalDashboardCalendarClientSearchInput
                                        v-model:clients="modal.data.personalEvent.clients"
                                        :selectedFormat="modal.data.personalEvent.selectedFormat"
                                    />
                                </label>
                            </label>

                            <label class="col-span-2 flex w-full flex-col">
                                <span class="mb-2 text-sm font-medium"
                                    >Información adicional (opcional)</span
                                >
                                <textarea
                                    v-model="modal.data.personalEvent.additionalInfo"
                                    placeholder="Ingresar detalles del cliente"
                                    class="w-full rounded-md border px-5 py-3.5 text-sm text-gray-800 outline-none ring-primary focus:ring-2"
                                    rows="4"
                                ></textarea>
                            </label>
                        </div>
                        <div
                            v-show="modal.data.selectedEventType == 'Nuevo entrenamiento'"
                            class="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2"
                        >
                            <label class="col-span-2 flex flex-col items-center">
                                <span class="mb-2 text-sm font-medium">Horario</span>
                                <ProfessionalDashboardCalendarTimeRange :isManual="false" />
                            </label>

                            <label class="col-span-2 flex w-full flex-col">
                                <span class="mb-2 text-sm font-medium">Clientes</span>
                                <ProfessionalDashboardCalendarClientSearchInput
                                    v-model:clients="modal.data.manualSession.clients"
                                    :selectedFormat="modal.data.manualSession.selectedFormat"
                                        :validationPending="modal.data.loading"
                                />
                            </label>

                            <CommonAvailableToggle
                                v-model="available"
                                :disabled="availableLocked"
                                :hint="availableHint"
                                class="col-span-2"
                            />

                            <div class="col-span-2 grid gap-6 md:grid-cols-2">
                                <label class="flex flex-col">
                                    <span class="mb-2 text-sm font-medium">Formato</span>
                                    <select
                                        v-model="modal.data.manualSession.selectedFormat"
                                        class="w-full rounded-md border bg-white px-5 py-3.5 text-sm text-gray-800 outline-primary"
                                    >
                                        <option value="Personalizado">Personalizado</option>
                                        <option value="Grupal">Grupal</option>
                                    </select>
                                </label>
                                <label class="flex flex-col">
                                    <span class="mb-2 text-sm font-medium">Modalidad</span>
                                    <select
                                        v-model="modal.data.manualSession.selectedModality"
                                        class="w-full rounded-md border bg-white px-5 py-3.5 text-sm text-gray-800 outline-primary"
                                    >
                                        <option value="Online">Online</option>
                                        <option value="Presencial">Presencial</option>
                                    </select>
                                </label>
                            </div>
                            <label
                                v-show="modal.data.manualSession.selectedModality === 'Online'"
                                class="col-span-2 flex w-full flex-col"
                            >
                                <span class="mb-2 text-sm font-medium">Link</span>
                                <input
                                    v-model="modal.data.manualSession.link"
                                    type="text"
                                    placeholder="https://"
                                    class="w-full rounded-md border px-5 py-3.5 text-sm text-gray-800 outline-none ring-primary focus:ring-2"
                                />
                            </label>
                            <div
                                v-show="modal.data.manualSession.selectedModality === 'Presencial'"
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
                    <div>
                        <div v-if="modal.data.validationErrors?.length" class="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
                            <p class="font-medium">Revisa la validación antes de crear la sesión</p>
                            <ul class="mt-2 list-disc pl-5">
                                <li v-for="error in modal.data.validationErrors" :key="error">{{ error }}</li>
                            </ul>
                        </div>
                        <div
                            class="flex flex-col-reverse justify-between gap-x-4 gap-y-2 sm:flex-row"
                        >
                            <CommonButton
                                @click="modal.closeModal"
                                class="bg-tertiary px-4 py-2 text-white"
                            >
                                Cancelar
                            </CommonButton>
                            <CommonButton
                                v-if="!modal.data.showConfirmation"
                                @click="modal.handlePrimaryAction"
                                class="px-4 py-2"
                                :loading="modal?.data.loading"
                            >
                                {{ modalPrimaryActionLabel }}
                            </CommonButton>
                            <CommonButton
                                v-else
                                @click="modal.openConfirmModal"
                                class="px-4 py-2"
                                :loading="modal?.data.loading"
                            >
                                Crear sesión
                            </CommonButton>
                        </div>
                    </div>
                </div>
            </CommonModal>

            <CommonModal ref="confirmModalRef">
                <div class="px-4 py-4 sm:px-6">
                    <h3 class="mb-4 text-lg font-semibold text-gray-900">Confirmar creación</h3>
                    <div class="space-y-3 text-sm text-gray-700">
                        <p><span class="font-medium">Formato:</span> {{ modal.data.manualSession.selectedFormat }}</p>
                        <p><span class="font-medium">Modalidad:</span> {{ modal.data.manualSession.selectedModality }}</p>
                        <p><span class="font-medium">Fecha:</span> {{ modal.data.confirmedDateLabel }}</p>
                        <p><span class="font-medium">Hora:</span> {{ modal.data.confirmedTimeLabel }}</p>
                        <div>
                            <p class="font-medium">Estudiantes</p>
                            <div class="mt-2 flex flex-wrap gap-2">
                                <div v-for="student in modal.data.confirmedStudents" :key="student.user_id" class="flex flex-wrap items-center gap-2">
                                    <span class="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                                        {{ formatStudentLabel(student) }}
                                    </span>
                                    <span v-if="student.dupla_user || student.linked_user" class="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
                                        dupla
                                        <span class="ml-1 font-normal text-indigo-600">
                                            {{ formatDuplaLabel(student.dupla_user || student.linked_user) || (student.dupla_user || student.linked_user)?.email }}
                                        </span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                        <CommonButton @click="modal.backToValidation" class="bg-tertiary px-4 py-2 text-white">Volver</CommonButton>
                        <CommonButton @click="modal.confirmManualSession" class="px-4 py-2" :loading="modal?.data.loading">Confirmar creación</CommonButton>
                    </div>
                </div>
            </CommonModal>
        </Teleport>
    </div>
</template>

<script setup lang="ts">
const emit = defineEmits(['modal-closed'])
import { useGeocoding } from "~/composables/maps/useGeocoding";
import { useMapInteraction } from "~/composables/maps/useMapInteraction";
import { useAvailableToggle } from "~/composables/sessions/useAvailableToggle";

interface ModalData {
    data: {
        selectedEventType: string;
        loading: boolean;
        manualSession: {
            clients: Array<{
                user_id: number;
                first_name: string;
                last_name: string;
                email: string;
                is_valid?: boolean | null;
                error_message?: string;
                valid_options?: Array<{
                    transaction_id: number;
                    credit_type: string;
                    format_credit: string;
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
                linked_user?: {
                    user_id: number;
                    first_name: string | null;
                    last_name: string | null;
                    email: string;
                } | null;
            }>;
            selectedFormat: "Personalizado" | "Grupal";
            selectedModality: "Online" | "Presencial";
            link: string;
            locationCoordinates: number[];
            available: boolean;
        };
        validationErrors?: string[];
        showConfirmation?: boolean;
        hasValidatedStudents?: boolean;
        confirmedStudents?: any[];
        confirmedDateLabel?: string;
        confirmedTimeLabel?: string;
        primaryActionLabel?: string;
        personalEvent: {
            clients: any[];
            selectedFormat: "Personalizado" | "Grupal";
            additionalInfo: string;
        };
    };
    openModal: () => void;
    closeModal: () => void;
    resetModalData: () => void;
    handleClick: () => void;
    validateNewEvent: () => void;
    handlePrimaryAction: () => void;
    openConfirmModal: () => void;
    backToValidation: () => void;
    confirmManualSession: () => void;
}

interface CustomGeocoder {
    updateSearchTerm: (term: string) => void;
}

const DEFAULT_COORDINATES: TupleCoordinate = [-70.6506, -33.4372];
const DEFAULT_ZOOM = 13;

const markerCoordinates = ref<TupleCoordinate>(DEFAULT_COORDINATES);
const isDraggable = ref(false);

const mapID = "newEventMap";
const mapRef = useMapboxRef(mapID);

const markerID = "newEventMarker";
const markerRef = useMapboxMarkerRef(markerID);

const currentZoom = computed(() => mapRef.value?.getZoom());
const getMarkerCoordinates = () => markerCoordinates.value;

const modalRef = ref<Modal | null>(null);
const confirmModalRef = ref<Modal | null>(null);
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
};

const flyToCenter = () => {
    const zoom = currentZoom.value;
    const coordinates = getMarkerCoordinates();
    flyTo(coordinates, zoom, {
        speed: 0.5,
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

const props = defineProps<{
    modal: ModalData;
}>();

// "Admite más estudiantes": solo cuentan los estudiantes ya validados con crédito compatible.
const {
    available,
    locked: availableLocked,
    hint: availableHint,
    reset: resetAvailable,
} = useAvailableToggle(
    computed(() => props.modal.data.manualSession.selectedFormat),
    computed(() => props.modal.data.manualSession.clients.filter((client) => client.is_valid === true).length),
    computed(() => props.modal.data.manualSession.clients.length),
);
watch(available, (value) => (props.modal.data.manualSession.available = value), { immediate: true });

const modalPrimaryActionLabel = computed(() => {
    if (props.modal.data.showConfirmation) return "Confirmar creación";

    if (props.modal.data.selectedEventType === "Evento personal") return "Crear evento";

    if (!props.modal.data.hasValidatedStudents) return "Validar estudiantes";

    const hasPendingSelection = props.modal.data.manualSession.clients.some(
        (student) => (student.valid_options?.length || 0) > 1 && !student.selected_transaction_id,
    );

    return hasPendingSelection ? "Resolver opciones" : "Crear sesión";
});

const formatStudentLabel = (student: { first_name?: string | null; last_name?: string | null; email?: string }) => {
    const fullName = [student.first_name, student.last_name].filter(Boolean).join(" ").trim();
    return fullName || student.email || "Estudiante sin nombre";
};

const formatDuplaLabel = (student: { first_name?: string | null; last_name?: string | null; email?: string }) => {
    const fullName = [student.first_name, student.last_name].filter(Boolean).join(" ").trim();
    return fullName || "";
};

watch(
    () => props.modal.data.manualSession.selectedModality,
    (newModality) => {
        if (newModality === "Presencial") {
            modalRef.value?.scrollToBottom();
        }
    },
);

watch(
    () => props.modal.data.showConfirmation,
    (showConfirmation) => {
        if (showConfirmation) {
            const coordinates =
                props.modal.data.manualSession.selectedModality === "Presencial"
                    ? props.modal.data.manualSession.locationCoordinates
                    : null;

            confirmModalRef.value?.openModal();
        } else {
            confirmModalRef.value?.closeModal();
        }
    },
);

watch(markerCoordinates, (newCoordinates) => {
    props.modal.data.manualSession.locationCoordinates = newCoordinates;
});

const handleOpenModal = () => {
    resetAvailable(true); // una sesión nueva parte abierta
    modalRef.value?.openModal();
};

const handleCloseModal = () => {
    modalRef.value?.closeModal();
    confirmModalRef.value?.closeModal();
};

defineExpose({
    openModal: handleOpenModal,
    closeModal: handleCloseModal,
});

onMounted(() => {
    updateInputValue();
    props.modal.data.manualSession.locationCoordinates = markerCoordinates.value;
});
 </script>
