export default defineEventHandler(async (event) => {
    interface DeleteStudentResponse {
        success: boolean;
        message: string;
    }

    try {
        const { user_id } = await readBody(event);

        const response = await $fetch<DeleteStudentResponse>(
            `${useRuntimeConfig(event).public.apiBase}/user/delete-gift-user`,
            {
                method: "POST",
                body: {
                    user_id,
                },
            },
        );

        if (response.success) {
            return {
                success: true,
                message: "Usuario beneficiario eliminado correctamente",
            };
        }

        setResponseStatus(event, 400);
        return {
            success: false,
            message: "No se pudo eliminar el usuario beneficiario",
        };
    } catch (error) {
        setResponseStatus(event, 500);
        return {
            success: false,
            message: "Error interno del servidor",
        };
    }
});