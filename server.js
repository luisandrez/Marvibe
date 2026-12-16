const express = require("express");
const cors = require("cors");
const axios = require("axios");
const path = require("path");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const { createClient } = require("@supabase/supabase-js");
require("dotenv").config();

// ✅ CONFIGURAR SUPABASE - CAMBIO CRÍTICO
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY  // ✅ CORRECTO (era SERVICE_ROLE_KEY)
);



console.log("\n🔧 INICIANDO CONFIGURACIÓN:");
console.log("✅ SUPABASE_URL:", process.env.SUPABASE_URL ? "CARGADA ✓" : "❌ NO CARGADA");
console.log("✅ SUPABASE_SERVICE_ROLE_KEY:", process.env.SUPABASE_SERVICE_ROLE_KEY ? "CARGADA ✓" : "❌ NO CARGADA");
console.log("✅ BREVO_API_KEY:", process.env.BREVO_API_KEY ? "CARGADA ✓" : "❌ NO CARGADA");
console.log("✅ EMAIL_USER:", process.env.EMAIL_USER ? "CARGADO ✓" : "❌ NO CARGADO");
console.log("✅ WOMPI_PRIVATE_KEY:", process.env.WOMPI_PRIVATE_KEY ? "CARGADA ✓" : "❌ NO CARGADA");

const app = express();

// ✅ FUNCIÓN: CREAR VOUCHER PDF - COMPLETA
function crearVoucher(reserva) {
    return new Promise((resolve, reject) => {
        const archivo = `voucher_${reserva.id}.pdf`;
        const doc = new PDFDocument({
            size: "A4",
            margin: 0
        });
        const stream = fs.createWriteStream(archivo);

        doc.pipe(stream);

        // Encabezado principal
        doc.rect(0, 0, 595, 90).fill("#0B6E99");
        doc.rect(0, 45, 595, 45).fill("#00A8D8");

        // Logo
        if (fs.existsSync("images/logo.png")) {
            doc.image("images/logo.png", 30, 12, { width: 95 });
        }

        doc.fillColor("white")
            .fontSize(28)
            .font("Helvetica-Bold")
            .text("MAR VIBE", 145, 18);

        doc.fillColor("white")
            .fontSize(10)
            .font("Helvetica")
            .text("Premium Water Sports", 170, 58);

        doc.fillColor("#EAF7FB")
            .fontSize(9)
            .text("Adventure ~ Luxury ~ Caribbean Experience", 145, 68);

        // Imagen principal
        if (fs.existsSync("images/jetski2.jpg")) {
            doc.image("images/jetski2.jpg", 30, 90, {
                width: 535,
                height: 190
            });
        }

        // Sello de pagado
        if (fs.existsSync("images/sello-pagado.png")) {
            doc.image("images/sello-pagado.png", 395, 125, { width: 120 });
        }

        // Línea decorativa
        doc.rect(30, 300, 535, 8).fill("#00A8D8");
        doc.moveTo(30, 305).lineTo(565, 305).stroke("#0B6E99");

        // TÍTULO PRINCIPAL
        doc.fillColor("#0B6E99")
            .fontSize(20)
            .font("Helvetica-Bold")
            .text("VOUCHER DE RESERVA", 50, 330);

        doc.moveTo(40, 360).lineTo(300, 360).lineWidth(1).stroke("#00A8D8");

        // DATOS DEL CLIENTE
        doc.fillColor("#0B6E99")
            .fontSize(15)
            .font("Helvetica-Bold")
            .text("DATOS DEL CLIENTE", 50, 390);

        doc.fillColor("black")
            .fontSize(12)
            .font("Helvetica");
        doc.text(`Nombre: ${reserva.nombre}`, 50, 420);
        doc.text(`Correo: ${reserva.email}`, 50, 445);
        doc.text(`Teléfono: ${reserva.telefono}`, 50, 470);

        // DETALLES DE LA RESERVA
        doc.fillColor("#0B6E99")
            .fontSize(15)
            .font("Helvetica-Bold")
            .text("DETALLES DE LA RESERVA", 320, 390);

        doc.fillColor("black")
            .fontSize(12)
            .font("Helvetica");
        doc.text(`Servicio: ${reserva.servicio}`, 320, 420);
        doc.text(`Fecha: ${new Date(reserva.fecha).toLocaleDateString("es-CO")}`, 320, 445);
        doc.text(`Hora: ${reserva.hora}`, 320, 470);

        doc.fillColor("#0AA84F")
            .font("Helvetica-Bold")
            .text("Estado: ✅ PAGADO", 320, 495);

        doc.fillColor("black")
            .fontSize(11)
            .font("Helvetica")
            .text(`Referencia: ${reserva.referencia_pago || "N/A"}`, 320, 520);

        // NÚMERO DE VOUCHER
        doc.fillColor("#0B6E99")
            .fontSize(13)
            .font("Helvetica-Bold")
            .text(`Voucher N.°: MV-${reserva.id.substring(0, 8).toUpperCase()}`, 50, 540);

        doc.fillColor("gray")
            .fontSize(10)
            .font("Helvetica")
            .text(`Emitido: ${new Date().toLocaleDateString("es-CO")}`, 50, 560);

        // INFORMACIÓN IMPORTANTE
        doc.roundedRect(40, 580, 515, 110, 8)
            .fillAndStroke("#F5F9FC", "#0B6E99");

        doc.fillColor("#0B6E99")
            .fontSize(14)
            .font("Helvetica-Bold")
            .text("¡ INFORMACIÓN IMPORTANTE !", 55, 590);

        doc.fillColor("black")
            .fontSize(10)
            .font("Helvetica");
        doc.text(" -Presenta este voucher al llegar", 60, 615);
        doc.text(" -Llega 15 minutos antes de la hora programada", 60, 635);
        doc.text(" -Lleva un documento de identidad", 60, 655);
        doc.text(" -Usa el chaleco salvavidas durante toda la actividad", 60, 675);

        // CONTACTO
        doc.fillColor("black")
            .fontSize(10)
            .font("Helvetica");
        doc.text(" +57 304 451 2086", 50, 720);
        doc.text(" info@marvibe.com", 200, 720);
        doc.text(" https://marvibe.com", 350, 720);

        // Pie de página
        doc.moveTo(30, 760).lineTo(565, 760).stroke("#cccccc");

        doc.fillColor("#00A8D8")
            .fontSize(12)
            .font("Helvetica-Bold")
            .text("¡Vive el mar. Vive la velocidad. Vive Mar Vibe!", 50, 775);

        doc.rect(0, 820, 595, 7).fill("#0B6E99");

        doc.end();

        stream.on("finish", () => {
            console.log("✅ PDF creado:", archivo);
            resolve(archivo);
        });

        stream.on("error", (error) => {
            console.error("❌ Error creando PDF:", error);
            reject(error);
        });
    });
}

