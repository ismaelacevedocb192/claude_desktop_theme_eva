export type Magi = {
  five: number | null
  fiveReset: string | null
  week: number | null
  weekReset: string | null
  ctxPercent: number | null
  ctxTokens: number | null
  ctxWindow: number | null
}

declare module 'claude-code' {
  interface PluginState {
    'eva-01': { magi: Shaped<Magi> }
  }
}
