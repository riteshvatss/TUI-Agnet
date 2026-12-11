import { GoogleGenAI,type GenerateContentConfig } from "@google/genai";
import { response } from "express";

export class Gemini{
    model:GoogleGenAI;

    constructor(_apikey:string){
        this.model=new GoogleGenAI({apiKey:_apikey});
    }

    async getModels(){
        const models=await this.model.models.list();
        return models;
    }
    

    async generateContent(data:string,config:GenerateContentConfig){
        const responsse=await this.model.models.generateContent({
            model:"gemini-2.5-flash",
            contents:data,
            config
        });

        return response;
    }


}