require("dotenv").config();

const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  delay
} = require("@whiskeysockets/baileys");

const pino = require("pino");
const qrcode = require("qrcode-terminal");

const askAI = require("./aiRouter");

let reconnecting = false;


async function startWhatsApp() {

  const { state, saveCreds } =
    await useMultiFileAuthState("./sessions");


  const sock = makeWASocket({

    auth: state,

    logger: pino({
      level: "silent"
    }),

    browser:[
      "BossNews AI",
      "Chrome",
      "1.0.0"
    ],

    syncFullHistory:false,

    markOnlineOnConnect:false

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

        console.log("Scan QR:");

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
          status || "unknown"
        );


        if(
          status === DisconnectReason.loggedOut
        ){

          console.log(
            "Logged out. Delete sessions and scan again."
          );

          return;

        }



        if(!reconnecting){

          reconnecting=true;


          console.log(
            "Reconnecting..."
          );


          await delay(5000);


          startWhatsApp();

        }

      }

    }

  );





  sock.ev.on(
    "messages.upsert",
    async({messages})=>{


      const msg = messages[0];


      if(!msg.message)
      return;



      if(msg.key.fromMe)
      return;



      const sender =
      msg.key.remoteJid;



      const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      "";



      if(!text.trim())
      return;



      console.log(
        "Message from:",
        sender
      );


      console.log(
        "Text:",
        text
      );



      try{


        const reply =
        await askAI(text);



        await sock.sendMessage(
          sender,
          {
            text:reply
          }
        );


      }catch(error){

        console.log(
          "Message error:",
          error.message
        );


        await sock.sendMessage(
          sender,
          {
            text:
            "⚠️ BossNews AI error. Try again."
          }
        );

      }


    }

  );



}


module.exports = startWhatsApp;