// ✅ FUNCIÓN: ENVIAR VOUCHER POR EMAIL - COMPLETA
// ✅ FUNCIÓN: ENVIAR VOUCHER POR EMAIL USANDO API DE BREVO
async function enviarVoucher(email, archivo, nombre) {
    try {
        const pdfBase64 = fs.readFileSync(archivo).toString("base64");

        const respuesta = await axios.post(
            "https://api.brevo.com/v3/smtp/email",
            {
                sender: {
                    name: "Mar Vibe",
                    email: process.env.EMAIL_USER || "1vibemar0@gmail.com"
                },
                to: [
                    {
                        email: email,
                        name: nombre
                    }
                ],
                subject: "✅ Tu Voucher de Reserva Confirmado - Mar Vibe",
                htmlContent: `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="UTF-8">
                        <style>
                            * { margin: 0; padding: 0; box-sizing: border-box; }
                            body { 
                                font-family: 'Segoe UI', Arial, sans-serif; 
                                background: #f5f5f5; 
                                padding: 20px;
                            }
                            .container { 
                                max-width: 600px; 
                                margin: 0 auto; 
                                background: white; 
                                padding: 30px; 
                                border-radius: 10px;
                                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                            }
                            .header { 
                                background: linear-gradient(135deg, #0B6E99 0%, #00A8D8 100%); 
                                color: white; 
                                padding: 25px; 
                                text-align: center; 
                                border-radius: 8px;
                                margin-bottom: 20px;
                            }
                            .header h1 { font-size: 28px; margin: 0 0 10px 0; }
                            .content { margin: 20px 0; line-height: 1.6; }
                            .info-box {
                                background: #e8f4f8; 
                                padding: 15px; 
                                border-radius: 8px; 
                                border-left: 4px solid #00A8D8;
                                margin: 20px 0;
                            }
                            .footer { 
                                background: #f5f5f5; 
                                padding: 15px; 
                                text-align: center; 
                                font-size: 12px; 
                                color: #666;
                                border-top: 1px solid #ddd;
                                margin-top: 20px;
                            }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <div class="header">
                                <h1>🚤 Mar Vibe</h1>
                                <p>¡Tu Reserva ha sido Confirmada!</p>
                            </div>
                            
                            <div class="content">
                                <p>¡Hola <strong>${nombre}</strong>!</p>
                                <p>Tu pago ha sido procesado exitosamente. Adjunto encontrarás tu <strong>Voucher de Reserva</strong> con todos los detalles de tu experiencia en Mar Vibe.</p>
                                
                                <div class="info-box">
                                    <p><strong>📋 ¿Qué incluye tu voucher?</strong></p>
                                    <ul style="margin: 10px 0; padding-left: 20px;">
                                        <li>Datos de tu reserva confirmada</li>
                                        <li>Detalles del servicio contratado</li>
                                        <li>Información de ubicación</li>
                                        <li>Instrucciones de seguridad</li>
                                        <li>Contacto directo</li>
                                    </ul>
                                </div>

                                <div class="info-box">
                                    <p><strong>⚠️ Información Importante:</strong></p>
                                    <ul style="margin: 10px 0; padding-left: 20px;">
                                        <li>Presenta el voucher el día de tu reserva</li>
                                        <li>Llega 15 minutos antes de la hora programada</li>
                                        <li>Lleva documento de identidad</li>
                                        <li>Usa chaleco salvavidas en todo momento</li>
                                    </ul>
                                </div>

                                <p>Si tienes preguntas, no dudes en contactarnos.</p>
                            </div>

                            <div class="footer">
                                <p><strong>🏢 Mar Vibe - Rentals Jetski en Cartagena</strong></p>
                                <p>📞 +57 304 451 2086</p>
                                <p>📧 1vibemar0@gmail.com</p>
                                <p>🌐 https://marvibe.onrender.com</p>
                                <p style="margin-top: 15px; border-top: 1px solid #ddd; padding-top: 10px;">
                                    ¡Vive el mar. Vive la Velocidad. Vive Mar Vibe!
                                </p>
                            </div>
                        </div>
                    </body>
                    </html>
                `,
                attachment: [
                    {
                        content: pdfBase64,
                        name: "Voucher-MarVibe.pdf"
                    }
                ]
            },
            {
                headers: {
                    "accept": "application/json",
                    "api-key": process.env.BREVO_API_KEY,
                    "content-type": "application/json"
                }
            }
        );

        console.log("✅ Voucher enviado correctamente con Brevo a:", email, "| ID:", respuesta.data.messageId);
        return true;
    } catch (error) {
        console.error("❌ Error enviando voucher con Brevo:", error.response?.data || error.message);
        throw error;
    }
}


