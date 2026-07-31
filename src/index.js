require("dotenv").config();

const express = require("express");
const startWhatsApp = require("./whatsapp");


const app = express();

const PORT = process.env.PORT || 8080;


app.get("/",(req,res)=>{
  res.send("BossNews AI is running ✅");
});


app.listen(PORT,()=>{
  console.log("Server running on port",PORT);
});



console.log("BossNews AI starting...");


startWhatsApp();
