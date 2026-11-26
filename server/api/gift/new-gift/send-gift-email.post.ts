export default defineEventHandler(async (event) => {
    const { credit_quantity, format, modality, expiration_date, sender_email, sender_name, recipient_email, has_account } =
        await readBody(event);

    const html = has_account
        ? giftEmailTemplate(recipient_email, sender_name, sender_email, credit_quantity, format, modality, expiration_date, "https://www.entrenaencasa.cl/user/dashboard/credits")
        : giftEmailTemplateNew(sender_name, sender_email, recipient_email, credit_quantity, format, modality, expiration_date);

    return (await sendMail([sender_email, recipient_email], "Entrenamiento de regalo de Entrena en Casa", html))
        ? { success: true, message: "Correo de regalo enviado exitosamente" }
        : { success: false, message: "No se pudo enviar el correo de regalo" };
});
