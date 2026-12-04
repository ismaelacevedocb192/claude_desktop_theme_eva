import { atom, read, update } from 'claude-code'
import type { Register, SessionRateLimit, ThemeSetArgs } from 'claude-code'

import type { Magi } from '../types'

import { makeColors } from './make-colors.js'

// Evangelion Unit-01: armadura púrpura, neón verde, ojos naranja, fondo negro.
const { theme, problems } = makeColors({
  label: 'EVA-01',
  roles: { accent: '#9bff1f', danger: '#ff4b3a', success: '#7dff3a', warning: '#ff8a1f', pro: '#a974ff' },
  only: 'dark',
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0d0a14',
        'surface-1': '#171024',
        'surface-2': '#20162f',
        'surface-3': '#271a3a',
        'text-primary': '#efe9fb',
        'text-secondary': '#c9bde6',
        'text-muted': '#a496c7',
      },
    },
    git: { added: '#7dff3a', removed: '#ff4b3a', modified: '#ff8a1f', merged: '#a974ff' },
  },
})

const inputs = theme.inputs as unknown as Record<'dark', Record<string, string>>
Object.assign(inputs.dark, {
  'bg-user-message': '#3b2266',
  'text-user-message': '#f3edff',
  'bg-assistant-message': '#171024',
  'text-assistant-message': '#efe9fb',
})

// Bordes: verde en tus mensajes, naranja en las respuestas.
const hex = (cx: number, cy: number) =>
  ([[-62, 0], [-31, -53.7], [31, -53.7], [62, 0], [31, 53.7], [-31, 53.7]] as const).map(([x, y]) => `${cx + x},${cy + y}`).join(' ')

const node = (cx: number, cy: number, num: string, name: string, label: string, p: number | null, sub: string) => {
  const lv = level(p)
  const pct = p === null ? '--' : `${Math.round(p)}%`
  return `<g>
<polygon class="ring d${num}" points="${hex(cx, cy)}" fill="none" stroke="${lv.color}" stroke-width="3" stroke-linejoin="round"/>
<polygon class="edge d${num}" points="${hex(cx, cy)}" fill="${lv.color}" fill-opacity="0.12" stroke="${lv.color}" stroke-width="2.5" stroke-linejoin="round"/>
<polygon points="${hex(cx, cy)}" fill="none" stroke="${lv.color}" stroke-opacity="0.35" stroke-width="1" transform="translate(${cx} ${cy}) scale(0.86) translate(${-cx} ${-cy})"/>
<text x="${cx}" y="${cy - 30}" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="bold" fill="#ff8a1f">${name}·${num}</text>
<text x="${cx}" y="${cy - 19}" text-anchor="middle" font-family="monospace" font-size="7" fill="#a974ff">${label}</text>
<text x="${cx}" y="${cy + 8}" text-anchor="middle" font-family="monospace" font-size="25" font-weight="bold" fill="${lv.color}">${pct}</text>
<text class="blink" x="${cx}" y="${cy + 22}" text-anchor="middle" font-family="monospace" font-size="9" font-weight="bold" fill="${lv.color}">${lv.word}</text>
<text x="${cx}" y="${cy + 34}" text-anchor="middle" font-family="monospace" font-size="7.5" fill="#c9bde6">${sub}</text>
</g>`
}

// Fondo: panal NERV + pantalla MAGI en vivo al centro, tenue para dejar leer lo de encima.
const bands = Array.from({ length: 16 }, (_, i) =>
  `<rect class="band" x="${i * 100}" width="101" height="900" fill="url(#h)" style="animation-delay:-${(i * 0.15).toFixed(2)}s"/>`,
).join('\n')

