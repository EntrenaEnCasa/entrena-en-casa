// Elimina la cuenta provisoria creada para un regalo cuyo pago falló.
// Requiere el token entregado al crearla; el backend además solo borra alumnos sin verificar, sin compras ni sesiones.
export default defineEventHandler(async (event) => {
    const { abort_token } = await readBody(event);

    let userId: number;
    try {
        const payload = verifyToken(abort_token);
        if (payload.purpose !== "abort-gift") throw new Error("Token inválido");
        userId = payload.user_id;
    } catch {
        return { success: false, message: "No autorizado para eliminar esta cuenta" };
    }

    try {
        const response = await backendService("/user/delete-gift-user", { method: "POST", body: { user_id: userId } });
        return response.success
            ? { success: true, message: "Cuenta provisoria eliminada" }
            : { success: false, message: "No se pudo eliminar la cuenta provisoria" };
    } catch {
        return { success: false, message: "Error interno del servidor" };
    }
});
