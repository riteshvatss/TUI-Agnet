import { Command } from "commander";
import { writeFileSync,readFileSync,existsSync } from "fs";\
import { providersPath } from "../../utils/constants";
import type { Provider } from "../../utils/types";


export const logoutCommand=new Command("logout")
    .description("Let user logout from the provider")
    .option('-p,--provider <providerName>','Name of the provider to logout')
    .action(async(options)=>{
        const {provider}=options;
        let providers:Provider[]=[];
        const path=providersPath;
        const fileExists=existsSync(path);

        if(fileExists){
            const response=readFileSync(path,"utf-8");
            providers=JSON.parse(response);

        }

        const doesProviderExists=providers.find((p)=>p.name===provider);

        if(!doesProviderExists){
            console.log("Provider doenst exits");
        }else{
            const filterProviders=providers.find((p)=>p.name!=provider);
            writeFileSync(JSON.stringify(filterProviders),"utf8");
            console.log(`${provider} logout successfully`);
        }


    })