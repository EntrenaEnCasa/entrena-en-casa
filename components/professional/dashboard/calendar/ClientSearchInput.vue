<template>
    <div class="relative">
        <div
            class="box-border max-w-2xl rounded-md border px-5 py-3.5 text-sm text-gray-800"
            :class="{ 'ring-2 ring-inset ring-primary': inputFocused }"
        >
            <div v-if="validationPending" class="mb-3 flex items-center gap-2 text-xs text-gray-500">
                <CommonLoading text="Validando estudiantes" />
            </div>
            <div class="flex flex-wrap items-center gap-x-2 gap-y-4">
                <input
                    type="text"
                    v-model="searchTerm"
                    :placeholder="placeholder"
                    class="w-full outline-none"
                    @focus="inputFocused = true"
                    @blur="inputFocused = false"
                    @input="delayedFetchResults"
                    @keydown="handleKeydown"
                />
                <div v-for="(chip, index) in chips" :key="chip.user_id" class="w-full">
                    <span
                        class="inline-flex w-full flex-col gap-2 rounded-md px-3 py-2 text-xs font-medium text-white"
                        :class="chipClasses(chip)"
                    >
                        <div class="flex items-center justify-between gap-3">
                            <div class="flex items-center gap-2">
                                <Icon
                                    @click="removeChip(index)"
                                    class="cursor-pointer text-lg"
                                    name="fa6-solid:circle-xmark"
                                />
                                <div class="text-left leading-tight">
                                    <p class="font-medium">{{ formatStudentLabel(chip) }}</p>
                                    <p class="text-[11px] opacity-90">{{ chip.email }}</p>
                                    <p v-if="chip.dupla_parent_user_id" class="text-[11px] opacity-90">
                                        Dupla vinculada automáticamente
                                    </p>
                                </div>
                            </div>
                            <span v-if="chip.is_valid === false" class="rounded-full bg-white/20 px-2 py-1 text-[10px]">
                                Error
                            </span>
                            <span v-else-if="chip.is_valid === true && chip.valid_options?.length" class="rounded-full bg-white/20 px-2 py-1 text-[10px]">
                                Validado
                            </span>
                            <span v-else class="rounded-full bg-white/20 px-2 py-1 text-[10px]">
                                Pendiente
                            </span>
                        </div>

                        <div v-if="chip.valid_options?.length > 1" class="w-full text-left text-xs">
                            <label class="mb-1 block font-medium text-white/90">Opción</label>
                            <select
                                v-model="chip.selected_transaction_id"
                                class="w-full rounded-md border border-white/30 bg-white px-3 py-2 text-xs text-gray-800 outline-none"
                                @change="logSelection(chip)"
                            >
                                <option :value="null" disabled>Elige una opción</option>
                                <option
                                    v-for="option in chip.valid_options"
                                    :key="option.transaction_id"
                                    :value="option.transaction_id"
                                >
                                    {{ formatOptionLabel(option) }}
                                </option>
                            </select>
                        </div>

                        <div v-if="chip.dupla_parent_user_id" class="w-full rounded-md bg-white/20 px-3 py-2 text-left text-[11px] text-white">
                            <p class="font-medium">Dupla agregada</p>
                            <p>{{ formatStudentLabel(chip) }} · {{ chip.email }}</p>
                        </div>

                        <p v-if="chip.error_message" class="w-full rounded-md bg-white/15 px-3 py-2 text-left text-[11px] leading-4 text-white">
                            {{ chip.error_message }}
                        </p>
                    </span>
                </div>
            </div>
            <div
                class="absolute left-0 right-0 top-[110%] rounded-md border bg-white p-3 shadow-lg"
                v-if="inputFocused && searchTerm"
            >
                <CommonLoading v-if="isLoading" text="Buscando" />
                <ul v-else>
                    <li
                        v-show="(isSearchPending || isLoading) && filteredResults.length === 0"
                        class="px-3 py-2"
                    >
                        Se buscará {{ searchTerm }}
                    </li>
                    <li
                        class="px-3 py-2"
                        v-if="
                            filteredResults.length === 0 &&
                            !isLoading &&
                            hasFetched &&
                            !isSearchPending
                        "
                    >
                        No se encontraron resultados
                    </li>
                    <li
                        class="rounded px-3 py-2 hover:bg-gray-100"
                        v-show="filteredResults.length > 0"
                        v-for="(result, index) in filteredResults"
                        :key="result.user_id"
                        @mousedown="addChip(result)"
                        :class="{
                            'bg-gray-200': index === selectedResultIndex,
                        }"
                    >
                        <p v-if="result.first_name" class="font-medium">
                            {{ result.first_name }} {{ result.last_name }}
                        </p>
                        <p v-else class="font-medium">
                            {{ result.email }}
                        </p>
                        <p class="text-xs">
                            {{ result.email }}
                        </p>
                    </li>
                </ul>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useUserStore } from "~/stores/UserStore";
