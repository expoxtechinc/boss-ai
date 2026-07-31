require("dotenv").config();

const axios = require("axios");

const sleep = (ms) =>
  new Promise(resolve => setTimeout(resolve, ms));

let lastRequest = 0;

async function askAI(message) {

  // prevent spam requests
  const now = Date.now();
  if (now - lastRequest < 3000) {
    await sleep(3000);
  }

  lastRequest = Date.now();


  const providers = [
    gemini,
    groq,
    openrouter
  ];


  for (const provider of providers) {

    try {

      console.log("Trying:", provider.name);

      const response = await provider(message);

      if (response) {
        return response;
      }

    } catch (error) {

      console.log(
        provider.name,
        "failed:",
        error.response?.data?.error?.message ||
        error.message
      );

      await sleep(2000);

    }

  }


  return "❌ BossNews AI is temporarily unavailable. Please try again shortly.";

}



async function gemini(message){

if(!process.env.GEMINI_API_KEY)
throw new Error("No Gemini key");


const result = await axios.post(

`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,

{
contents:[
{
parts:[
{
text:message
}
]
}
]
}

);


return result.data.candidates[0].content.parts[0].text;

}



async function groq(message){

if(!process.env.GROQ_API_KEY)
throw new Error("No Groq key");


const result = await axios.post(

"https://api.groq.com/openai/v1/chat/completions",

{
model:
process.env.GROQ_MODEL ||
"llama-3.3-70b-versatile",

messages:[
{
role:"user",
content:message
}
]

},

{

headers:{
Authorization:
`Bearer ${process.env.GROQ_API_KEY}`,
"Content-Type":"application/json"
}

}

);


return result.data.choices[0].message.content;

}



async function openrouter(message){

if(!process.env.OPENROUTER_API_KEY)
throw new Error("No OpenRouter key");


const result = await axios.post(

"https://openrouter.ai/api/v1/chat/completions",

{
model:
"deepseek/deepseek-chat-v3-0324",

messages:[
{
role:"user",
content:message
}
]

},

{
headers:{
Authorization:
`Bearer ${process.env.OPENROUTER_API_KEY}`,
"Content-Type":"application/json"
}
}

);


return result.data.choices[0].message.content;

}


module.exports = askAI;
