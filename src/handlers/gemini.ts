

import { GoogleGenAI } from "@google/genai";
import { consola } from "consola";
import type { ContentBlock } from "../utils/types.js";
import type { CompletionOptions, Provider, StreamEvent } from "./types.js";


function toGeminiContents(messages: CompletionOptions["messages"]) {
	return messages
		.filter((m) => m.role !== "system")
		.map((m) => {
			const role = m.role === "assistant" ? "model" : "user";

			if (typeof m.content === "string") {
				return { role, parts: [{ text: m.content }] };
			}

			const parts = m.content.map((block: ContentBlock) => {
				if (block.type === "text") {
					return { text: block.text };
				}
				if (block.type === "tool_use") {
					return { functionCall: { name: block.name, args: block.input } };
				}
				if (block.type === "tool_result") {
					return {
						functionResponse: {
							name: block.tool_use_id,
							response: { output: block.content, is_error: block.is_error ?? false },
						},
					};
				}
				return { text: "" };
			});

			return { role, parts };
		});
}

export function createGeminiProvider(apiKey: string): Provider {
	const client = new GoogleGenAI({ apiKey });

	return {
		name: "gemini",

		async *complete(options: CompletionOptions): AsyncGenerator<StreamEvent> {
	
			const tools =
				options.tools.length > 0
					? [
							{
								functionDeclarations: options.tools.map((t) => ({
									name: t.name,
									description: t.description,
									parameters: t.input_schema,
								})),
							},
						]
					: undefined;

			const contents = toGeminiContents(options.messages);
			consola.debug(`gemini: ${options.model}, ${contents.length} turns, ${options.tools.length} tools`);

			const stream = await client.models.generateContentStream({
				model: options.model,
				contents,
				config: {
					systemInstruction: options.system,
					tools,
					maxOutputTokens: options.max_tokens,
					temperature: options.temperature,
				},
			});


			let inputTokens = 0;
			let outputTokens = 0;

			for await (const chunk of stream) {
				if (chunk.usageMetadata) {
					inputTokens = chunk.usageMetadata.promptTokenCount ?? 0;
					outputTokens = chunk.usageMetadata.candidatesTokenCount ?? 0;
				}

				for (const part of chunk.candidates?.[0]?.content?.parts ?? []) {
					if (part.text) {
						yield { type: "text_delta", delta: part.text };
					}

					if (part.functionCall) {
						const id = crypto.randomUUID();
						yield { type: "tool_use_start", id, name: part.functionCall.name! };
						yield {
							type: "tool_use_input_delta",
							id,
							delta: JSON.stringify(part.functionCall.args ?? {}),
						};
						yield { type: "tool_use_end", id };
					}
				}
			}


			yield {
				type: "message_end",
				stop_reason: "end_turn",
				usage: { input_tokens: inputTokens, output_tokens: outputTokens },
			};
		},
	};
}