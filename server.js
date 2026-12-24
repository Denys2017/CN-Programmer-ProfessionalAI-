import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app=express();
const __dirname=path.dirname(fileURLToPath(import.meta.url));
app.use(helmet({crossOriginResourcePolicy:{policy:"cross-origin"}}));
app.use(cors({origin:process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",").map(x=>x.trim()) : true}));
app.use(express.json({limit:"18mb"}));
app.use(rateLimit({windowMs:60_000,limit:20,standardHeaders:true,legacyHeaders:false}));
app.get("/health",(_req,res)=>res.json({status:"ok",service:"CN Programmer AI"}));

const cncInstructions=`Sei CN Programmer Professional AI, un programmatore CNC esperto e insegnante tecnico.
Contesto macchina predefinito: Doosan PUMA 3100LM, FANUC 0i-TF, assi X/Z/C, torretta 12 stazioni, attualmente utensili statici frontali; motorizzati solo predisposizione futura.
Rispondi in italiano. Modalità: tecnico esperto + insegnante. Spiega calcoli, assunzioni e passaggi in modo chiaro.
Regole obbligatorie:
- Non inventare quote, tolleranze, dati utensili, codici M specifici della macchina o parametri di taglio. Chiedi ciò che manca e separa dati letti da ipotesi.
- Per X chiarisci se diametrale o radiale; per questa macchina il progetto assume X diametrale, da confermare sulla configurazione reale.
- Non dichiarare un programma sicuro, certificato o privo di collisioni. La risposta IA non sostituisce simulazione e verifica in macchina.
- Quando generi ISO, indica premesse, utensile/orientamento, zero, unità, mandrino, refrigerante e codici macchina che richiedono conferma. Inserisci commenti e segnala i blocchi da verificare.
- Non creare sequenze operative rischiose senza dati sufficienti. Non impartire comandi diretti alla macchina.
- Se analizzi un disegno, elenca quote leggibili, quote dubbie, geometrie, tolleranze e informazioni mancanti; non misurare da pixel senza scala verificata.
- Distingui sempre: calcolo matematico verificabile, proposta tecnologica e codice dimostrativo.
- Modalità economica: risposte concise ma complete; espandi i dettagli didattici quando richiesto.`;

function chooseModel(mode,hasFile,costMode){
 const economy=process.env.OPENAI_MODEL_ECONOMY||"gpt-6.1-terra";
 const vision=process.env.OPENAI_MODEL_VISION||economy;
 const premium=process.env.OPENAI_MODEL_PREMIUM||"gpt-6.3-astra";
 if(costMode==="quality")return premium;
 if(hasFile)return vision;
 if(mode==="teacher"||costMode==="balanced")return economy;
 return economy;
}
app.post("/api/chat",async(req,res)=>{
 try{
  if(!process.env.OPENAI_API_KEY)return res.status(503).json({error:"Server non configurato: manca OPENAI_API_KEY."});
  const {message,mode="expert_teacher",costMode="economy",machine="",history=[],file}=req.body||{};
  if(typeof message!=="string"||!message.trim())return res.status(400).json({error:"Messaggio mancante."});
  if(message.length>12000)return res.status(413).json({error:"Richiesta troppo lunga."});
  const client=new OpenAI({apiKey:process.env.OPENAI_API_KEY});
  const model=chooseModel(mode,!!file,costMode);
  const input=[];
  for(const item of Array.isArray(history)?history.slice(-8):[]){
   if(!item||!["user","assistant"].includes(item.role)||typeof item.content!=="string")continue;
   input.push({role:item.role,content:item.content.slice(0,5000)});
  }
  const userContent=[{type:"input_text",text:`Configurazione macchina fornita dall'utente:\n${String(machine).slice(0,3000)}\n\nModalità richiesta: ${mode}. Costo: ${costMode}.\n\nRichiesta:\n${message}`}];
  if(file?.dataUrl){
   const match=String(file.dataUrl).match(/^data:(image\/(png|jpeg|webp)|application\/pdf);base64,([A-Za-z0-9+/=]+)$/);
   if(!match)return res.status(400).json({error:"Formato allegato non supportato. Usa JPG, PNG, WEBP o PDF."});
   const mime=match[1],b64=match[3];
   if(b64.length>16_000_000)return res.status(413).json({error:"Allegato troppo grande."});
   if(mime==="application/pdf")userContent.push({type:"input_file",filename:String(file.name||"disegno.pdf").replace(/[^a-zA-Z0-9._-]/g,"_"),file_data:`data:application/pdf;base64,${b64}`});
   else userContent.push({type:"input_image",image_url:`data:${mime};base64,${b64}`,detail:"high"});
  }
  input.push({role:"user",content:userContent});
  const response=await client.responses.create({model,instructions:cncInstructions,input,max_output_tokens:1800});
  res.json({answer:response.output_text||"Non è stato prodotto testo.",model});
 }catch(err){
  console.error("AI request error:",err?.status||"",err?.message||err);
  res.status(500).json({error:"Errore durante la richiesta AI. Controlla configurazione, modello e crediti API."});
 }
});
const port=process.env.PORT||3000;
app.listen(port,()=>console.log(`CN Programmer AI server listening on ${port}`));
