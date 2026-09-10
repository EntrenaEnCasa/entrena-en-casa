<template>
    <div class="relative">
        <div>
            <div class="mb-4 flex flex-col items-center justify-between gap-5 lg:flex-row">
                <h3 class="text-xl font-medium">Agendar sesión</h3>
                <div class="flex flex-col items-center">
                    <button
                        @click="openLocationModal"
                        class="flex gap-x-2 rounded-md bg-gray-200 px-4 py-2 text-gray-500"
                        :class="{ invisible: isOnline }"
                    >
                        <Icon name="heroicons:map-pin" class="flex-shrink-0 text-2xl" />
                        <div class="max-w-xs">
                            <p v-show="!selectedLocation">Ubicación</p>
                            <p v-show="selectedLocation" class="line-clamp-1">
                                {{ selectedLocation?.place_name }}
                            </p>
                        </div>
                    </button>

                    <div
                        class="mt-2 flex items-center gap-x-1 text-secondary"
                        :class="{ invisible: isOnline }"
                    >
                        <p class="text-sm font-semibold">¿Por qué necesitan mi ubicación?</p>
                        <Icon name="ion:information-circle-outline" class="text-xl" />
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <span :class="{ 'text-gray-400': isOnline }">Presencial</span>
                    <!-- Toggle container -->
                    <button
                        class="relative h-8 w-14 rounded-full p-1"
                        :class="[isOnline ? 'bg-secondary' : 'bg-primary']"
                        @click="isOnline = !isOnline"
                    >
                        <!-- Toggle thumb -->
                        <div
                            class="absolute left-1 top-1 h-6 w-6 rounded-full bg-white transition-transform"
                            :class="{ 'translate-x-6': isOnline }"
                        ></div>
                    </button>
                    <span :class="{ 'text-gray-400': !isOnline }">Online</span>
                </div>
            </div>
            <div class="mt-14 flex items-center justify-between">
                <button
                    @click="goToPreviousWeekAndUpdateSelectedDate"
                    :disabled="isStartWeek"
                    class="group"
                >
                    <Icon
                        class="text-5xl text-secondary group-disabled:cursor-not-allowed group-disabled:text-secondary-100"
                        name="heroicons:chevron-left-20-solid"
                    />
                </button>
                <div
                    v-show="!sessionsLoading"
                    class="flex flex-nowrap gap-2 overflow-x-auto py-2 md:flex-wrap md:overflow-visible"
                >
                    <span
                        v-for="(day, index) in weekDays"
                        @click="selectDate(day)"
                        :key="index"
                        class="flex min-w-32 cursor-pointer flex-col items-center rounded-md px-4 py-2 text-gray-700 outline"
                        :class="{
                            'bg-secondary text-white opacity-100 outline-secondary':
                                day.toISOString() === selectedDate.toISOString(),
                            'bg-gray-200 opacity-50 outline-dashed outline-gray-500':
                                !hasSessionsOnDay(day) &&
                                ((!isOnline && selectedLocation !== null) || isOnline),
                            'bg-gray-200 outline-transparent':
                                (!isOnline && selectedLocation == null) ||
                                (!isOnline && selectedLocation != null && hasSessionsOnDay(day)) ||
                                (isOnline && hasSessionsOnDay(day)),
                        }"
                    >
                        <span class="text-xs capitalize">{{ formatDate(day).weekday }}</span>
                        <span class="text-2xl font-semibold">{{ formatDate(day).day }}</span>
                        <span class="capitalize">{{ formatDate(day).month }}</span>
                    </span>
                </div>

                <div v-show="sessionsLoading">
                    <CommonLoading text="Cargando sesiones" />
                </div>

                <button @click="goToNextWeekAndUpdateSelectedDate">
                    <Icon class="text-5xl text-secondary" name="heroicons:chevron-right-20-solid" />
                </button>
            </div>
            <div v-show="!sessionsLoading" class="my-10">
                <div
                    v-show="(!selectedLocation && !isOnline) || filteredProfessionals.length === 0"
                    class="mt-10 w-full rounded-xl border p-10 text-center shadow-md"
                >
                    <div v-show="!selectedLocation && !isOnline">
                        <h2 class="mb-5 text-3xl font-semibold text-primary">
                            No se ha ingresado ubicación
                        </h2>
                        <p class="mx-auto max-w-2xl text-gray-700">
                            No podemos mostrarte sesiones presenciales si no ingresas la
                            <span class="font-bold"> ubicación aproximada </span>
                            , ya que no sabemos si el profesional tendrá cobertura. Puedes ingresar
                            <span class="font-bold"> “Online” </span>
                            como opción si no deseas que sea presencial.
                        </p>
                    </div>
                    <div
                        v-show="selectedLocation && !isOnline && filteredProfessionals.length === 0"
                    >
                        <h2 class="mb-5 text-3xl font-semibold text-primary">
                            No hay profesionales
                        </h2>
                        <p class="mx-auto max-w-2xl text-gray-700">
                            No encontramos ninguna hora con nuestros profesionales para la ubicación
                            y fecha ingresada. Prueba otra fecha o prueba otra ubicación.
                        </p>
                    </div>
                    <div v-show="isOnline && filteredProfessionals.length === 0">
                        <h2 class="mb-5 text-3xl font-semibold text-primary">
                            No hay profesionales
                        </h2>
                        <p class="mx-auto max-w-2xl text-gray-700">
                            No encontramos ninguna hora con nuestros profesionales para la fecha
                            ingresada. Prueba otra fecha.
                        </p>
                    </div>
                </div>
                <div
                    v-show="
                        ((selectedLocation && !isOnline) || isOnline) &&
                        filteredProfessionals.length === 0
                    "
                    class="inline-flex w-full flex-col items-center text-center"
                >
                    <p class="mx-auto mb-3 mt-6 max-w-xl text-gray-700">
                        Puedes ponerte en contacto directamente con el administrador para coordinar
                        una sesión a través de whatsapp
                    </p>
                    <NuxtLink
                        to="https://wa.me/56971370313?text=Hola%20Entrena%20En%20Casa,%20tengo%20una%20duda."
                        target="_blank"
                        class="space-x-1 rounded px-4 py-1.5 text-primary"
                    >
                        <Icon name="logos:whatsapp-icon" class="text-4xl" />
                        <span class="underline underline-offset-4">Contactar</span>
                    </NuxtLink>
                </div>
                <div
                    v-show="filteredProfessionals.length > 0"
                    class="grid grid-cols-1 gap-4 xl:grid-cols-2"
                >
                    <div
                        v-for="(professional, index) in filteredProfessionals"
                        :key="index"
                        class="flex flex-col gap-6 rounded-xl border bg-white p-6 md:flex-row md:items-center md:justify-between"
                    >
                        <!-- Professional Info Section -->
                        <div class="flex flex-col items-center gap-4 md:items-start">
                            <div class="flex items-center gap-4">
                                <img
                                    :src="professional.photo_url"
                                    :alt="`${professional.first_name} ${professional.last_name}`"
                                    class="h-20 w-20 rounded-full object-cover"
                                />
                                <div>
                                    <h3 class="text-xl font-semibold">
                                        {{ professional.first_name }} {{ professional.last_name }}
                                    </h3>
                                    <p class="text-sm text-gray-600">{{ professional.title }}</p>
                                </div>
                            </div>
                            <div class="flex gap-2">
                                <button
                                    @click="openProfileModal(professional)"
                                    class="flex items-center gap-1 rounded-md bg-primary px-4 py-2 text-white transition hover:bg-primary/90"
                                >
                                    <span>Ver Perfil</span>
                                    <Icon name="heroicons:arrow-top-right-on-square" class="text-lg" />
                                </button>
                            </div>
                        </div>

                        <!-- Sessions Section -->
                        <div class="flex-1 space-y-4 md:pl-6">
                            <div v-if="professional.customSessions.length > 0">
                                <h3 class="mb-2 font-medium">Personalizada</h3>
                                <div class="flex flex-wrap gap-2">
                                    <button
                                        v-for="session in professional.customSessions"
                                        :key="session.session_info.session_id"
                                        @click="openConfirmationModal(professional, session)"
                                        class="rounded-full border bg-secondary px-4 py-1.5 text-white transition hover:bg-secondary/90"
                                    >
                                        <p class="text">{{ session.start_time }}hrs</p>
                                    </button>
                                </div>
                            </div>
                            <div v-if="professional.groupSessions.length > 0">
                                <h3 class="mb-2 font-medium">Grupal</h3>
                                <div
                                    class="flex flex-wrap gap-2"
                                    :class="[isOnline ? 'gap-2' : 'gap-4']"
                                >
                                    <div
                                        class="flex flex-col gap-2"
                                        v-for="session in professional.groupSessions"
                                    >
                                        <a
                                            v-if="!isOnline"
                                            target="__blank"
                                            :href="session.session_info.link"
                                            class="text-secondary"
                                        >
                                            <Icon
                                                name="fa6-solid:location-dot"
                                                class="mr-1 text-xl"
                                            />
                                            <span
                                                class="text-sm font-medium underline underline-offset-4"
                                                >Ver ubicación</span
                                            >
                                        </a>
                                        <button
                                            @click="openConfirmationModal(professional, session)"
                                            class="rounded-full border bg-secondary px-4 py-1.5 text-center text-white transition hover:bg-secondary/90"
                                        >
                                            <p class="text">{{ session.start_time }}hrs</p>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <Teleport to="body">
            <CommonModal ref="locationModal">
                <div class="px-2 py-4">
                    <h2 class="mb-6 text-center text-xl font-semibold">Ingresa tu dirección</h2>
                    <MapsMapboxGeocoder ref="geocoderRef" @locationSelected="flyToLocation" />
                    <div>
                        <div
                            class="relative mt-5 flex h-full min-h-[300px] w-full justify-center lg:min-w-[400px]"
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
                    </div>
                    <div
                        v-show="!isDraggable"
                        class="mt-3 flex flex-col items-center text-secondary"
                    >
                        <p>¿El pin no coincide con la ubicación?</p>
                        <button class="font-medium underline" @click="isDraggable = true">
                            Ajustar ubicación
                        </button>
                    </div>
                    <div
                        v-show="isDraggable"
                        class="mt-3 flex flex-col items-center text-secondary"
                    >
                        <button class="font-medium underline" @click="isDraggable = false">
                            Dejar de ajustar ubicación
                        </button>
                    </div>
                    <div class="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                        <CommonButton @click="closeLocationModal" class="bg-tertiary px-5 py-2">
                            Cancelar
                        </CommonButton>
                        <CommonButton @click="confirmLocation" class="bg-primary px-5 py-2">
                            Confirmar ubicación
                        </CommonButton>
                    </div>
                </div>
            </CommonModal>
        </Teleport>
        <Teleport to="body">
            <CommonModal ref="confirmationModal">
                <div class="px-2 py-4">
                    <h3 class="mb-10 text-center text-2xl font-semibold">Confirmación de datos</h3>
                    <div class="grid grid-cols-2 gap-3">
                        <p class="justify-self-end">Profesional:</p>
                        <p class="font-semibold">
                            {{ selectedSession?.professional.name }}
                        </p>
                        <p class="justify-self-end">Fecha:</p>
                        <p class="font-semibold">
                            {{ selectedSession?.session.date }}
                        </p>
                        <p class="justify-self-end">Hora:</p>
                        <p class="font-semibold">
                            {{ selectedSession?.session.start_time }}
                        </p>
                        <p class="justify-self-end">Modalidad:</p>
                        <p class="font-semibold">
                            {{ selectedSession?.session.modality }}
                        </p>
                        <template v-if="selectedSession?.session.location">
                            <p class="justify-self-end">Ubicación de la sesión:</p>
                            <p v-if="!selectedSession?.isGroup" class="max-w-60 font-semibold">
                                {{ selectedSession?.session.location }}
                            </p>
                            <a
                                v-else
                                :href="selectedSession?.session.location"
                                target="__blank"
                                class="flex max-w-60 items-center font-medium text-secondary"
                            >
                                <Icon name="fa6-solid:location-dot" class="mr-1 text-xl" />
                                <span class="underline underline-offset-4">Ver ubicación</span>
                            </a>
                        </template>
                    </div>

                    <div v-if="availableCredits.length > 0" class="mt-5 rounded-lg border bg-gray-50 p-4">
                        <p class="mb-2 text-sm font-semibold text-gray-700">Crédito que se consumirá</p>
                        <div v-if="availableCredits.length === 1" class="text-sm text-gray-600">
                            <p class="font-medium">
                                {{ getCreditLabel(availableCredits[0]) }}
                            </p>
                            <p class="text-xs text-gray-500">
                                {{ availableCredits[0].available_credits }} sesiones disponibles · comprado el {{ availableCredits[0].purchase_date }}
                            </p>
                            <p v-if="availableCredits[0].linked_user" class="mt-1 text-xs text-indigo-600">
                                Crédito de dupla. Se aplicará automáticamente junto a su pareja.
                            </p>
                            <p v-else class="mt-1 text-xs text-emerald-600">
                                Crédito autoseleccionado porque es la única opción disponible.
                            </p>
                        </div>
                        <div v-else class="space-y-2">
                            <select
                                v-model="selectedTransactionId"
                                class="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none"
                            >
                                <option v-for="credit in availableCredits" :key="credit.transaction_id" :value="credit.transaction_id">
                                    {{ getCreditLabel(credit) }} · {{ credit.available_credits }} disponibles · comprado el {{ credit.purchase_date }}
                                </option>
                            </select>
                            <p class="text-xs text-gray-500">
                                Elige cuál crédito usar para esta sesión.
                            </p>
                        </div>
                    </div>

                    <div class="mt-6 flex flex-col-reverse gap-2 md:flex-row md:justify-between">
                        <CommonButton @click="closeLocationModal" class="bg-tertiary px-5 py-2">
                            Cancelar
                        </CommonButton>
                        <CommonButton
                            @click="confirmSession"
                            class="bg-primary px-5 py-2"
                            :loading="confirmSessionLoading"
                            :disabled="!selectedTransactionId"
                        >
                            Confirmar sesión
                        </CommonButton>
                    </div>
                </div>
            </CommonModal>
        </Teleport>
        <Teleport to="body">
            <CommonModal ref="profileModal">
                <div class="px-2 py-4">
                    <div v-if="professionalProfileLoading" class="flex justify-center py-10">
                        <CommonLoading text="Cargando perfil" />
                    </div>
                    <div v-else-if="selectedProfessional" class="max-w-3xl">
                        <!-- Header con foto y fondo -->
                        <div class="relative mb-20 overflow-visible rounded-xl">
                            <div 
                                class="h-48 bg-cover bg-center"
                                :style="{ backgroundImage: `url(${selectedProfessional.bgImage})` }"
                            >
                                <div class="absolute inset-0 bg-gradient-to-b from-transparent to-black/30 rounded-xl"></div>
                            </div>
                            <div class="absolute -bottom-16 left-1/2 -translate-x-1/2 transform">
                                <img
                                    :src="selectedProfessional.photo_url"
                                    :alt="`${selectedProfessional.first_name} ${selectedProfessional.last_name}`"
                                    class="h-32 w-32 rounded-full border-4 border-white object-cover shadow-lg"
                                />
                            </div>
                        </div>

                        <!-- Información del profesional -->
                        <div class="text-center">
                            <h2 class="text-3xl font-bold text-gray-900">
                                {{ selectedProfessional.first_name }} {{ selectedProfessional.last_name }}
                            </h2>
                            <p class="mt-2 text-lg text-gray-600">{{ selectedProfessional.title }}</p>
                            <p v-if="selectedProfessional.institution" class="mt-1 text-sm text-gray-500">
                                {{ selectedProfessional.institution }}
                            </p>
                        </div>

                        <!-- Biografía -->
                        <div v-if="selectedProfessional.biography" class="mt-8">
                            <h3 class="mb-3 text-xl font-semibold text-gray-900">Sobre mí</h3>
                            <p class="whitespace-pre-line text-gray-700">{{ selectedProfessional.biography }}</p>
                        </div>
                    </div>
                    <div v-else class="flex justify-center py-10">
                        <p class="text-gray-700">Este profesional aún no tiene perfil público o ocurrió un error al cargarlo.</p>
                        </div>
                </div>
            </CommonModal>
        </Teleport>
    </div>
