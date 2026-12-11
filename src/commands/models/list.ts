import { Command } from "commander";
import { existsSync,readFileSync } from "fs";
import { providersPath } from "../../utils/constants";
import type { Provider,Model } from "../../utils/types";

export const modelListCommand=new Command("List")
    .description('lets user list the models')
    .action(()=>{
        const path=providersPath;
        const fileExists=existsSync(path);


        if(fileExists){
            const response=readFileSync(path,"utf8");
            const providers:Provider[]=JSON.parse(response);

            if(providers.length>0){
                console.log("Available models");
                providers.forEach((p)=>{
                    console.log(`${p.name}`);
                });
            }else{
                console.log("no models found");

            }
        }else{
            console.log("No models found. Please set a model first.s")
        }
    })
