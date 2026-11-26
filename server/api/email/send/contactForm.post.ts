export default defineEventHandler(async (event) => {
    const { subject, message, email } = await readBody(event);

    if (!subject || !message || !email) {
        return { success: false, message: "Faltan datos para enviar el mensaje" };
    }

    return (await sendMail(ADMIN_EMAIL, "Contacto desde entrenaencasa.cl", contactFormTemplate(email, subject, message)))
        ? { success: true, message: "Correo enviado exitosamente" }
        : { success: false, message: "Hubo un error al enviar el correo electrónico" };
});
