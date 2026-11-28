// Registro de profesional: la cuenta queda deshabilitada (sin sesión) y se avisa al administrador para que la apruebe.
export default defineEventHandler(async (event) => {
    const { email, password, first_name, last_name, title } = await readBody(event);

    if (!email || !password || !first_name || !last_name || !title) {
        return { success: false, message: "Faltan datos para registrarse" };
    }

    try {
        const response = await $fetch<{ success: boolean; message: string }>(
            `${useRuntimeConfig(event).public.apiBase}/professional/sign-up`,
            { method: "POST", body: { first_name, last_name, email, password, title } },
        );

        if (response.success) {
            await sendMail(
                ADMIN_EMAIL,
                "Nuevo profesional pendiente de aprobación",
                notificationNewProfessionalTemplate(first_name, last_name, email, title),
            );
        }
        return { success: response.success, message: response.message };
    } catch (error) {
        console.error("Error al intentar registrarse: ", error);
        return { success: false, message: "Error al intentar registrarse" };
    }
});