const scene = (m: Magi) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
<style>
.hx{stroke:#ff8a1f;opacity:.55}
.band{animation:wave 2.4s ease-in-out infinite}
.scan{fill:#9bff1f;opacity:.06;animation:sweep 14s linear infinite}
.blink{animation:b 2.4s ease-in-out infinite}
.edge{animation:edge 2.4s ease-in-out infinite}
.ring{transform-box:fill-box;transform-origin:50% 50%;animation:ring 2.4s ease-out infinite}
@keyframes edge{0%,100%{stroke-width:2;stroke-opacity:.55;fill-opacity:.08}15%{stroke-width:8;stroke-opacity:1;fill-opacity:.38}30%{stroke-width:3;stroke-opacity:.7;fill-opacity:.14}45%{stroke-width:9;stroke-opacity:1;fill-opacity:.45}70%{stroke-width:3;stroke-opacity:.65;fill-opacity:.1}}
@keyframes ring{0%{transform:scale(1);opacity:.75}60%,100%{transform:scale(1.28);opacity:0}}
.d1{animation-delay:0s}
.d2{animation-delay:-0.8s}
.d3{animation-delay:-1.6s}
@keyframes wave{0%,100%{opacity:.12}15%{opacity:.4}30%{opacity:.2}45%{opacity:.5}70%{opacity:.14}}
@keyframes sweep{0%{transform:translateY(-120px)}100%{transform:translateY(960px)}}
@keyframes b{0%,100%{opacity:1}50%{opacity:.45}}
</style>
<defs><pattern id="h" width="84" height="48.5" patternUnits="userSpaceOnUse"><path class="hx" fill="none" stroke-width="1.2" d="M0 24.25L14 0H42L56 24.25L42 48.5H14ZM56 24.25H84"/></pattern></defs>
<rect width="1600" height="900" fill="#0d0a14"/>
${bands}
<g opacity="0.42" transform="translate(440 90) scale(2.4)">
<text x="150" y="14" text-anchor="middle" font-family="monospace" font-size="11" font-weight="bold" fill="#ff8a1f" letter-spacing="4">MAGI SYSTEM</text>
<line x1="20" y1="20" x2="280" y2="20" stroke="#ff8a1f" stroke-opacity="0.5"/>
${node(150, 82, '1', 'MELCHIOR', 'LÍMITE HORAS · 5H', m.five, 'RESET ' + left(m.fiveReset))}
${node(84, 196, '2', 'BALTHASAR', 'LÍMITE SEMANA · 7D', m.week, 'RESET ' + left(m.weekReset))}
${node(216, 196, '3', 'CASPER', 'COMPACTACIÓN', m.ctxPercent, `${k(m.ctxTokens)}/${k(m.ctxWindow)} tok`)}
<line x1="20" y1="274" x2="280" y2="274" stroke="#ff8a1f" stroke-opacity="0.5"/>
<text x="150" y="288" text-anchor="middle" font-family="monospace" font-size="8" fill="#9bff1f" letter-spacing="2">${(m.ctxPercent ?? 0) >= 80 ? 'COMPACTACIÓN INMINENTE' : 'CÓDIGO 473 · PRIORIDAD A'}</text>
</g>
<rect class="scan" width="1600" height="120"/>
</svg>`

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'nerv-hex', glass: { blur: 0, tint: '#0d0a14', opacity: 0.45 } },
  style: {
    UserMessage: { backgroundColor: '#3b2266b0', color: '#f3edff', radius: 6, borderColor: '#5fbf00', borderWidth: 1, paddingX: 14, paddingY: 10 },
    AssistantMessage: { backgroundColor: '#0d0a1499', color: '#efe9fb', radius: 6, borderColor: '#ff8a1f', borderWidth: 1, paddingX: 14, paddingY: 10 },
  },
}


const EMPTY: Magi = { five: null, fiveReset: null, week: null, weekReset: null, ctxPercent: null, ctxTokens: null, ctxWindow: null }
const magi = atom({ plugin: 'eva-01', key: 'magi' } as const, EMPTY, { shape: 'magi-1' })

const GREEN = '#9bff1f'
const ORANGE = '#ff8a1f'
const RED = '#ff4b3a'
const PURPLE = '#a974ff'

const pick = (rl: SessionRateLimit[], kind: string) => rl.find(r => r.kind === kind)

const level = (p: number | null) =>
  p === null ? { color: PURPLE, word: 'SIN DATOS' } : p >= 90 ? { color: RED, word: 'RECHAZADO' } : p >= 70 ? { color: ORANGE, word: 'ALERTA' } : { color: GREEN, word: 'APROBADO' }

const bar = (p: number | null, w = 16) => {
  const n = p === null ? 0 : Math.max(0, Math.min(w, Math.round((p / 100) * w)))
  return '█'.repeat(n) + '░'.repeat(w - n)
}

const left = (iso: string | null) => {
  if (iso === null) return '--'
  const m = Math.max(0, Math.round((Date.parse(iso) - Date.now()) / 60000))
  return m >= 1440 ? `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h` : `${Math.floor(m / 60)}h ${m % 60}m`
}

const k = (n: number | null) => (n === null ? '--' : n >= 1000 ? `${Math.round(n / 1000)}k` : String(n))

const toMagi = (u: { rateLimits: SessionRateLimit[]; context: { percent?: number; tokens?: number; window: number } }): Magi => {
  const five = pick(u.rateLimits, 'five_hour')
  const week = pick(u.rateLimits, 'seven_day')
  return {
    five: five?.percentUsed ?? null,
    fiveReset: five?.resetsAt ?? null,
    week: week?.percentUsed ?? null,
    weekReset: week?.resetsAt ?? null,
    ctxPercent: u.context.percent ?? null,
    ctxTokens: u.context.tokens ?? null,
    ctxWindow: u.context.window,
  }
}

export const register: Register = on => {
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const { Svg } = $.ui.resolve(e)
    const m = await read($, magi)
    return <Svg source={scene(m)} alt="Pantalla MAGI de NERV: límites de uso y compactación" />
  })

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) $.ui.toast(unpainted)
    try {
      const set = await $.theme.set(LOOK)
      if (!set.isDrawn) $.ui.status(set.reason)
    } catch {
      await $.theme.set({ colors: theme, overrideColorScheme: 'dark' })
    }
    try {
      const usage = await $.session.usage()
      await update($, magi, () => toMagi(usage))
    } catch {
      // sin lecturas todavía: el panel muestra SIN DATOS
    }
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await update($, magi, () => toMagi(e))
    return next(e)
  })
}
