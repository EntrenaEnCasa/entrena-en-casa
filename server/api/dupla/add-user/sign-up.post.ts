// Solo el administrador agrega duplas desde el panel; las compras de alumnos se resuelven en payment/confirm.
export default defineEventHandler(async (event) => {
    await requireAdmin(event);
    const body = await readBody<{ email?: string; region?: number }>(event);
    const email = body.email?.trim().toLowerCase();

    if (!email) return { success: false, message: "Email no proporcionado" };

    try {
        const { user_id, created } = await ensureDuplaStudent(email, body.region);
        return { success: true, message: "Usuario de dupla listo", created, user_id, email };
    } catch (error: any) {
        return { success: false, message: error.message || "No se pudo crear el usuario de dupla" };
    }
});
