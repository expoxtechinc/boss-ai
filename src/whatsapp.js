require("dotenv").config();

const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} = require("@whiskeysockets/baileys");

const pino = require("pino");
const askAI = require("./aiRouter");

async function startWhatsApp() {

  const { state, saveCreds } = await useMultiFileAuthState("./sessions");

  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: "silent" }),
    browser: [
      "BossNews AI",
      "Chrome",
      "1.0.0"
    ],
    generateHighQualityLinkPreview: true
  });


  sock.ev.on("creds.update", saveCreds);


  sock.ev.on(
    "connection.update",
    ({ connection, qr, lastDisconnect }) => {

      if (qr) {
        console.log("SCAN THIS QR CODE TO CONNECT:");
        console.log(qr);
      }


      if (connection === "open") {
        console.log("BossNews AI WhatsApp Connected ✅");
      }


      if (connection === "close") {

        const status =
          lastDisconnect?.error?.output?.statusCode;

        console.log(
          "WhatsApp closed:",
          status
        );


        if (status !== DisconnectReason.loggedOut) {

          console.log(
            "Reconnecting WhatsApp..."
          );

          setTimeout(() => {
            startWhatsApp();
          }, 5000);

        } else {

          console.log(
            "Logged out. Delete sessions and scan again."
          );

        }
      }

    }
  );


  sock.ev.on(
    "messages.upsert",
    async ({ messages }) => {

      const msg = messages[0];

      if (!msg.message) return;

      const text =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        "";

      const sender = msg.key.remoteJid;


      console.log(
        "Message from:",
        sender
      );

      console.log(
        "Text:",
        text
      );


      if (!text) return;


      try {

        const reply = await askAI(text);


        if (reply) {

          await sock.sendMessage(
            sender,
            {
              text: reply
            }
          );

        }

      } catch(error){

        console.log(
          "AI Error:",
          error.message
        );

      }

    }
  );


}


startWhatsApp();
