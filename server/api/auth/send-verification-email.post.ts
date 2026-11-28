export default defineEventHandler(async (event) => {
    const config = useRuntimeConfig(event);
    const { user_id, email } = await readBody(event);

    if (!user_id || !email) return { success: false, message: "Faltan datos para enviar la verificación" };

    const domain = config.public.nodeEnv === "production" ? "https://www.entrenaencasa.cl" : "http://localhost:3000";
    const link = `${domain}/email/verify/${createToken({ user_id }, "1h")}`;

    return (await sendMail(email, "Verificación de email", emailVerificationTemplate(link)))
        ? { success: true, message: "Correo de verificación enviado exitosamente" }
        : { success: false, message: "No se pudo enviar el correo de verificación" };
});
