import type { Message,StopReason,Usage } from "../utils/types";

export type StreamEvent=
    | { type: "text_delta"; delta: string }
	| { type: "tool_use_start"; id: string; name: string }
	| { type: "tool_use_input_delta"; id: string; delta: string }
	| { type: "tool_use_end"; id: string }
	| { type: "message_end"; stop_reason: StopReason; usage: Usage };

export interface ToolDefination{
    name:string,
    description:string,
    input_schema:Record<string,unknown>
}

export interface CompletionOptions{
    model:string[],
    system:string,
    messages:Message[],
    tools:ToolDefination[],
    max_tokens:number,
    temperature?:number,
}

export interface Provider{
    name:string,
    complete(options:CompletionOptions):AsyncGenerator<StreamEvent>;
}

export interface ModelInfo{
    id:string,
    name:string,
    provider:string,
    contextWindow:number,
    maxOutputTokens:number
}
