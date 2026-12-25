

import Anthropic from "@anthropic-ai/sdk";
import { consola } from "consola";
import type { StopReason,ContentBlock } from "../utils/types.js";
import type { CompletionOptions, Provider, StreamEvent } from "./types.js";

function toStopReason(reason: string | null): StopReason {
	switch (reason) {
		case "tool_use":
		case "max_tokens":
		case "stop_sequence":
		case "end_turn":
			return reason;
		default:
			return "end_turn";
	}
}

function toAnthropicMessages(messages: CompletionOptions["messages"]): Anthropic.MessageParam[] {
	return messages
		.filter((m) => m.role !== "system")
		.map((m) => {
			const role = m.role === "assistant" ? "assistant" : "user";

			if (typeof m.content === "string") {
				return { role, content: m.content };
			}

			const blocks = m.content.map((block: ContentBlock) => {
				if (block.type === "text") {
					return { type: "text" as const, text: block.text };
				}
				if (block.type === "tool_use") {
					return { type: "tool_use" as const, id: block.id, name: block.name, input: block.input };
				}
				return {
					type: "tool_result" as const,
					tool_use_id: block.tool_use_id,
					content: block.content,
					is_error: block.is_error ?? false,
				};
			});

			return { role, content: blocks };
		});
}

export function createAnthropicProvider(apiKey: string): Provider {
	const client = new Anthropic({ apiKey });

	return {
		name: "anthropic",

		async *complete(options: CompletionOptions): AsyncGenerator<StreamEvent> {
			const messages = toAnthropicMessages(options.messages);
			consola.debug(`anthropic: ${options.model}, ${messages.length} turns, ${options.tools.length} tools`);

			const stream = client.messages.stream({
				model: options.model,
				max_tokens: options.max_tokens,
				system: options.system,
				messages,
				tools: options.tools.map((t) => ({
					name: t.name,
					description: t.description,
					input_schema: t.input_schema as Anthropic.Tool.InputSchema,
				})),
				
				thinking: { type: "disabled" },
			});

		
			const toolIdByIndex = new Map<number, string>();
			let inputTokens = 0;
			let outputTokens = 0;
			let stopReason: StopReason = "end_turn";

			for await (const event of stream) {
				if (event.type === "message_start") {
					inputTokens = event.message.usage.input_tokens;
					outputTokens = event.message.usage.output_tokens;
				}

				if (event.type === "content_block_start") {
					if (event.content_block.type === "tool_use") {
						toolIdByIndex.set(event.index, event.content_block.id);
						yield { type: "tool_use_start", id: event.content_block.id, name: event.content_block.name };
					}
				}

				if (event.type === "content_block_delta") {
					if (event.delta.type === "text_delta") {
						yield { type: "text_delta", delta: event.delta.text };
					}
					if (event.delta.type === "input_json_delta") {
						const id = toolIdByIndex.get(event.index);
						if (id) yield { type: "tool_use_input_delta", id, delta: event.delta.partial_json };
					}
				}

				if (event.type === "content_block_stop") {
					const id = toolIdByIndex.get(event.index);
					if (id) yield { type: "tool_use_end", id };
				}

				if (event.type === "message_delta") {
					stopReason = toStopReason(event.delta.stop_reason);
					outputTokens = event.usage.output_tokens;
				}
			}

			yield {
				type: "message_end",
				stop_reason: stopReason,
				usage: { input_tokens: inputTokens, output_tokens: outputTokens },
			};
		},
	};
}