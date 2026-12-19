import type { Tool } from "../types";
import { bashTool } from "./bash.js";
import { editTool } from "./edit.js";
import { findTool } from "./find.js";
import { GIT_TOOLS } from "./git.js";
import { grepTool } from "./grep.js";
import { lsTool } from "./ls.js";
import { readTool } from "./read.js";
import { writeTool } from "./write.js";

export const tools: Tool[] = [readTool, writeTool, editTool, bashTool, grepTool, findTool, lsTool, ...GIT_TOOLS];

export const getToolSchema=()=>{
    return tools.map((t)=>{
        return {
            name:t.name,
            description:t.description,
            inputSchema:t.inputSchema,
        };
    });
};

export const toolSchemas=[
    {
        functionDeclaration:tools.map(({name,description,inputSchema})=>({
            name,
            description,
            inputSchema
        }))
    }
];

export const executeTool=(name:string,input:Record<string,any>)=>{
    const tool=tools.find((t)=>t.name===name);
    if(!tool) return;
    return tool.execute(input);
}