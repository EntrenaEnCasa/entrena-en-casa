import { computed, ref, type ComputedRef, type Ref } from "vue";

// Reglas del interruptor "Admite más estudiantes" (columna session.available):
// - Sin estudiantes válidos: siempre abierta (bloqueado).
// - Personalizada con un estudiante o una dupla: siempre cerrada (bloqueado).
// - Grupal con al menos un estudiante válido: se elige; por defecto abierta.
export const useAvailableToggle = (
    format: Ref<string> | ComputedRef<string>,
    validStudentCount: Ref<number> | ComputedRef<number>,
    initialOpen = true,
) => {
    const chosen = ref(initialOpen);

    const locked = computed(() => validStudentCount.value === 0 || format.value === "Personalizado");

    const available = computed<boolean>({
        get: () => {
            if (validStudentCount.value === 0) return true;
            if (format.value === "Personalizado") return false;
            return chosen.value;
        },
        set: (value) => {
            if (!locked.value) chosen.value = value;
        },
    });

    const hint = computed(() => {
        if (validStudentCount.value === 0) return "Sin estudiantes inscritos, la sesión queda disponible para que otros se agreguen.";
        if (format.value === "Personalizado") return "Una sesión personalizada se completa con un estudiante o una dupla.";
        return available.value
            ? "Otros estudiantes podrán unirse desde la búsqueda de horas."
            : "La sesión no aparecerá en la búsqueda de horas de los estudiantes.";
    });

    const reset = (value = true) => {
        chosen.value = value;
    };

    return { available, locked, hint, reset };
};
