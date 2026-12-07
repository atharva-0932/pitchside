import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { gateway, type LanguageModel } from "ai"

/**
 * Flash lineup for Coach / Planner.
 * Prefer current Google AI Studio flash models; skip retired 2.5 for new keys.
 */
const FLASH_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-flash-latest",
  "gemini-3.8-flash",
  "gemini-3.7-flash",
] as const

function googleKey() {
  return process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY || ""
}

export function hasAiKey() {
  return Boolean(googleKey() || process.env.AI_GATEWAY_API_KEY)
}

function asGoogle(id: string): LanguageModel {
  const google = createGoogleGenerativeAI({ apiKey: googleKey() })
  return google(id)
}

/** Ordered models for Coach / Planner agent loops. */
export function agentModels(): LanguageModel[] {
  if (googleKey()) {
    return FLASH_MODELS.map(asGoogle)
  }
  if (process.env.AI_GATEWAY_API_KEY) {
    return FLASH_MODELS.map((id) => gateway(`google/${id}`))
  }
  return []
}

/** First available model (Gemini key preferred). */
export function agentModel(): LanguageModel {
  const models = agentModels()
  if (!models.length) return gateway(`google/${FLASH_MODELS[0]}`)
  return models[0]
}

export function isRetryableModelError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  return /high demand|capacity|unavailable|no longer available|503|429|RESOURCE_EXHAUSTED|not found|NOT_FOUND/i.test(
    message,
  )
}

/** Run an agent factory against each model until one succeeds. */
export async function withAgentModel<T>(run: (model: LanguageModel) => Promise<T>): Promise<T> {
  const models = agentModels()
  if (!models.length) throw new Error("No AI model configured")

  let lastError: unknown
  for (const model of models) {
    try {
      return await run(model)
    } catch (error) {
      lastError = error
      if (!isRetryableModelError(error)) throw error
    }
  }
  throw lastError
}
