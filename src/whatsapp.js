require("dotenv").config();

const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} = require("@whiskeysockets/baileys");

const pino = require("pino");
const qrcode = require("qrcode-terminal");
const askAI = require("./aiRouter");

let reconnecting = false;

async function startWhatsApp() {

  const { state, saveCreds } = await useMultiFileAuthState("./sessions");

  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({

    version,

    auth: state,

    logger: pino({
      level: "silent"
    }),

    browser: [
      "BossNews AI",
      "Chrome",
      "1.0.0"
    ],

    markOnlineOnConnect: false,

    syncFullHistory: false

  });


  sock.ev.on(
    "creds.update",
    saveCreds
  );


  sock.ev.on(
    "connection.update",
    async(update)=>{

      const {
        connection,
        qr,
        lastDisconnect
      } = update;


      if(qr){

        console.log("Scan this QR:");

        qrcode.generate(
          qr,
          {
            small:true
          }
        );

      }


      if(connection==="open"){

        reconnecting=false;

        console.log(
          "BossNews AI WhatsApp Connected ✅"
        );

      }


      if(connection==="close"){

        const status =
        lastDisconnect
        ?.error
        ?.output
        ?.statusCode;


        console.log(
          "WhatsApp disconnected:",
          status
        );


        if(
          status !== DisconnectReason.loggedOut &&
          !reconnecting
        ){

          reconnecting=true;

          console.log(
            "Reconnecting in 5 seconds..."
          );


          setTimeout(()=>{

            startWhatsApp();

          },5000);

        }
        else{

          console.log(
            "Logged out. Delete sessions and scan again."
          );

        }

      }


    }
  );



  sock.ev.on(
    "messages.upsert",
    async({messages,type})=>{


      if(type !== "notify")
      return;


      const msg = messages[0];


      if(!msg.message)
      return;


      const from = msg.key.remoteJid;


      // Ignore status updates
      if(from === "status@broadcast")
      return;



      const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      "";



      if(!text.trim())
      return;



      console.log(
        "Message from:",
        from
      );


      console.log(
        "Text:",
        text
      );



      try{


        const reply =
        await askAI(text);



        if(reply){

          await sock.sendMessage(
            from,
            {
              text: reply
            }
          );

        }


      }
      catch(error){

        console.log(
          "Reply error:",
          error.message
        );


      }


    }
  );


}


module.exports = startWhatsApp;