</template>

<script setup lang="ts">
// @ts-nocheck
import { useUserStore } from "~/stores/UserStore";
import { useWeekNavigation } from "~/composables/time/useWeekNavigation";
import { useMapInteraction } from "~/composables/maps/useMapInteraction";
import { useGeocoding } from "~/composables/maps/useGeocoding";
import { useToast } from "vue-toastification";
import type { Credit } from "@/types/models/credit";
import type { APICheckCreditsResponse } from "@/types/api/credits";

const DEFAULT_COORDINATES = [-70.6506, -33.4372];
const DEFAULT_ZOOM = 13;

const mapID = "studentMap";
const mapRef = useMapboxRef(mapID);

const markerID = "studentMarker";
const markerRef = useMapboxMarkerRef(markerID);
const isDraggable = ref(false);

const currentZoom = computed(() => mapRef.value?.getZoom());

const geocoderRef = ref(null);
const markerCoordinates = ref(DEFAULT_COORDINATES);
const getMarkerCoordinates = () => markerCoordinates.value;

const { getReverseGeocodingData } = useGeocoding();
const { weekDays, isStartWeek, goToPreviousWeek, goToNextWeek, formatDate } = useWeekNavigation();
const { flyTo, calculateDurationBasedOnDistance, calculateDistance } = useMapInteraction(mapRef);
const runtimeConfig = useRuntimeConfig();
const userStore = useUserStore();
const toast = useToast();
const DEBUG_TIME_DIAGNOSTICS = true;