import { useToast } from "vue-toastification";

const userStore = useUserStore();
const runtimeConfig = useRuntimeConfig();
const toast = useToast();

const props = defineProps({
    selectedFormat: {
        type: String,
        default: "",
    },
    clients: {
        type: Array,
        default: () => [],
    },
    validationPending: {
        type: Boolean,
        default: false,
    },
});

const chips = defineModel("clients", {
    type: Array,
    default: () => [],
});

const placeholder = "Ingresa el correo electrónico o nombre";
const searchTerm = ref("");
const inputFocused = ref(false);
const results = ref([]);
const isLoading = ref(false);
const hasFetched = ref(false);
const isSearchPending = ref(false);
const selectedResultIndex = ref(-1);
let timeoutId = null;

const maxChips = computed(() => {
    return props.selectedFormat === "Personalizado" ? 1 : Infinity;
});

const chipClasses = (chip) => {
    if (chip.is_valid === false) return "bg-red-500";
    if (chip.dupla_parent_user_id) return "bg-indigo-500";
    if (chip.valid_options?.length > 1 && !chip.selected_transaction_id) return "bg-amber-500";
    if (chip.valid_options?.length === 1 || chip.is_valid === true) return "bg-emerald-600";
    return "bg-secondary";
};

const formatStudentLabel = (student) => {
    if (student.first_name) return `${student.first_name} ${student.last_name || ""}`.trim();
    return student.email || "Estudiante sin nombre";
};

const formatOptionLabel = (option) => {
    const linkedLabel = option.linked_user ? ` con ${option.linked_user.email}` : "";
    const modeLabel = option.linked_user ? "Dupla" : "Individual";
    return `${option.credit_type} ${option.format_credit} · ${modeLabel}${linkedLabel}`;
};

// Al elegir la opción de crédito: marca al titular y agrega o quita el chip de su pareja de dupla.
const logSelection = (chip) => {
    const selectedOption = chip.valid_options?.find(
        (option) => option.transaction_id === chip.selected_transaction_id,
    );
    const linkedUser = selectedOption?.linked_user ?? null;

    chip.is_dupla = Boolean(linkedUser);
    chip.dupla_user = linkedUser
        ? {
              user_id: linkedUser.id,
              first_name: linkedUser.first_name ?? null,
              last_name: linkedUser.last_name ?? null,
              email: linkedUser.email,
          }
        : null;

    // Se quita la pareja anterior de este titular y, si el crédito es Dupla, se agrega la nueva.
    const next = chips.value.filter((current) => current.dupla_parent_user_id !== chip.user_id);
    if (linkedUser && !next.some((current) => current.user_id === linkedUser.id)) {
        next.push({
            user_id: linkedUser.id,
            first_name: linkedUser.first_name ?? "",
            last_name: linkedUser.last_name ?? "",
            email: linkedUser.email,
            is_valid: true,
            error_message: "",
            valid_options: [],
            selected_transaction_id: chip.selected_transaction_id,
            is_dupla: true,
            dupla_parent_user_id: chip.user_id,
            dupla_user: null,
        });
    }
    chips.value = next;
};

