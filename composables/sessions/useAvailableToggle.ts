import { computed, ref, type ComputedRef, type Ref } from "vue";

// Reglas del interruptor "Admite más estudiantes" (columna session.available):
// - Sin estudiantes: siempre abierta (bloqueado).
// - Personalizada con alguien en la lista, aunque falte validarlo: siempre cerrada (bloqueado).
// - Grupal: abierta; se puede elegir cuando hay al menos un estudiante validado.
export const useAvailableToggle = (
    format: Ref<string> | ComputedRef<string>,
    validStudentCount: Ref<number> | ComputedRef<number>,
    // Estudiantes en la lista, validados o no.
    listedStudentCount: Ref<number> | ComputedRef<number> = validStudentCount,
) => {
    const chosen = ref(true);

    const locked = computed(() => validStudentCount.value === 0 || format.value === "Personalizado");

    const available = computed<boolean>({
        get: () => {
            if (listedStudentCount.value === 0) return true;
            if (format.value === "Personalizado") return false;
            return validStudentCount.value === 0 ? true : chosen.value;
        },
        set: (value) => {
            if (!locked.value) chosen.value = value;
        },
    });

    const hint = computed(() => {
        if (listedStudentCount.value === 0) return "Sin estudiantes inscritos, la sesión queda disponible para que otros se agreguen.";
        if (format.value === "Personalizado") return "Una sesión personalizada se completa con un estudiante o una dupla.";
        if (validStudentCount.value === 0) return "Valida a los estudiantes para elegir si se pueden unir más.";
        return available.value
            ? "Otros estudiantes podrán unirse desde la búsqueda de horas."
            : "La sesión no aparecerá en la búsqueda de horas de los estudiantes.";
    });

    const reset = (value = true) => {
        chosen.value = value;
    };

    return { available, locked, hint, reset };
};
