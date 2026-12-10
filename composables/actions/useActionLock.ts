import { ref } from "vue";

// Evita que una acción se ejecute más de una vez mientras espera respuesta (doble clic, Enter repetido).
// Uso en el template:
//   <CommonButton @click="runAction('save', save)" :loading="pendingAction === 'save'" :disabled="!!pendingAction" />
// `key` identifica qué botón muestra el ícono de carga cuando hay varios en la misma vista.
export const useActionLock = () => {
    const pendingAction = ref<string | null>(null);

    const runAction = async (key: string, action: () => unknown) => {
        if (pendingAction.value) return;
        pendingAction.value = key;
        try {
            await action();
        } finally {
            pendingAction.value = null;
        }
    };

    return { pendingAction, runAction };
};
