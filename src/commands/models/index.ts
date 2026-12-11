import { Command } from "commander";
import { setModelsCommand } from "./set-models";
import { modelListCommand } from "./list";

export const modelsCommand=new Command("models")
    .description("Model realted information")
    .addCommand(setModelsCommand)
    .addCommand(modelListCommand)