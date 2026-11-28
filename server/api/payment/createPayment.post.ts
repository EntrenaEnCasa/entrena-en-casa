import { createFormData } from "~/server/utils/paymentUtils";

export default defineEventHandler(async (event) => {
    interface Body {
        email: string;
        user_ids: number[];
        plan_id: number;
        region?: number;
        dupla_email?: string;
    }

    interface FlowResponse {
        url: string;
        token: string;
        flowOrder: number;
    }

    interface PlanInfoResponse extends APIResponse {
        Plan: {
            credit_type: "PP" | "PO" | "GO" | "GP";
            format_credit: "Individual" | "Dupla" | "Grupal";
            credit_quantity: number;
            expiration_time: number;
            price: number;
            expiration_date: string;
        };
    }

    const { email, user_ids, plan_id, region, dupla_email } = await readBody<Body>(event);
    const duplaEmail = dupla_email?.trim().toLowerCase() ?? "";
    let amount = null;

    const config = useRuntimeConfig();
    const userIdsString = user_ids.join(",");
    const { auth_token } = parseCookies(event);

    try {
        const response = await $fetch<PlanInfoResponse>(
            `${config.public.apiBase}/student/plan/${plan_id}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Cookie: `auth_token=${auth_token}`,
                },
            },
        );

        amount = response.Plan.price;

        // La cuenta de la dupla se crea al confirmarse el pago; aquí solo se valida el correo.
        if (response.Plan.format_credit === "Dupla") {
            const message = await validateDuplaEmail(duplaEmail, email);
            if (message) return { success: false, message };
        }
    } catch (error) {
        console.log(error);
        setResponseStatus(event, 400);
        return {
            success: false,
            message: "Hubo un error al la información del plan. Intente nuevamente.",
        };
    }

    const formData = createFormData(
        {
            amount,
            email,
            apiKey: config.flowApiKey,
            currency: "CLP",
            subject: "Compra de plan - Entrena en Casa",
            commerceOrder: `EEC-${user_ids[0]}-${Date.now()}`, // único por compra
            urlConfirmation: `${config.public.nuxtApiBase}/api/payment/confirm`,
            urlReturn: `${config.public.nuxtApiBase}/user/dashboard/paymentStatus`,
            optional: JSON.stringify({
                user_ids: userIdsString,
                plan_id: plan_id,
                ...(duplaEmail ? { dupla_email: duplaEmail, region: region ?? 13 } : {}),
            }),
        },
        config.flowSecretKey,
    );


    try {
        const response = await $fetch<FlowResponse>(`${config.flowHosting}/api/payment/create`, {
            method: "POST",
            body: formData,
            redirect: "follow",
        });

        const redirectUrl = `${response.url}?token=${response.token}`;

        const returnData = {
            success: true,
            message: "Pago creado exitosamente. Redirigiendo a Flow.",
            url: redirectUrl,
            flowOrder: response.flowOrder,
        };

        return returnData;
    } catch (error: any) {
        if (error.hasOwnProperty("data")) {
            console.log(error.data);
        } else {
            console.log(error);
        }

        return {
            success: false,
            message: "Error al crear el pago. Intente nuevamente.",
        };
    }
});
