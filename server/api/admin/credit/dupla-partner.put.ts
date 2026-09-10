export default defineEventHandler(async (event) => {
    interface Body {
        transaction_id: number;
        old_partner_id?: number | null;
        new_partner_user_id?: number | null;
        new_partner_email?: string | null;
        old_partner_email?: string | null;
    }

    interface ReassignResponse {
        success: boolean;
        message: string;
    }

    const config = useRuntimeConfig(event);
    const requestCookie = getRequestHeader(event, "cookie");
    const body = await readBody<Body>(event);

    if (!body.transaction_id || !body.new_partner_user_id) {
        setResponseStatus(event, 400);
        return {
            success: false,
            message: "Faltan datos obligatorios para actualizar la dupla.",
        };
    }

    try {
        const partnerUserId = body.new_partner_user_id;
        const partnerEmail = body.new_partner_email?.trim().toLowerCase() ?? "";

        const reassignResponse = await $fetch<ReassignResponse>(
            `${config.public.apiBase}/admin/credit/dupla-partner`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    ...(requestCookie ? { cookie: requestCookie } : {}),
                },
                body: {
                    transaction_id: body.transaction_id,
                    old_partner_id: body.old_partner_id ?? null,
                    new_partner_user_id: partnerUserId,
                    new_partner_email: partnerEmail,
                },
            },
        );

        if (!reassignResponse.success) {
            setResponseStatus(event, 500);
            return {
                success: false,
                message: reassignResponse.message || "No se pudo actualizar la dupla",
            };
        }

        return {
            success: true,
            message: "Se actualizó la dupla correctamente",
        };
    } catch (error) {
        console.error("Error al actualizar dupla:", error);
        setResponseStatus(event, 500);
        return {
            success: false,
            message: "Hubo un error al actualizar la dupla",
        };
    }
});