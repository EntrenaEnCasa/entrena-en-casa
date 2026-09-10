export default defineEventHandler(async (event) => {
    interface EmailSendResponse {
        success: boolean;
        message?: string;
    }

    const config = useRuntimeConfig(event);
    const {
        sender_name,
        sender_email,
        recipient_email,
        credit_quantity,
        format,
        modality,
        expiration_date,
        has_account,
    } = await readBody(event);

    if (!recipient_email || !sender_email || !sender_name) {
        setResponseStatus(event, 400);
        return {
            success: false,
            message: "Faltan datos para enviar el correo",
        };
    }

    const fromMail = "Entrena en casa <noreply@entrenaencasa.cl>";
    const toMails = [recipient_email, sender_email];
    const subject = has_account
        ? "Créditos dupla cargados en Entrena en Casa"
        : "Tu cuenta de dupla fue creada en Entrena en Casa";

    const html = has_account
        ? `
        <html>
          <body style="margin:0;padding:0;background:#f6f6f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
            <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;padding:24px;text-align:center;">
              <img src="https://res.cloudinary.com/deg11anix/image/upload/v1710952923/logo-horizontal_rrgbm0.png" width="180" style="margin-bottom:24px;" />
              <h1 style="font-size:28px;color:#333;margin:0 0 16px;">Créditos dupla cargados</h1>
              <p style="font-size:16px;color:#333;margin:0 0 12px;">Se cargaron <strong>${credit_quantity}</strong> sesiones <strong>${format}</strong> <strong>${modality}</strong> para <strong>${recipient_email}</strong>.</p>
              <p style="font-size:16px;color:#333;margin:0 0 12px;">Estas sesiones estarán disponibles hasta el <strong>${expiration_date}</strong>.</p>
              <p style="font-size:14px;color:#666;margin:20px 0 0;">Este aviso fue enviado por <strong>${sender_name}</strong> - ${sender_email}.</p>
            </div>
          </body>
        </html>
      `
        : `
        <html>
          <body style="margin:0;padding:0;background:#f6f6f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
            <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;padding:24px;text-align:center;">
              <img src="https://res.cloudinary.com/deg11anix/image/upload/v1710952923/logo-horizontal_rrgbm0.png" width="180" style="margin-bottom:24px;" />
              <h1 style="font-size:28px;color:#333;margin:0 0 16px;">Tu cuenta de dupla fue creada</h1>
              <p style="font-size:16px;color:#333;margin:0 0 12px;">Se creó una cuenta para <strong>${recipient_email}</strong> para recibir una compra dupla.</p>
              <p style="font-size:16px;color:#333;margin:0 0 12px;">Credenciales de acceso:</p>
              <div style="background:#f0f0f0;border-radius:6px;padding:16px;margin:16px 0;display:inline-block;text-align:left;">
                <p style="margin:0 0 8px;font-size:15px;"><strong>Email:</strong> ${recipient_email}</p>
                <p style="margin:0;font-size:15px;"><strong>Contraseña:</strong> EntrenaDupla</p>
              </div>
              <p style="font-size:16px;color:#333;margin:0 0 12px;">Se cargaron <strong>${credit_quantity}</strong> sesiones <strong>${format}</strong> <strong>${modality}</strong> para usar hasta el <strong>${expiration_date}</strong>.</p>
              <p style="font-size:14px;color:#666;margin:20px 0 0;">Este aviso fue enviado por <strong>${sender_name}</strong> - ${sender_email}.</p>
            </div>
          </body>
        </html>
      `;

    try {
        const response = await $fetch<EmailSendResponse>(`${config.public.nuxtApiBase}/api/email/send`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: {
                data: {
                    from: fromMail,
                    to: toMails,
                    subject,
                    html,
                },
            },
        });

        if (!response.success) {
            setResponseStatus(event, 500);
            return {
                success: false,
                message: response.message || "No se pudo enviar el correo",
            };
        }

        return {
            success: true,
            message: "Correo de dupla enviado correctamente",
        };
    } catch (error) {
        console.error("Error al enviar correo de dupla:", error);
        setResponseStatus(event, 500);
        return {
            success: false,
            message: "Hubo un error al enviar el correo de dupla",
        };
    }
});