const isOnline = ref(false);
const professionals = ref([]);

const toLocalDateString = (value) => {
    const date = value instanceof Date ? new Date(value) : new Date(value);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const logScheduleDiagnostics = (source, requestBody, response) => {
    if (!DEBUG_TIME_DIAGNOSTICS) return;

    const rows = [];
    const professionalsList = response?.professionals || [];

    professionalsList.forEach((professional) => {
        const sessions = professional?.sessions || [];
        sessions.forEach((session) => {
            rows.push({
                source,
                professional_id: professional?.user_id,
                professional_name: `${professional?.first_name || ""} ${professional?.last_name || ""}`.trim(),
                session_id: session?.session_info?.session_id,
                event_id: session?.event_id,
                date: session?.date,
                start_time: session?.start_time,
                end_time: session?.end_time,
                format: session?.session_info?.format,
                modality: session?.session_info?.modality,
            });
        });
    });

    console.groupCollapsed(`[TIME-DIAG][${source}] start_date=${requestBody?.start_date} tz=${Intl.DateTimeFormat().resolvedOptions().timeZone}`);
    console.table(rows);
    console.groupEnd();
};

const filteredProfessionals = computed(() => {
    const selectedDateString = toLocalDateString(selectedDate.value);

    const filteredData = professionals.value
        .map((professional) => {
            const filteredSessions = professional.sessions.filter((session) => {
                return session.date.startsWith(selectedDateString);
            });

            const customSessions = filteredSessions.filter(
                (session) => session.session_info.format === "Personalizado",
            );
            const groupSessions = filteredSessions.filter(
                (session) => session.session_info.format === "Grupal",
            );

            return {
                ...professional,
                customSessions: customSessions,
                groupSessions,
            };
        })
        .filter(
            (professional) =>
                professional.customSessions.length > 0 || professional.groupSessions.length > 0,
        );

    return filteredData;
});

const hasSessionsOnDay = (day) => {
    // Convert the day to a YYYY-MM-DD string format
    const dayString = toLocalDateString(day);

    // Check if there are professionals with sessions on this day
    return professionals.value.some((professional) =>
        professional.sessions.some((session) => {
            // Extract the date part of the session.date and compare
            const sessionDate = session.date.split("T")[0];
            return sessionDate === dayString;
        }),
    );
};

const sessionsLoading = ref(false);

// Mapbox map methods

const onMarkerDragEnd = () => {
    if (!markerRef.value) return;
    const coordinates = markerRef.value.getLngLat().toArray();
    setMarkerCoordinates(coordinates);
    flyToCenter();
    updateInputValue();
};

const flyToCenter = () => {
    const zoom = currentZoom.value;
    const coordinates = getMarkerCoordinates();
    flyTo(coordinates, zoom, {
        speed: 0.5,
    });
};

const flyToLocation = (location) => {
    const newCoordinates = location.center;
    const currentLocation = mapRef.value?.getCenter().toArray();
    const distance = calculateDistance(currentLocation, newCoordinates);
    const duration = calculateDurationBasedOnDistance(distance);
    const zoom = DEFAULT_ZOOM;

    flyTo(newCoordinates, zoom, { duration });

    setMarkerCoordinates(newCoordinates);
};

const setMarkerCoordinates = (coordinates) => {
    markerCoordinates.value = coordinates;
    // markerRef.value.setLngLat(coordinates);
};

const updateInputValue = async () => {
    const geocodingData = await getReverseGeocodingData(getMarkerCoordinates());
    const address = geocodingData.place_name;
    geocoderRef.value.updateSearchTerm(address);
};

const selectedDate = ref(weekDays.value[0]);
const startOfWeek = computed(() => weekDays.value[0]);

const goToNextWeekAndUpdateSelectedDate = () => {
    goToNextWeek();
    selectDate(weekDays.value[0]);
};

const goToPreviousWeekAndUpdateSelectedDate = () => {
    goToPreviousWeek();
    selectDate(weekDays.value[0]);
};

const selectDate = (day) => {
    selectedDate.value = day;
};

const locationModal = ref(null);
const selectedLocation = ref(null);

const openLocationModal = () => {
    locationModal.value.openModal();
};

const closeLocationModal = () => {
    locationModal.value.closeModal();
};

const confirmLocation = async () => {
    await updateSelectedLocationToCurrentLocation();
    saveLocation();
    closeLocationModal();
    getSessions();
};

const saveLocation = async () => {
    const user = userStore.user;
    const newUser = {
        ...user,
        location: {
            lng: markerCoordinates.value[0],
            lat: markerCoordinates.value[1],
        },
    }; 
    userStore.setUser(newUser);
};
const profileModal = ref(null);
const selectedProfessional = ref(null);
const professionalProfileLoading = ref(false);

const getRandomBgImage = () => {
    const randomNum = Math.floor(Math.random() * 5) + 1;
    return `/professional/bg-professional-${randomNum}.jpg`;
};

const openProfileModal = async (professional) => {
    professionalProfileLoading.value = true;
    profileModal.value.openModal();
    
    try {
        const response = await $fetch(
            `${runtimeConfig.public.apiBase}/student/professional/${professional.user_id}`,
            {
                method: "GET",
                credentials: "include",
            },
        );

        if (response.success && response.professional) {
            selectedProfessional.value = {
                ...response.professional,
                bgImage: getRandomBgImage(),
            };
        }
    } catch (error) {
        console.log(error);
        toast.error("Error al cargar el perfil del profesional");
        closeProfileModal();
    } finally {
        professionalProfileLoading.value = false;
    }
};

const closeProfileModal = () => {
    profileModal.value.closeModal();
    setTimeout(() => {
        selectedProfessional.value = null;
    }, 300);
};


const confirmationModal = ref(null);
const selectedSession = ref(null);
const confirmSessionLoading = ref(false);
const availableCredits = ref<Credit[]>([]);
const selectedTransactionId = ref<number | null>(null);

const selectedCredit = computed(() => {
    return availableCredits.value.find((credit) => credit.transaction_id === selectedTransactionId.value) ?? null;
});

const isSelectedCreditDupla = computed(() => {
    return selectedCredit.value?.linked_user !== null;
});

const getCreditLabel = (credit) => {
    const formatLabel = getCreditTypeLabel(credit.credit_type, credit.format_credit);
    return `${formatLabel}`;
};

const getCreditTypeLabel = (creditType, creditFormat) => {
    if (creditType === "PP" && creditFormat === "Dupla") return "Personalizado Presencial Dupla";
    if (creditType === "PP") return "Personalizado Presencial";
    if (creditType === "GP") return "Grupal Presencial";
    if (creditType === "PO" && creditFormat === "Dupla") return "Personalizado Online Dupla";
    if (creditType === "PO") return "Personalizado Online";
    if (creditType === "GO") return "Grupal Online";
    return "Crédito";
};

const loadCreditsForSession = async (sessionId) => {
    const response = await $fetch<APICheckCreditsResponse>(
        `${runtimeConfig.public.apiBase}/student/check-credits/${sessionId}`,
        {
            method: "GET",
            credentials: "include",
        },
    );

    if (!response.success) {
        throw new Error(response.message || "No fue posible verificar los créditos disponibles");
    }

    availableCredits.value = response.credits || [];
    selectedTransactionId.value = availableCredits.value.length === 1
        ? availableCredits.value[0].transaction_id
        : availableCredits.value[0]?.transaction_id ?? null;
};

const openConfirmationModal = async (professionalData, sessionData) => {
    let location;
    if (!isOnline.value && sessionData.session_info.format === "Personalizado") {
        location = selectedLocation.value.place_name;
    } else if (!isOnline.value && sessionData.session_info.format === "Grupal") {
        location = sessionData.session_info.link;
    } else {
        location = null;
    }

    const newSession = {
        professional: {
            name: professionalData.first_name + " " + professionalData.last_name,
            title: professionalData.title,
            photo: professionalData.photo_url,
        },
        session: {
            id: sessionData.session_info.session_id,
            date: sessionData.date,
            start_time: sessionData.start_time,
            modality: sessionData.session_info.modality,
            location: location,
        },
        isGroup: sessionData.session_info.format === "Grupal",
    };

    try {
        await loadCreditsForSession(newSession.session.id);
        selectedSession.value = newSession;
        confirmationModal.value.openModal();
    } catch (error) {
        console.log(error);
        toast.error(error instanceof Error ? error.message : "No se pudieron cargar los créditos disponibles");
    }
};

const confirmSession = async () => {
    confirmSessionLoading.value = true;

    if (!selectedTransactionId.value) {
        toast.error("Debes seleccionar un crédito para esta sesión");
        confirmSessionLoading.value = false;
        return;
    }

    const body = {
        session_id: selectedSession.value.session.id,
        user_id: userStore.user.user_id,
        transaction_id: selectedTransactionId.value,
        is_dupla: isSelectedCreditDupla.value,
    };

    try {
        const response = await $fetch(`${runtimeConfig.public.apiBase}/student/session`, {
            method: "POST",
            credentials: "include",
            body: body,
        });

        if (response.success) {
            toast.success(response.message);
            getSessions();
        } else {
            toast.error(response.message);
        }
    } catch (error) {
        console.log(error);
        toast.error("Ocurrió un error al confirmar la sesión");
    } finally {
        confirmSessionLoading.value = false;
        confirmationModal.value.closeModal();
        availableCredits.value = [];
        selectedTransactionId.value = null;
    }
};

const getInPersonSessions = async () => {
    sessionsLoading.value = true;
    if (!selectedLocation.value) {
        professionals.value = [];
        sessionsLoading.value = false;
        return;
    }

    const body = {
        lng: markerCoordinates.value[0],
        lat: markerCoordinates.value[1],
        short_code: selectedLocation.value.context[3].short_code,
        start_date: toLocalDateString(startOfWeek.value),
        user_id: userStore.user.user_id,
    };

    try {
        const response = await $fetch(
            `${runtimeConfig.public.apiBase}/student/sessions/in-person`,
            {
                method: "POST",
                credentials: "include",
                body: body,
            },
        );

        if (response.success) {
            professionals.value = response.professionals;
            logScheduleDiagnostics("student/sessions/in-person", body, response);
        } else {
            professionals.value = [];
            logScheduleDiagnostics("student/sessions/in-person", body, response);
            toast.error(response.message);
        }
    } catch (error) {
        console.log(error);
        professionals.value = [];
        toast.error("Ocurrió un error al cargar las sesiones");
    } finally {
        sessionsLoading.value = false;
    }
};

const getOnlineSessions = async () => {
    sessionsLoading.value = true;

    const body = {
        start_date: toLocalDateString(startOfWeek.value),
        user_id: userStore.user.user_id,
    };

    try {
        const response = await $fetch(`${runtimeConfig.public.apiBase}/student/sessions/online`, {
            method: "POST",
            credentials: "include",
            body: body,
        });

        logScheduleDiagnostics("student/sessions/online", body, response);

        if (response.success) {
            professionals.value = response.professionals;
        } else {
            professionals.value = [];
            toast.error(response.message);
        }
    } catch (error) {
        console.log(error);
        professionals.value = [];
        toast.error("Ocurrió un error al cargar las sesiones");
    } finally {
        sessionsLoading.value = false;
    }
};

const getSessions = () => {
    if (isOnline.value) {
        getOnlineSessions();
    } else {
        getInPersonSessions();
    }
};

watch(isOnline, () => {
    getSessions();
});

watch(startOfWeek, () => {
    getSessions();
});

onMounted(async () => {
    if (userStore.user.location != undefined) {
        sessionsLoading.value = true;
        const location = userStore.user.location;
        setMarkerCoordinates([location.lng, location.lat]);
        await updateSelectedLocationToCurrentLocation();
    }
    updateInputValue();
    getSessions();
});

const updateSelectedLocationToCurrentLocation = async () => {
    const location = await getReverseGeocodingData(getMarkerCoordinates());
    selectedLocation.value = location;
};

const {setSEO} = useSEO();
setSEO({
  title: 'Reserva Sesión de Entrenamiento - Entrena en Casa',
  description: 'Agenda tu entrenamiento personalizado online y a domicilio. Personal trainer en Santiago, Viña del Mar, Concón y más. Sesiones grupales en tu ciudad y Online.',
  keywords: [
    "entrenamiento personalizado en casa", "Entrenamiento al aire", "personal trainer certificado", "entrenador fitness online", "personal trainer online",
    "reservar entrenador a domicilio", "Personal trainer en santiago", "Personal Trainer Concon", "Contratar Personal Trainer a domicilio",
    "Personal Trainer en mi hotel", "Ejercicio físico en casa", "Personal trainer en ñuñoa", "Personal Trainer Hotel Santiago", "Personal Trainer Hotel Viña del Mar"
  ],
  image: '/SEO/user/dashboard/schedule.png',
  type: 'website'
})


</script>
