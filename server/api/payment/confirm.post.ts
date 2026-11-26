export default defineEventHandler(async (event) => {
    interface FlowStatusResponse {
        flowOrder: number;
        commerceOrder: string;
        requestDate: string; // <yyyy-mm-dd hh:mm:ss>
        status: 1 | 2 | 3 | 4; // 1: pendiente de pago, 2: pagada, 3: rechazada, 4: anulada
        subject: string;
        currency: string;
        amount: number;
        payer: string;
        optional: { [key: string]: any } | null;
        pending_info: {
            media: string | null;
            date: string | null;
        } | null;
        paymentData: {
            date: string | null;
            media: string | null;
            conversionDate: string | null;
            conversionRate: number | null;
            amount: number | null;
            currency: string | null;
            fee: number | null;
            balance: number | null;
            transferDate: string | null;
        } | null;
        merchantId: string | null;
    }

    interface addCreditsResponse {
        success: boolean;
        message: string;
    }

    const { token } = await readBody(event);

    if (!token) {
        console.log("no token found");
        setResponseStatus(event, 400);
        return {
            success: false,
            message: "Token no encontrado",
        };
    }

    const config = useRuntimeConfig(event);

    const queryParams = createQueryParams(
        {
            apiKey: config.flowApiKey,
            token,
        },
        config.flowSecretKey,
    );

    try {
        const response = await $fetch<FlowStatusResponse>(
            `${config.flowHosting}/api/payment/getStatus`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
                query: queryParams,
            },
        );


        if (!response.optional) {
            throw new Error("No se puede realizar la compra de créditos. Intente nuevamente.");
        }

        const { user_ids, plan_id, dupla_email, region } = response.optional;

        if (!user_ids || !plan_id) {
            throw new Error(
                "No se puede realizar la compra de créditos, faltan parametros. Intente nuevamente.",
            );
        }

        if (response.status == 2) {
            try {
                const userIds = String(user_ids).split(",").map(Number);

                // Plan Dupla: la cuenta de la pareja se crea solo cuando el pago está aprobado.
                const dupla = dupla_email ? await ensureDuplaStudent(dupla_email, region) : null;
                if (dupla) userIds.push(dupla.user_id);

                const added = await backendService<addCreditsResponse & { duplicate?: boolean }>("/student/credits", {
                    method: "POST",
                    body: { user_id: userIds, plan_id, flow_order: response.flowOrder },
                });

                // Si Flow repite la confirmación, no se reenvía el correo.
                if (added.success && dupla && !added.duplicate) {
                    await notifyDupla(plan_id, response.payer, dupla_email, dupla.created);
                }

                return { success: added.success, message: added.message };
            } catch (error) {
                setResponseStatus(event, 400);
                console.log(error);
                return {
                    success: false,
                    message: "Ocurrió un error al intentar cargar los créditos.",
                };
            }
        } else {
            return {
                success: false,
                message: "El pago no ha sido confirmado. No se han cargado créditos.",
            };
        }
    } catch (error: any) {
        if (error.hasOwnProperty("data")) {
            console.log(error.data);
        } else {
            console.log(error);
        }

        setResponseStatus(event, 400);
        return {
            success: false,
            message: "Error al confirmar el pago. Intente nuevamente.",
        };
    }
});

// Avisa a la dupla (y al comprador) con los datos del plan comprado.
async function notifyDupla(planId: number, buyerEmail: string, duplaEmail: string, created: boolean) {
    const { plan } = await $fetch<{ plan: { credit_type: string; credit_quantity: number; expiration_time: string } }>(
        `${useRuntimeConfig().public.apiBase}/user/plans/${planId}`,
    );
    const expiration = new Date();
    expiration.setDate(expiration.getDate() + parseInt(plan.expiration_time));

    await sendDuplaEmail({
        sender_name: buyerEmail,
        sender_email: buyerEmail,
        recipient_email: duplaEmail,
        credit_quantity: plan.credit_quantity,
        format: `${plan.credit_type.startsWith("P") ? "Personalizado" : "Grupal"} Dupla`,
        modality: plan.credit_type.endsWith("P") ? "Presencial" : "Online",
        expiration_date: expiration.toLocaleDateString("es-CL"),
        has_account: !created,
    });
}
