import type { UIMessage } from 'ai'

export type ChatDataParts = {
  sources: { id: string; title: string }[]
}

export type PortfolioUIMessage = UIMessage<never, ChatDataParts>
