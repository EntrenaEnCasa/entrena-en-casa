// Aviso de dupla enviado desde el panel de administración.
export default defineEventHandler(async (event) => {
    await requireAdmin(event);
    const data = await readBody<DuplaEmailData>(event);

    if (!data.recipient_email || !data.sender_email || !data.sender_name) {
        return { success: false, message: "Faltan datos para enviar el correo" };
    }

    return (await sendDuplaEmail(data))
        ? { success: true, message: "Correo de dupla enviado correctamente" }
        : { success: false, message: "No se pudo enviar el correo de dupla" };
});
