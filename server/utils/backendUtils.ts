import type { H3Event } from "h3";

const apiUrl = (path: string) => `${useRuntimeConfig().public.apiBase}${path}`;

// Llamada servidor a servidor al backend, autenticada con la API key.
export const backendService = <T = any>(path: string, options: Record<string, any> = {}) =>
    $fetch<T>(apiUrl(path), {
        ...options,
        headers: { ...options.headers, "x-api-key": encryptApiKey(useRuntimeConfig().backendApiKey) },
    });

// Exige que la petición venga de un administrador con sesión iniciada (cookie auth_token).
export async function requireAdmin(event: H3Event) {
    const authToken = getCookie(event, "auth_token");
    const response = authToken
        ? await $fetch<{ user?: { user_id: number; user_type: number } }>(apiUrl("/user/me"), {
              headers: { cookie: `auth_token=${authToken}` },
          }).catch(() => null)
        : null;

    if (response?.user?.user_type !== 0) {
        throw createError({ statusCode: 403, statusMessage: "No autorizado" });
    }
    return response.user;
}

const checkEmail = (email: string) =>
    $fetch<{ success: boolean; user_id?: number; user_type?: number }>(apiUrl("/user/check-email"), {
        method: "POST",
        body: { email },
    });

// Mensaje de error si el correo de la dupla no sirve; null si es válido.
export async function validateDuplaEmail(duplaEmail: string, buyerEmail: string) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(duplaEmail)) return "Debes ingresar un correo válido para tu dupla";
    if (duplaEmail === buyerEmail?.trim().toLowerCase()) return "Tu dupla debe ser otra persona";
    const existing = await checkEmail(duplaEmail);
    return existing.success && existing.user_type !== 2 ? "El correo de la dupla pertenece a una cuenta que no es de alumno" : null;
}

// Devuelve el alumno con ese correo o lo crea. Falla si el correo pertenece a otro tipo de cuenta.
export async function ensureDuplaStudent(email: string, region = 13) {
    const existing = await checkEmail(email);

    if (existing.success) {
        if (existing.user_type !== 2) throw new Error("El correo de la dupla pertenece a una cuenta que no es de alumno");
        return { user_id: existing.user_id as number, created: false };
    }

    const response = await $fetch<{ success: boolean; message: string; user?: { user_id: number } }>(
        apiUrl("/student/sign-up"),
        { method: "POST", body: { email, password: "EntrenaDupla", region } },
    );
    if (!response.success || !response.user) throw new Error(response.message || "No se pudo crear el usuario de dupla");
    return { user_id: response.user.user_id, created: true };
}