const fetchResults = async () => {
    if (searchTerm.value) {
        isSearchPending.value = false; // Reset here
        isLoading.value = true;
        hasFetched.value = false;
        results.value = [];

        try {
            const response = await $fetch(
                `${runtimeConfig.public.apiBase}/professional/student/search`,
                {
                    method: "POST",
                    credentials: "include",
                    body: {
                        searchTerm: searchTerm.value,
                    },
                },
            );

            if (response.success) {
                results.value = response.students;
            }
        } catch (error) {
            console.log("Fetch error: ", error);
            toast.error("Ocurrió un error al buscar el estudiante");
        } finally {
            isLoading.value = false;
            hasFetched.value = true;
        }
    }
};

const delayedFetchResults = () => {
    clearTimeout(timeoutId);
    isSearchPending.value = true; // Set this when a new search is initiated
    timeoutId = setTimeout(() => {
        if (searchTerm.value.trim() !== "") {
            fetchResults();
        } else {
            results.value = [];
            hasFetched.value = false;
            isSearchPending.value = false; // Also reset here if search term is empty
        }
    }, 500);
};

const filteredResults = computed(() => {
    const chipIds = chips.value.map((chip) => chip.user_id);

    if (!searchTerm.value && chips.value.length === 0) return results.value.slice(0, 5);

    if (!searchTerm.value && chips.value.length > 0)
        return results.value.filter((student) => !chipIds.includes(student.user_id));

    return results.value
        .filter(
            (student) =>
                ((student.first_name &&
                    student.first_name.toLowerCase().includes(searchTerm.value.toLowerCase())) ||
                    student.email.toLowerCase().includes(searchTerm.value.toLowerCase())) &&
                !chipIds.includes(student.user_id),
        )
        .slice(0, 5);
});

const handleKeydown = (event) => {
    switch (event.key) {
        case "ArrowUp":
            if (selectedResultIndex.value > 0) {
                selectedResultIndex.value--;
            }
            break;
        case "ArrowDown":
            if (selectedResultIndex.value < filteredResults.value.length - 1) {
                selectedResultIndex.value++;
            }
            break;
        case "Enter":
            if (selectedResultIndex.value >= 0) {
                addChip(filteredResults.value[selectedResultIndex.value]);
            }
            break;
    }
};

const addChip = (student) => {
    if (chips.value.length >= maxChips.value) {
        toast.error("Las sesiones personalizadas solo pueden tener un estudiante o una dupla completa");
        searchTerm.value = "";
        results.value = [];
        return;
    }
    chips.value.unshift({
        ...student,
        is_valid: null,
        error_message: "",
        valid_options: [],
        selected_transaction_id: null,
        is_dupla: false,
        dupla_parent_user_id: null,
        dupla_user: null,
    });
    searchTerm.value = "";
    results.value = [];
};

// Quitar a un estudiante de una dupla quita también al otro (titular o pareja), igual que en el admin.
const removeChip = (index) => {
    const target = chips.value[index];
    if (!target) return;

    const partnerId = target.dupla_user?.user_id ?? null;
    const parentId = target.dupla_parent_user_id ?? null;

    chips.value = chips.value.filter((chip) => {
        if (chip.user_id === target.user_id) return false;
        if (chip.dupla_parent_user_id === target.user_id) return false;
        if (partnerId && chip.user_id === partnerId) return false;
        if (parentId && chip.user_id === parentId) return false;
        return true;
    });
};

watch([searchTerm, filteredResults], () => {
    selectedResultIndex.value = -1;
});

watch(
    () => props.selectedFormat,
    (newFormat) => {
        if (newFormat === "Personalizado" && chips.value.length > 1) {
            alert("Algunos de los estudiantes añadidos serán eliminados");
            chips.value = chips.value.slice(0, 1);
        }
    },
);

</script>
