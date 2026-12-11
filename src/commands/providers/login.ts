import { Command, Option } from "commander";
import { writeFile,readFile,existsSync, writeFileSync } from "fs";
import { providersPath } from "../../utils/constants";
import { addModelsByProvider } from "../../handlers";
import type { Provider } from "../../utils/types";
import { configPath } from "../../utils/constants";




export const loginCommand=new Command('login')
    .description('To loginto the new provider')
    .option('-p,--provider <providerName>','Name of the provider')
    .option('-a, --apiKey <apiKey>', 'Your api key', '')
    .action(async(options)=>{
        const {provider,apiKey}=options;
        let providers:Provider[]=[];
        const fileExists=existsSync(providersPath);
        const data:Provider={name:provider,apiKey:apiKey,models:[]};

        writeFile(configPath,JSON.stringify(data,null,2),async(err)=>{
            if(err){
                console.log("Failed to add the data in the path",err);
            }

        });


        if(!fileExists){
            
           providers.push(data);
            writeFile(providersPath,JSON.stringify(providers,null,2),async(err)=>{
                   if (err) {
                        console.error("Error writing file:", err);
                            return;
                    }
                await addModelsByProvider(data);
                console.log(`${provider} logged in `)
            });
        }else{
            
            readFile(providersPath,"utf-8",async(error,response)=>{
                if(error){
                    console.error("Error reading file:", error);
                            return;

                }
                 providers=JSON.parse(response);
                 const doesProviderExits=providers.find((p)=>p.name===provider);
                 if(doesProviderExits){
                    let providersList=providers.filter((p)=>p.name!=provider);
                    providersList.push(data);
                   writeFile(providersPath,JSON.stringify(providers,null,2),async(err)=>{
                    if (err) {
                        console.error("Error writing file:", err);
                            return;
                    }

                    await addModelsByProvider(data);
                    console.log(`${provider} provider logged in `)

                    })
                 }else{
                    providers.push(data);
                    writeFile(providersPath,JSON.stringify(providers,null,2),async(err)=>{
                         if (err) {
                        console.error("Error writing file:", err);
                            return;
                    }

                    await addModelsByProvider(data);
                    console.log(`${provider} provider logged in `)

                    })
                 }
            })
        }

    })