async function notificarEquipoEmail(reserva, urlVoucher, voucherPath) {
    const apiKey = process.env.BREVO_API_KEY;
    const correosEnv = process.env.CORREOS_EQUIPO; // Ej: "correo1@gmail.com,correo2@gmail.com"

    if (!apiKey || !correosEnv) {
        console.log("⚠️ Faltan BREVO_API_KEY o CORREOS_EQUIPO para notificar al equipo");
        return;
    }

    // Convierte la lista separada por comas al formato que exige Brevo: [{ email: "..." }, ...]
    const destinatarios = correosEnv
        .split(",")
        .map(email => email.trim())
        .filter(Boolean)
        .map(email => ({ email }));

    try {
        const fs = require("fs");
        const pdfBase64 = voucherPath && fs.existsSync(voucherPath)
            ? fs.readFileSync(voucherPath).toString("base64")
            : null;

        const payload = {
            sender: {
                name: "Mar Vibe Reservas",
                email: process.env.EMAIL_USER || "1vibemar0@gmail.com"
            },
            to: destinatarios,
            subject: `🚤 Nueva Reserva Pagada: ${reserva.nombre} (${reserva.fecha})`,
            htmlContent: `
                <div style="font-family: Arial, sans-serif; color: #1f2937; max-width: 600px;">
                    <h2 style="color: #0284c7;">🚤 Nueva Reserva Confirmada en Mar Vibe</h2>
                    <p>Se ha aprobado un nuevo pago en la plataforma. Aquí tienes los detalles operativos:</p>
                    <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
                        <tr><td style="padding: 8px; border: 1px solid #e5e7eb;"><strong>Cliente:</strong></td><td style="padding: 8px; border: 1px solid #e5e7eb;">${reserva.nombre}</td></tr>
                        <tr><td style="padding: 8px; border: 1px solid #e5e7eb;"><strong>Teléfono / WhatsApp:</strong></td><td style="padding: 8px; border: 1px solid #e5e7eb;">${reserva.telefono}</td></tr>
                        <tr><td style="padding: 8px; border: 1px solid #e5e7eb;"><strong>Correo del cliente:</strong></td><td style="padding: 8px; border: 1px solid #e5e7eb;">${reserva.email}</td></tr>
                        <tr><td style="padding: 8px; border: 1px solid #e5e7eb;"><strong>Servicio:</strong></td><td style="padding: 8px; border: 1px solid #e5e7eb;">${reserva.servicio}</td></tr>
                        <tr><td style="padding: 8px; border: 1px solid #e5e7eb;"><strong>Fecha y Hora:</strong></td><td style="padding: 8px; border: 1px solid #e5e7eb;">${reserva.fecha} a las ${reserva.hora}</td></tr>
                        <tr><td style="padding: 8px; border: 1px solid #e5e7eb;"><strong>Notas:</strong></td><td style="padding: 8px; border: 1px solid #e5e7eb;">${reserva.notas || "Ninguna"}</td></tr>
                        <tr><td style="padding: 8px; border: 1px solid #e5e7eb;"><strong>Referencia Wompi:</strong></td><td style="padding: 8px; border: 1px solid #e5e7eb;">${reserva.referencia_pago || reserva.id}</td></tr>
                    </table>
                    ${urlVoucher ? `<p><a href="${urlVoucher}" style="background: #0284c7; color: #fff; padding: 10px 16px; text-decoration: none; border-radius: 6px; display: inline-block;">📄 Ver Voucher PDF en línea</a></p>` : ""}
                </div>
            `
        };

        // Adjunta también el PDF directamente al correo del equipo
        if (pdfBase64) {
            payload.attachment = [
                {
                    content: pdfBase64,
                    name: `voucher_${reserva.id}.pdf`
                }
            ];
        }

        const response = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                "accept": "application/json",
                "api-key": apiKey,
                "content-type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        if (response.ok) {
            console.log(`✅ Notificación enviada por Brevo al equipo (${destinatarios.length} correos) | ID: ${data.messageId}`);
        } else {
            console.error("❌ Error enviando correo al equipo con Brevo:", data);
        }
    } catch (error) {
        console.error("❌ Error de red notificando al equipo por Brevo:", error.message);
    }
}




