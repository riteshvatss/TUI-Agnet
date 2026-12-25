import { createAnthropicProvider } from "./anthropic.js";
import { createGeminiProvider } from "./gemini.js";

import type { ModelInfo, Provider } from "./types.js";


export const MODELS: ModelInfo[] = [

	{
		id: "claude-sonnet-5",
		name: "Claude Sonnet 5",
		provider: "anthropic",
		contextWindow: 1_000_000,
		maxOutputTokens: 128_000,
	},
	{
		id: "claude-haiku-4-5",
		name: "Claude Haiku 4.5",
		provider: "anthropic",
		contextWindow: 200_000,
		maxOutputTokens: 64_000,
	},

	{
		id: "gemini-2.5-pro",
		name: "Gemini 2.5 Pro",
		provider: "gemini",
		contextWindow: 1_048_576,
		maxOutputTokens: 65536,
	},
	{
		id: "gemini-2.5-flash",
		name: "Gemini 2.5 Flash",
		provider: "gemini",
		contextWindow: 1_048_576,
		maxOutputTokens: 65536,
	},
	{
		id: "gemini-2.0-flash",
		name: "Gemini 2.0 Flash",
		provider: "gemini",
		contextWindow: 1_048_576,
		maxOutputTokens: 8192,
	},
	
];

export function createProvider(providerName: string, apiKey: string): Provider {
	switch (providerName) {
		case "anthropic":
			return createAnthropicProvider(apiKey);
		case "gemini":
			return createGeminiProvider(apiKey);
		default:
			throw new Error(`Unknown provider: "${providerName}". Available: anthropic, gemini, groq`);
	}
}

export function getModelInfo(modelId: string): ModelInfo | undefined {
	return MODELS.find((m) => m.id === modelId);
}

export function getProviderModels(providerName: string): ModelInfo[] {
	return MODELS.filter((m) => m.provider === providerName);
}


const DEFAULT_MODELS: Record<string, string> = {
	anthropic: "claude-sonnet-5",
	gemini: "gemini-2.5-flash",
	
};

export function getDefaultModel(providerName: string): string {
	const preferred = DEFAULT_MODELS[providerName];
	if (preferred) return preferred;

	const models = getProviderModels(providerName);
	if (models.length === 0) throw new Error(`No models for provider: ${providerName}`);
	return models[0]!.id;
}