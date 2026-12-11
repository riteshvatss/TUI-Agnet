import { Command } from "commander";
import {readFileSync,existsSync } from "fs";
import { providersPath } from "../../utils/constants";
import type { Provider } from "../../utils/types";


export const listCommand=new Command('list')
    .description("List of the providers")
    .action((options)=>{
        let providers:Provider[]=[];
        const doesFileExist=existsSync(providersPath);

        if(!existsSync){
            console.log("No providers available");
        }else{
            const response=readFileSync(providersPath,"utf-8");
            providers=JSON.parse(response);

            const providerName=providers.map((p)=>{
                return p.name;
            });

            console.log(providerName);

        }
    })