// ✅ FUNCIÓN: NOTIFICAR AL EQUIPO POR WHATSAPP CLOUD API (META)
async function notificarEquipoWhatsapp(reserva, urlVoucher) {
    try {
        if (!process.env.WHATSAPP_TOKEN || !process.env.WHATSAPP_PHONE_ID || !process.env.WHATSAPP_EQUIPO) {
            console.log("⚠️ Variables de WhatsApp Cloud API no configuradas");
            return;
        }

        const numeros = process.env.WHATSAPP_EQUIPO.split(",");
        const url = `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_ID}/messages`;

        for (const numero of numeros) {
            const telefonoLimpio = numero.trim();
            if (!telefonoLimpio) continue;

            await axios.post(
                url,
                {
                    messaging_product: "whatsapp",
                    to: telefonoLimpio,
                    type: "template",
                    template: {
                        name: "nueva_reserva_marvibe",
                        language: { code: "es" },
                        components: [
                            {
                                type: "body",
                                parameters: [
                                    { type: "text", text: String(reserva.nombre || "Sin nombre") },
                                    { type: "text", text: String(reserva.telefono || "Sin teléfono") },
                                    { type: "text", text: String(reserva.servicio || "Servicio") },
                                    { type: "text", text: String(reserva.fecha || "Sin fecha") },
                                    { type: "text", text: String(reserva.hora || "Sin hora") },
                                    { type: "text", text: String(reserva.voucher || urlVoucher || "N/A") }
                                ]
                            }
                        ]
                    }
                },
                {
                    headers: {
                        "Authorization": `Bearer ${process.env.WHATSAPP_TOKEN}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            console.log(`✅ WhatsApp oficial enviado a: ${telefonoLimpio}`);
        }
    } catch (error) {
        console.error("❌ Error enviando WhatsApp Cloud API:", error.response?.data || error.message);
    }
}



// ✅ FUNCIÓN: SUBIR VOUCHER A SUPABASE STORAGE - COMPLETA
async function subirVoucher(archivo) {
    try {
        const nombreArchivo = path.basename(archivo);
        const contenido = fs.readFileSync(archivo);

        console.log("📤 Subiendo voucher a Supabase:", nombreArchivo);

        const { error } = await supabase.storage
            .from("vouchers")
            .upload(nombreArchivo, contenido, {
                contentType: "application/pdf",
                upsert: true
            });

        if (error) throw error;

        const { data } = supabase.storage
            .from("vouchers")
            .getPublicUrl(nombreArchivo);

        console.log("✅ Voucher subido a Supabase Storage");
        return data.publicUrl;
    } catch (error) {
        console.error("❌ Error subiendo voucher:", error);
        throw error;
    }
}

// ✅ MIDDLEWARE
app.use(express.json());
app.use(express.static(__dirname));
app.use(cors());

// ✅ ENDPOINT: Health Check
app.get("/api", (req, res) => {
    res.json({
        message: "✅ Bienvenido a la API de Mar Vibe",
        status: "running"
    });
});

// ✅ ENDPOINT: Página Principal
app.get("/", (req, res) => {
    res.sendFile(__dirname + "/index.html");
});

// ✅ ENDPOINT: Obtener todas las reservas
app.get("/reservas", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("reservas")
            .select("*")
            .order("fecha", { ascending: true });

        if (error) {
            return res.status(500).json({ error: error.message });
        }

        res.json(data);
    } catch (error) {
        console.error("Error obteniendo reservas:", error);
        res.status(500).json({ error: error.message });
    }
});

// ✅ ENDPOINT: Crear Link de Pago - COMPLETO
app.post("/crear-link-pago", async (req, res) => {
    try {
        const { nombre, email, telefono, servicio, fecha, hora, notas, monto } = req.body;

        console.log("💳 Creando link de pago para:", nombre);

        // Guardar reserva en Supabase
        const { data: reserva, error } = await supabase
            .from("reservas")
            .insert([
                {
                    nombre,
                    email,
                    telefono,
                    servicio,
                    fecha,
                    hora,
                    notas: notas || "",
                    estado: "pendiente"
                }
            ])
            .select()
            .single();

        if (error) {
            console.error("❌ Error creando reserva en Supabase:", error);
            return res.status(500).json({
                ok: false,
                error: error.message
            });
        }

        console.log("✅ Reserva creada con ID:", reserva.id);

        const referencia = `RESERVA_${reserva.id}`;

        // Crear link de pago en Wompi
        console.log("🔗 Enviando solicitud a Wompi...");

        const respuesta = await axios.post(
            "https://production.wompi.co/v1/payment_links",
            {
                name: `Reserva Mar Vibe - ${nombre}`,
                description: servicio,
                reference: referencia,
                single_use: true,
                collect_shipping: false,
                currency: "COP",
                amount_in_cents: monto * 100,
                redirect_url: "https://marvibe.onrender.com/pago-exitoso.html"
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.WOMPI_PRIVATE_KEY}`
                }
            }
        );

        const paymentLinkId = respuesta.data.data.id;

        console.log("✅ Link de pago creado en Wompi:", paymentLinkId);

        // Actualizar reserva con payment_link_id
        await supabase
            .from("reservas")
            .update({
                payment_link_id: paymentLinkId
            })
            .eq("id", reserva.id);

        res.json({
            ok: true,
            url: `https://checkout.wompi.co/l/${paymentLinkId}`
        });

    } catch (error) {
        console.error("❌ Error en crear-link-pago:", error.response?.data || error.message);
        res.status(500).json({
            ok: false,
            mensaje: error.message || "Error al crear el link de pago"
        });
    }
});

