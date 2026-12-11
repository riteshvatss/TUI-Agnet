import { Command } from "commander";
import { listCommand} from "./list";
import { loginCommand } from "./login";
import { logoutCommand } from "./logout";

export const providerCommand=new Command("providers")
    .description("Providers related Command")
    .addCommand(listCommand)
    .addCommand(loginCommand)
    .addCommand(logoutCommand)