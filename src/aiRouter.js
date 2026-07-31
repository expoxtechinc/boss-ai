require("dotenv").config();
const axios = require("axios");

async function askAI(message) {

const providers = [

{
name:"Gemini",
key:process.env.GEMINI_API_KEY,
run:async()=>{

const r = await axios.post(
`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`,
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

return r.data.candidates[0].content.parts[0].text;

}
},


{
name:"Groq",
key:process.env.GROQ_API_KEY,
run:async()=>{

const r = await axios.post(
"https://api.groq.com/openai/v1/chat/completions",
{
model:process.env.GROQ_MODEL,
messages:[
{
role:"user",
content:message
}
]
},
{
headers:{
Authorization:`Bearer ${process.env.GROQ_API_KEY}`,
"Content-Type":"application/json"
}
}
);

return r.data.choices[0].message.content;

}
},


{
name:"OpenRouter",
key:process.env.OPENROUTER_API_KEY,
run:async()=>{

const r = await axios.post(
"https://openrouter.ai/api/v1/chat/completions",
{
model:process.env.OPENROUTER_MODEL,
messages:[
{
role:"user",
content:message
}
]
},
{
headers:{
Authorization:`Bearer ${process.env.OPENROUTER_API_KEY}`,
"Content-Type":"application/json"
}
}
);

return r.data.choices[0].message.content;

}
},


{
name:"Cerebras",
key:process.env.CEREBRAS_API_KEY,
run:async()=>{

const r = await axios.post(
"https://api.cerebras.ai/v1/chat/completions",
{
model:process.env.CEREBRAS_MODEL,
messages:[
{
role:"user",
content:message
}
]
},
{
headers:{
Authorization:`Bearer ${process.env.CEREBRAS_API_KEY}`,
"Content-Type":"application/json"
}
}
);

return r.data.choices[0].message.content;

}
},


{
name:"Mistral",
key:process.env.MISTRAL_API_KEY,
run:async()=>{

const r = await axios.post(
"https://api.mistral.ai/v1/chat/completions",
{
model:process.env.MISTRAL_MODEL,
messages:[
{
role:"user",
content:message
}
]
},
{
headers:{
Authorization:`Bearer ${process.env.MISTRAL_API_KEY}`,
"Content-Type":"application/json"
}
}
);

return r.data.choices[0].message.content;

}
},


{
name:"Together",
key:process.env.TOGETHER_API_KEY,
run:async()=>{

const r = await axios.post(
"https://api.together.xyz/v1/chat/completions",
{
model:process.env.TOGETHER_MODEL,
messages:[
{
role:"user",
content:message
}
]
},
{
headers:{
Authorization:`Bearer ${process.env.TOGETHER_API_KEY}`,
"Content-Type":"application/json"
}
}
);

return r.data.choices[0].message.content;

}
},


{
name:"Fireworks",
key:process.env.FIREWORKS_API_KEY,
run:async()=>{

const r = await axios.post(
"https://api.fireworks.ai/inference/v1/chat/completions",
{
model:process.env.FIREWORKS_MODEL,
messages:[
{
role:"user",
content:message
}
]
},
{
headers:{
Authorization:`Bearer ${process.env.FIREWORKS_API_KEY}`,
"Content-Type":"application/json"
}
}
);

return r.data.choices[0].message.content;

}
},


{
name:"HuggingFace",
key:process.env.HUGGINGFACE_API_KEY,
run:async()=>{

const r = await axios.post(
`https://api-inference.huggingface.co/models/${process.env.HUGGINGFACE_MODEL}`,
{
inputs:message
},
{
headers:{
Authorization:`Bearer ${process.env.HUGGINGFACE_API_KEY}`
}
}
);

return r.data[0]?.generated_text || JSON.stringify(r.data);

}
}


];


for(const ai of providers){

if(!ai.key){
console.log(ai.name+": No API key");
continue;
}

try{

console.log("Trying:",ai.name);

const answer = await ai.run();

console.log(ai.name+": SUCCESS");

return answer;

}
catch(error){

console.log(
ai.name+" failed:",
error.response?.data || error.message
);

}

}


return "❌ BossNews AI could not reach any AI provider.";

}


module.exports = askAI;
