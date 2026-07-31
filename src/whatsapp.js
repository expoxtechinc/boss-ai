require("dotenv").config();

const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const pino = require("pino");
const qrcode = require("qrcode-terminal");
const askAI = require("./aiRouter");

async function startWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState("./sessions");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, qr, lastDisconnect }) => {

    if (qr) {
      qrcode.generate(qr, { small: true });
    }

    if (connection === "open") {
      console.log("BossNews AI WhatsApp Connected ✅");
    }

    if (connection === "close") {

      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;

      console.log("WhatsApp disconnected.");

      if (shouldReconnect) {
        startWhatsApp();
      }

    }

  });

  sock.ev.on("messages.upsert", async ({ messages }) => {

    try {

      const msg = messages[0];

      if (!msg) return;
      if (msg.key.fromMe) return;
      if (!msg.message) return;

      const sender = msg.key.remoteJid;

      const text =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        "";

      if (!text) return;

      console.log("Message from:", sender);
      console.log("Text:", text);

      const reply = await askAI(text);

      await sock.sendMessage(sender, {
        text: reply
      });

    } catch (err) {
      console.error(err);

      try {
        await sock.sendMessage(messages[0].key.remoteJid, {
          text: "BossNews AI encountered an error."
        });
      } catch (_) {}
    }

  });

}

module.exports = startWhatsApp;
