export default defineEventHandler(async (event) => {
    interface CheckEmailResponse {
        success: boolean;
        message: string;
        user_id?: number;
    }

    interface SignUpResponse {
        success: boolean;
        message: string;
        user?: {
            user_id: number;
            email: string;
            user_type: 0 | 1 | 2;
        };
        token?: string;
    }

    const config = useRuntimeConfig(event);
    const body = await readBody<{ email?: string; region?: number }>(event);
    const email = body.email?.trim().toLowerCase();
    const region = body.region ?? 13;

    if (!email) {
        setResponseStatus(event, 400);
        return {
            success: false,
            message: "Email no proporcionado",
        };
    }

    try {
        const emailCheck = await $fetch<CheckEmailResponse>(`${config.public.apiBase}/user/check-email`, {
            method: "POST",
            body: {
                email,
            },
        });

        if (emailCheck.success && emailCheck.user_id) {
            return {
                success: true,
                message: "El usuario ya existe",
                created: false,
                user_id: emailCheck.user_id,
                email,
            };
        }

        const response = await $fetch<SignUpResponse>(`${config.public.apiBase}/student/sign-up`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: {
                email,
                password: "EntrenaDupla",
                region,
            },
        });

        if (!response.success || !response.user) {
            setResponseStatus(event, 400);
            return {
                success: false,
                message: response.message || "No se pudo crear el usuario de dupla",
            };
        }

        return {
            success: true,
            message: "Usuario de dupla creado correctamente",
            created: true,
            user_id: response.user.user_id,
            email: response.user.email,
        };
    } catch (error) {
        console.error("Error al crear usuario de dupla:", error);
        setResponseStatus(event, 500);
        return {
            success: false,
            message: "Hubo un error al intentar crear el usuario de dupla",
        };
    }
});