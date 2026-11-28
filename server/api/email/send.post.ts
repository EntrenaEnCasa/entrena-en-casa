// Correos libres del panel de administración (avisos de dupla). El remitente siempre es MAIL_FROM.
export default defineEventHandler(async (event) => {
    await requireAdmin(event);
    const { data } = await readBody<{ data: { to: string | string[]; subject: string; html: string } }>(event);

    if (!data?.to || !data.subject || !data.html) {
        return { success: false, message: "Faltan datos para enviar el correo" };
    }

    return (await sendMail(data.to, data.subject, data.html))
        ? { success: true, message: "Correo enviado correctamente" }
        : { success: false, message: "Hubo un error al enviar la solicitud" };
});