// ✅ ENDPOINT: Guardar Reserva (alternativa) - COMPLETO
app.post("/guardar-reserva", async (req, res) => {
    try {
        const { nombre, email, telefono, servicio, fecha, hora, notas } = req.body;

        console.log("📝 Guardando reserva:", { nombre, servicio, fecha });

        const { data, error } = await supabase
            .from("reservas")
            .insert([
                {
                    nombre,
                    email,
                    telefono,
                    servicio,
                    fecha,
                    hora,
                    notas: notas || "",
                    estado: "pendiente",
                    fecha_creacion: new Date().toISOString()
                }
            ])
            .select()
            .single();

        if (error) {
            console.error("❌ Error en Supabase:", error);
            return res.status(500).json({ ok: false, error: error.message });
        }

        console.log("✅ Reserva guardada con ID:", data.id);
        res.json({ ok: true, id: data.id });

    } catch (error) {
        console.error("❌ Error guardando reserva:", error);
        res.status(500).json({ ok: false, error: error.message });
    }
});

// ✅ WEBHOOK: Confirmar Pago Wompi - COMPLETO
app.post("/webhook/wompi", async (req, res) => {
    try {
        console.log("\n🔔 ==================== WEBHOOK RECIBIDO ====================");
        console.log("Datos:", JSON.stringify(req.body, null, 2));

        const transaction = req.body?.data?.transaction;

        if (!transaction) {
            console.log("⚠️ No hay información de transacción");
            return res.sendStatus(200);
        }

        console.log("📊 Datos de la transacción:");
        console.log("  - Referencia:", transaction.reference);
        console.log("  - Payment Link ID:", transaction.payment_link_id);
        console.log("  - Estado:", transaction.status);
        console.log("  - ID Transacción:", transaction.id);

        if (transaction.status === "APPROVED") {
            console.log("✅ Transacción APROBADA - Procesando reserva...");

            // Actualizar reserva
            const { data, error } = await supabase
                .from("reservas")
                .update({
                    estado: "pagado",
                    estado_pago: "pagado",
                    transaction_id: transaction.id,
                    fecha_pago: new Date().toISOString(),
                    referencia_pago: transaction.reference
                })
                .eq("payment_link_id", transaction.payment_link_id)
                .select();

            if (error) {
                console.error("❌ Error actualizando reserva:", error);
                return res.sendStatus(200);
            }

            if (data && data.length > 0) {
                const reserva = data[0];
                console.log("✅ Reserva actualizada a PAGADO");
                console.log("   ID Reserva:", reserva.id);
                console.log("   Email:", reserva.email);

                try {
                    // Crear voucher PDF
                    console.log("📄 Creando voucher PDF...");
                    const voucher = await crearVoucher(reserva);

                    // Subir voucher a Supabase Storage
                    console.log("📤 Subiendo voucher a storage...");
                    const urlVoucher = await subirVoucher(voucher);

                    // Actualizar URL del voucher
                    await supabase
                        .from("reservas")
                        .update({ voucher_url: urlVoucher })
                        .eq("id", reserva.id);

                    // 📧 ENVIAR VOUCHER POR EMAIL
                    console.log("📧 Enviando voucher al correo...");
                    await enviarVoucher(reserva.email, voucher, reserva.nombre);

                    console.log("✅ PROCESO COMPLETADO EXITOSAMENTE");
                    console.log("   Voucher enviado a:", reserva.email);
                    // enviar voucher colaboradores :D marikitas :P
                    await notificarEquipoEmail(reserva, urlVoucher, voucher);

                    // 🚨 NOTIFICAR AL EQUIPO POR WHATSAPP
                    console.log("📢 Notificando por WhatsApp al equipo de Mar Vibe...");
                    await notificarEquipoWhatsapp(reserva, urlVoucher);

                    // Limpiar archivo local
                    if (fs.existsSync(voucher)) {
                        fs.unlinkSync(voucher);
                        console.log("🗑️  Archivo temporal eliminado");
                    }

                } catch (err) {
                    console.error("❌ Error en proceso de voucher:", err);
                }
            }
        } else {
            console.log("⚠️ Transacción no aprobada. Estado:", transaction.status);
        }

        console.log("🔔 ==================== FIN WEBHOOK ====================\n");
        res.sendStatus(200);

    } catch (error) {
        console.error("❌ Error en webhook:", error);
        res.sendStatus(200);
    }
});

