export default defineEventHandler(async (event) => {
    const config = useRuntimeConfig(event);
    const { email } = await readBody(event);

    if (!email) return { success: false, message: "El correo es requerido" };

    const domain = config.public.nodeEnv === "production" ? "https://www.entrenaencasa.cl" : "http://localhost:3000";
    const link = `${domain}/password/new/${createToken({ email }, "1h")}`;

    return (await sendMail(email, "Restablecimiento de contraseña", passwordResetTemplate(link)))
        ? { success: true, message: "Correo de restablecimiento de contraseña enviado" }
        : { success: false, message: "No se pudo enviar el correo de restablecimiento" };
});
