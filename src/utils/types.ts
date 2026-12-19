export interface Model {
    name:string;
}

export interface Provider {
    name:string;
    apiKey:string;
    models: Model[];
}

export interface Message {
    role: "AI" | "USER" | "TOOL";
    content: string;
}

// export interface Tool {
//     name:string;
//     description:string;
//     parameters:Record<string,any>;
//     execute:(args:Record<string,string>) => string;
// }

export interface ToolResult{
    output:string,
    isError:boolean
}

export interface Tool{
    name:string,
    description:string,
    inputSchema:Record<string,any>,
    readOnly?:boolean,
    execute(input:Record<string,any>):Promise<ToolResult>
}


export function errorResult(err: unknown): ToolResult {
	const msg = err instanceof Error ? err.message : String(err);
	return { output: `Error: ${msg}`, isError: true };
}

// Helper: wrap plain text as a success ToolResult
export function okResult(output: string): ToolResult {
	return { output, isError: false };
}
