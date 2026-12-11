import {providersPath} from "../utils/constants";
import type {Message,Provider} from  "../utils/types";
import { Gemini } from "./gemini";
import {existsSync,readFileSync,writeFileSync} from "fs";
import {toolSchemas} from "../utils/tools/tool-util";
import { getSystemPrompt } from "../utils/system-prompt";
import { tools } from "../utils/tools/defination";
import dotenv from "dotenv";


dotenv.config;

export async function addModelsByProvider(provider:Provider) {

    if(provider.name==="gemini"){
        const gemini=new Gemini(provider.apiKey);
        const modelsPage=await gemini.getModels();
        const modelsNames=modelsPage.page.map(model=>model.name).filter((name)=>name!=undefined);
        const models=modelsNames.map((name)=>{
            return {name}
        })

        let providers:Provider[]=[];

        const ProviderFileExists=existsSync(providersPath);

        if(providersPath){
            const response=readFileSync(providersPath,"utf8");
            providers=JSON.parse(response);
            const provider=providers.find((p)=>p.name==="gemini");
            if(!provider) return;
            provider.models=models;
            const newProviders=[..providers.filter(p=>p.name===provider.name),provider];
            writeFileSync(providersPath,JSON.stringify(newProviders));
        }


    }
    
}


export async function sendMessage(prompt:string,memory:Message,dir?:string){
    const gemini=new Gemini(process.env.API_key);

        const response = await gemini.generateContent(
        `${memory.length && `Memory:${JSON.stringify(memory)}, `}System Prompt:${getSystemPrompt(dir)} User Prompt:${prompt}`,
        { tools: toolSchemas },
    );
    return response;
}