// ✅ GET: Webhook Health Check
app.get("/webhook/wompi", (req, res) => {
    res.json({ status: "✅ Webhook funcionando correctamente" });
});

// ✅ ENDPOINT: Obtener reservas (Admin) - COMPLETO
app.get("/api/reservas", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("reservas")
            .select("*")
            .order("fecha", { ascending: false });

        if (error) {
            return res.status(500).json({
                error: error.message
            });
        }

        res.json(data);

    } catch (error) {
        console.error("Error obteniendo reservas:", error);
        res.status(500).json({
            error: error.message
        });
    }
});

// ✅ PÁGINA DE PAGO EXITOSO - COMPLETA
app.get("/pago-exitoso.html", (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Pago Confirmado - Mar Vibe</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { 
                    font-family: 'Segoe UI', Arial, sans-serif; 
                    display: flex; 
                    justify-content: center; 
                    align-items: center; 
                    height: 100vh; 
                    background: linear-gradient(135deg, #0B6E99 0%, #00A8D8 100%);
                }
                .container { 
                    text-align: center; 
                    background: white; 
                    padding: 50px; 
                    border-radius: 15px;
                    box-shadow: 0 8px 20px rgba(0,0,0,0.3); 
                    max-width: 600px; 
                }
                .icon { 
                    font-size: 80px; 
                    margin: 20px 0;
                }
                h1 { 
                    color: #0AA84F; 
                    margin: 20px 0; 
                    font-size: 32px; 
                }
                p { 
                    color: #666; 
                    line-height: 1.8; 
                    font-size: 16px; 
                    margin: 15px 0; 
                }
                .info { 
                    background: #e8f4f8; 
                    padding: 20px; 
                    border-radius: 8px;
                    border-left: 4px solid #00A8D8;
                    margin: 20px 0;
                }
                .btn { 
                    display: inline-block; 
                    background: #00A8D8; 
                    color: white; 
                    padding: 14px 40px;
                    border-radius: 6px; 
                    text-decoration: none; 
                    margin-top: 30px;
                    font-weight: bold;
                    transition: all 0.3s;
                }
                .btn:hover { 
                    background: #0B6E99;
                    transform: translateY(-2px);
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="icon">✅</div>
                <h1>¡Pago Confirmado!</h1>
                <p>Tu reserva ha sido confirmada exitosamente.</p>
                <div class="info">
                    <p><strong>📧 Revisa tu correo</strong><br>Recibirás tu voucher PDF con todos los detalles de tu reserva.</p>
                </div>
                <p style="color: #999; font-size: 14px;">Tu experiencia Mar Vibe está garantizada. ¡Nos vemos pronto!</p>
                <a href="/" class="btn">Volver al inicio</a>
            </div>
        </body>
        </html>
    `);
});

// ✅ INICIAR SERVIDOR - COMPLETO
const PORT = process.env.PORT || 3000;




app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════╗
║     🚤 Mar Vibe Server - INICIADO ✅      ║
║     🌐 http://localhost:${PORT}                  ║
║     📧 Gmail: ${process.env.EMAIL_USER}       ║
║     💳 Wompi: Configurado ✅              ║
║     🗄️  Supabase: Conectado ✅             ║
╚════════════════════════════════════════════╝
    `);
});