import { Command, Option } from "commander";
import { providersPath } from "../../utils/constants";
import { existsSync } from "fs";
import { readFileSync } from "fs";
import { writeFileSync } from "fs";
import type { Provider } from "../../utils/types";

export const setModelsCommand=new Command("set")
    .description('Let user set the default model')
    .option('-m,--model <modelName>','Name of the model','')
    .action((options)=>{
        const {model}=options;
        let providers:Provider[]=[];
        const path=providersPath;
        const fileExists=existsSync(path);

        if(fileExists){
            const response=readFileSync(path,"utf8");
            providers=JSON.parse(response);
        }

        if(model){
            const foundProvider=providers.find((p)=>p.name===model);
            if(!foundProvider){
                console.log("Provider doesnt exits");
                return;
            }

            const latestProviders=providers.map((p)=>{
                if(p.name===model){
                    return {...p};
                }
                return {...p};
            });

            writeFileSync(path,JSON.stringify(latestProviders));
            console.log(options.provider+"set to default");


        }else{
            console.log("provider needs to be mentioned")
        }

    })