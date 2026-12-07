<template>
    <!-- Decide si la sesión admite más estudiantes. Mismo diseño que el selector Presencial/Online, en tamaño pequeño. -->
    <div class="space-y-1">
        <div class="flex items-center gap-2 text-sm" :class="{ 'opacity-60': disabled }">
            <span :class="{ 'text-gray-400': modelValue }">No admite más estudiantes</span>
            <button
                type="button"
                class="relative h-6 w-11 shrink-0 rounded-full p-1 transition-colors"
                :class="[modelValue ? 'bg-secondary' : 'bg-primary', disabled ? 'cursor-not-allowed' : 'cursor-pointer']"
                :disabled="disabled"
                :aria-pressed="modelValue"
                aria-label="Admitir más estudiantes"
                @click="emit('update:modelValue', !modelValue)"
            >
                <div
                    class="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform"
                    :class="{ 'translate-x-5': modelValue }"
                ></div>
            </button>
            <span :class="{ 'text-gray-400': !modelValue }">Admite más estudiantes</span>
        </div>
        <p v-if="hint" class="text-xs text-gray-500">{{ hint }}</p>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    modelValue: boolean;
    disabled?: boolean;
    hint?: string;
}>();

const emit = defineEmits<{ "update:modelValue": [value: boolean] }>();
</script>
