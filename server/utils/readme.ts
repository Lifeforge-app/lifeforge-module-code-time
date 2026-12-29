import { eq } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import { type BuiltModuleSchema } from '@lifeforge/drizzle'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'

import type { CodeTimeSchema } from '../forge'
import { dailyEntries } from '../schema.drizzle'
import getStatistics from './statistics'

dayjs.extend(duration)

type CodeTimeDb = PostgresJsDatabase<BuiltModuleSchema<CodeTimeSchema>>

const DEFAULT_THEME_COLOR = '#a9d066'

const THEME_COLOR_HEX: Record<string, string> = {
  red: '#f44336',
  pink: '#e91e63',
  purple: '#9c27b0',
  deepPurple: '#673ab7',
  indigo: '#3f51b5',
  blue: '#2196f3',
  lightBlue: '#03a9f4',
  cyan: '#00bcd4',
  teal: '#009688',
  green: '#4caf50',
  lightGreen: '#8bc34a',
  lime: '#cddc39',
  yellow: '#ffeb3b',
  amber: '#ffc107',
  orange: '#ff9800',
  deepOrange: '#ff5722',
  brown: '#795548',
  grey: '#9e9e9e'
}

const BG_THEMES: Record<string, Record<number, string>> = {
  slate: {
    50: 'rgb(248 250 252)',
    100: 'rgb(241 245 249)',
    200: 'rgb(226 232 240)',
    300: 'rgb(203 213 225)',
    400: 'rgb(148 163 184)',
    500: 'rgb(100 116 139)',
    600: 'rgb(71 85 105)',
    700: 'rgb(51 65 85)',
    800: 'rgb(30 41 59)',
    900: 'rgb(15 23 42)',
    950: 'rgb(2 6 23)'
  },
  gray: {
    50: 'rgb(249 250 251)',
    100: 'rgb(243 244 246)',
    200: 'rgb(229 231 235)',
    300: 'rgb(209 213 219)',
    400: 'rgb(156 163 175)',
    500: 'rgb(107 114 128)',
    600: 'rgb(75 85 99)',
    700: 'rgb(55 65 81)',
    800: 'rgb(31 41 55)',
    900: 'rgb(17 24 39)',
    950: 'rgb(3 7 18)'
  },
  zinc: {
    50: 'rgb(250 250 250)',
    100: 'rgb(244 244 245)',
    200: 'rgb(228 228 231)',
    300: 'rgb(212 212 216)',
    400: 'rgb(161 161 170)',
    500: 'rgb(113 113 122)',
    600: 'rgb(82 82 91)',
    700: 'rgb(63 63 70)',
    800: 'rgb(39 39 42)',
    900: 'rgb(24 24 27)',
    950: 'rgb(9 9 11)'
  },
  neutral: {
    50: 'rgb(250 250 250)',
    100: 'rgb(245 245 245)',
    200: 'rgb(229 229 229)',
    300: 'rgb(212 212 212)',
    400: 'rgb(163 163 163)',
    500: 'rgb(115 115 115)',
    600: 'rgb(82 82 82)',
    700: 'rgb(64 64 64)',
    800: 'rgb(38 38 38)',
    900: 'rgb(23 23 23)',
    950: 'rgb(10 10 10)'
  },
  stone: {
    50: 'rgb(250 250 249)',
    100: 'rgb(245 245 244)',
    200: 'rgb(231 229 228)',
    300: 'rgb(214 211 209)',
    400: 'rgb(168 162 158)',
    500: 'rgb(120 113 108)',
    600: 'rgb(87 83 78)',
    700: 'rgb(68 64 60)',
    800: 'rgb(41 37 36)',
    900: 'rgb(28 25 23)',
    950: 'rgb(12 10 9)'
  },
  mauve: {
    50: 'oklch(98.5% 0 0)',
    100: 'oklch(96% 0.003 325.6)',
    200: 'oklch(92.2% 0.005 325.62)',
    300: 'oklch(86.5% 0.012 325.68)',
    400: 'oklch(71.1% 0.019 323.02)',
    500: 'oklch(54.2% 0.034 322.5)',
    600: 'oklch(43.5% 0.029 321.78)',
    700: 'oklch(36.4% 0.029 323.89)',
    800: 'oklch(26.3% 0.024 320.12)',
    900: 'oklch(21.2% 0.019 322.12)',
    950: 'oklch(14.5% 0.008 326)'
  },
  olive: {
    50: 'oklch(98.8% 0.003 106.5)',
    100: 'oklch(96.6% 0.005 106.5)',
    200: 'oklch(93% 0.007 106.5)',
    300: 'oklch(88% 0.011 106.6)',
    400: 'oklch(73.7% 0.021 106.9)',
    500: 'oklch(58% 0.031 107.3)',
    600: 'oklch(46.6% 0.025 107.3)',
    700: 'oklch(39.4% 0.023 107.4)',
    800: 'oklch(28.6% 0.016 107.4)',
    900: 'oklch(22.8% 0.013 107.4)',
    950: 'oklch(15.3% 0.006 107.1)'
  },
  mist: {
    50: 'oklch(98.7% 0.002 197.1)',
    100: 'oklch(96.3% 0.002 197.1)',
    200: 'oklch(92.5% 0.005 214.3)',
    300: 'oklch(87.2% 0.007 219.6)',
    400: 'oklch(72.3% 0.014 214.4)',
    500: 'oklch(56% 0.021 213.5)',
    600: 'oklch(45% 0.017 213.2)',
    700: 'oklch(37.8% 0.015 216)',
    800: 'oklch(27.5% 0.011 216.9)',
    900: 'oklch(21.8% 0.008 223.9)',
    950: 'oklch(14.8% 0.004 228.8)'
  },
  taupe: {
    50: 'oklch(98.6% 0.002 67.8)',
    100: 'oklch(96% 0.002 17.2)',
    200: 'oklch(92.2% 0.005 34.3)',
    300: 'oklch(86.8% 0.007 39.5)',
    400: 'oklch(71.4% 0.014 41.2)',
    500: 'oklch(54.7% 0.021 43.1)',
    600: 'oklch(43.8% 0.017 39.3)',
    700: 'oklch(36.7% 0.016 35.7)',
    800: 'oklch(26.8% 0.011 36.5)',
    900: 'oklch(21.4% 0.009 43.1)',
    950: 'oklch(14.7% 0.004 49.3)'
  }
}

interface ReadmeUser {
  theme?: string | null
  color?: string | null
  bgTemp?: string | null
  fontFamily?: string | null
}

interface ReadmeCustomFont {
  family: string
  weight: number
  file: string
}

function toCamelCase(value: string): string {
  return value.replace(/-([a-z])/g, (_, letter: string) =>
    letter.toUpperCase()
  )
}

function normalizeHex(hex: string): string {
  const value = hex.trim()

  if (/^#[0-9a-fA-F]{3}$/.test(value)) {
    return `#${value
      .slice(1)
      .split('')
      .map(char => char + char)
      .join('')}`
  }

  if (/^#[0-9a-fA-F]{6}$/.test(value)) {
    return value
  }

  return DEFAULT_THEME_COLOR
}

function mixWithWhite(hex: string, weight: number): string {
  const value = normalizeHex(hex)
  const r = parseInt(value.slice(1, 3), 16)
  const g = parseInt(value.slice(3, 5), 16)
  const b = parseInt(value.slice(5, 7), 16)

  const mix = (channel: number) =>
    Math.round(channel + (255 - channel) * weight)

  return `rgb(${mix(r)} ${mix(g)} ${mix(b)})`
}

function mixWithBlack(hex: string, weight: number): string {
  const value = normalizeHex(hex)
  const r = parseInt(value.slice(1, 3), 16)
  const g = parseInt(value.slice(3, 5), 16)
  const b = parseInt(value.slice(5, 7), 16)

  const mix = (channel: number) => Math.round(channel * (1 - weight))

  return `rgb(${mix(r)} ${mix(g)} ${mix(b)})`
}

function createPaletteFromHex(hex: string): Record<number, string> {
  return {
    50: mixWithWhite(hex, 0.92),
    100: mixWithWhite(hex, 0.84),
    200: mixWithWhite(hex, 0.68),
    300: mixWithWhite(hex, 0.48),
    400: mixWithWhite(hex, 0.28),
    500: normalizeHex(hex),
    600: mixWithBlack(hex, 0.18),
    700: mixWithBlack(hex, 0.32),
    800: mixWithBlack(hex, 0.48),
    900: mixWithBlack(hex, 0.62),
    950: mixWithBlack(hex, 0.76)
  }
}

function resolveThemeColor(color?: string | null): string {
  if (!color) {
    return DEFAULT_THEME_COLOR
  }

  if (color.startsWith('#')) {
    return normalizeHex(color)
  }

  const key = toCamelCase(color.replace(/^theme-/, ''))

  return THEME_COLOR_HEX[key] ?? DEFAULT_THEME_COLOR
}

function resolveBgPalette(bgTemp?: string | null): Record<number, string> {
  if (!bgTemp) {
    return BG_THEMES.neutral!
  }

  const normalized = bgTemp.replace(/^bg-/, '')

  if (normalized.startsWith('#')) {
    return createPaletteFromHex(normalized)
  }

  return BG_THEMES[normalized] ?? BG_THEMES.neutral!
}

export default async function getReadmeHTML(db: CodeTimeDb) {
  const statistics = await getStatistics(db)

  const today = dayjs().format('YYYY-MM-DD')

  const [todayData] = await db
    .select()
    .from(dailyEntries)
    .where(eq(dailyEntries.date, today))
    .limit(1)

  const todayTime = todayData ? todayData.total_minutes : 0

  const userQuery = (
    db as unknown as {
      query: {
        users?: {
          findFirst: () => Promise<ReadmeUser | undefined>
        }
      }
    }
  ).query.users
  const user = userQuery ? await userQuery.findFirst() : undefined

  const isDark = user?.theme !== 'light'
  const bgPalette = resolveBgPalette(user?.bgTemp)
  const themeColor = resolveThemeColor(user?.color)

  const pageBackground = isDark
    ? `color-mix(in srgb, ${bgPalette[900]} 50%, #09090b)`
    : `color-mix(in srgb, ${bgPalette[200]} 50%, #ffffff)`
  const surfaceColor = isDark ? bgPalette[900] : bgPalette[50]
  const textColor = isDark ? bgPalette[50] : bgPalette[800]
  const mutedColor = isDark ? bgPalette[400] : bgPalette[500]
  const subtleColor = isDark ? bgPalette[500] : bgPalette[600]
  const borderColor = isDark ? bgPalette[800] : bgPalette[200]

  const rawFontFamily = user?.fontFamily || 'Onest'
  let fontName = rawFontFamily
  let fontLink = ''
  let fontFaceCss = ''
  let useGoogleFont = true

  if (rawFontFamily.startsWith('custom:')) {
    const fontId = rawFontFamily.slice('custom:'.length)
    const customFontQuery = (
      db as unknown as {
        query: {
          fontsFontFamilyUpload?: {
            findFirst: (options: {
              where: { id: string }
            }) => Promise<ReadmeCustomFont | undefined>
          }
        }
      }
    ).query.fontsFontFamilyUpload
    const customFont = customFontQuery
      ? await customFontQuery.findFirst({ where: { id: fontId } })
      : undefined

    if (customFont) {
      const apiHost = (
        process.env.VITE_API_HOST ||
        `http://localhost:${process.env.PORT ?? 3636}`
      ).replace(/\/$/, '')
      const fontUrl = `${apiHost}/files/get?key=${encodeURIComponent(
        customFont.file
      )}`

      try {
        const fontResponse = await fetch(fontUrl)

        if (fontResponse.ok) {
          const fontBuffer = Buffer.from(await fontResponse.arrayBuffer())
          const fontMime =
            fontResponse.headers.get('content-type') || 'font/woff2'

          fontName = customFont.family
          useGoogleFont = false
          fontFaceCss = `@font-face {
            font-family: "${customFont.family.replace(/"/g, '\\"')}";
            src: url('data:${fontMime};base64,${fontBuffer.toString('base64')}');
            font-weight: ${customFont.weight};
            font-style: normal;
            font-display: swap;
          }`
        } else {
          fontName = 'Onest'
        }
      } catch {
        fontName = 'Onest'
      }
    } else {
      fontName = 'Onest'
    }
  }

  if (useGoogleFont) {
    const familyName = fontName.replace(/^["']|["']$/g, '')

    fontName = familyName
    fontLink = `<link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(
      familyName
    ).replace(/%20/g, '+')}&display=swap" rel="stylesheet" />`
  }

  const safeFontName = fontName.replace(/"/g, '\\"')

  const formatDuration = (minutes: number) => {
    const value = dayjs.duration(minutes, 'minutes')

    return `${Math.floor(value.asHours())}<span class="stat-value__unit">h</span> ${Math.floor(
      value.asMinutes() % 60
    )}<span class="stat-value__unit">m</span>`
  }

  return `
      <!DOCTYPE html>
  <html>

  <head>
    ${fontLink}
    <style>
      ${fontFaceCss}

      *, ::before, ::after {
        box-sizing: border-box;
        border: 0 solid;
        margin: 0;
        padding: 0;
      }

      :root {
        --bg: ${pageBackground};
        --surface: ${surfaceColor};
        --text: ${textColor};
        --text-muted: ${mutedColor};
        --text-subtle: ${subtleColor};
        --border: ${borderColor};
        --theme-color: ${themeColor};
      }

      body {
        font-family: "${safeFontName}", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        -webkit-font-smoothing: antialiased;
      }

      .report {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100vh;
        height: 100dvh;
        padding: 1rem;
        color: var(--text);
        background-color: var(--bg);
        border: 2px solid var(--theme-color);
      }

      .report-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        padding: 0.5rem;
        border-bottom: 2px solid var(--border);
      }

      .report-header__brand {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .report-header__icon {
        color: var(--theme-color);
      }

      .report-header__title {
        font-size: 1.125rem;
        font-weight: 600;
      }

      .report-header__credit {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        font-size: 0.875rem;
        font-weight: 500;
        letter-spacing: 0.05em;
      }

      .report-header__credit-label {
        color: var(--text-muted);
      }

      .report-header__credit-icon,
      .report-header__credit-dot {
        color: var(--theme-color);
      }

      .report-body {
        display: flex;
        flex: 1 1 0%;
        flex-direction: column;
        gap: 0.5rem;
        width: 100%;
        margin-top: 1rem;
      }

      .stat-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        padding: 0.5rem;
        background-color: var(--surface);
        border-radius: 0.25rem;
      }

      .stat-card--featured {
        border: 2px solid var(--theme-color);
      }

      .stat-card--featured .stat-card__label {
        color: var(--theme-color);
      }

      .stat-card--accent {
        border: 2px solid var(--theme-color);
        color: var(--theme-color);
      }

      .stat-card--accent .stat-value__unit {
        color: var(--theme-color);
      }

      .stat-card__label {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-weight: 500;
      }

      .stat-card__label--muted {
        color: var(--text-muted);
      }

      .stat-value {
        font-size: 1.5rem;
        font-weight: 600;
        letter-spacing: 0.05em;
      }

      .stat-value__unit {
        font-size: 1.25rem;
        color: var(--text-subtle);
      }

      .stat-value__unit--spaced {
        margin-left: 0.25rem;
      }

      .stat-row {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .stat-row .stat-card {
        flex: 1 1 0%;
      }

      .report-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 1rem;
        padding: 0.5rem;
        font-size: 0.875rem;
        color: var(--text-muted);
        border-top: 2px solid var(--border);
      }

      .report-footer__timestamp {
        padding-left: 0.25rem;
        font-weight: 500;
        color: var(--text);
      }
    </style>
  </head>

  <body>
    <div class="report">
      <header class="report-header">
        <div class="report-header__brand">
          <svg class="report-header__icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
            <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="m7 8l-4 4l4 4m10-8l4 4l-4 4M14 4l-4 16" />
          </svg>
          <h1 class="report-header__title">Code Time Statistics</h1>
        </div>
        <div class="report-header__credit">
          <span class="report-header__credit-label">powered by</span>
          <svg class="report-header__credit-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24">
            <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="m11.414 10l-7.383 7.418a2.09 2.09 0 0 0 0 2.967a2.11 2.11 0 0 0 2.976 0L14.414 13m3.707 2.293l2.586-2.586a1 1 0 0 0 0-1.414l-7.586-7.586a1 1 0 0 0-1.414 0L9.121 6.293a1 1 0 0 0 0 1.414l7.586 7.586a1 1 0 0 0 1.414 0" />
          </svg>
          <span>Lifeforge<span class="report-header__credit-dot">.</span></span>
        </div>
      </header>
      <main class="report-body">
        <div class="stat-card stat-card--featured">
          <div class="stat-card__label">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
              <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0m9 0l3 2m-3-7v5" />
            </svg>
            Total Time Spent
          </div>
          <div class="stat-value">${formatDuration(statistics['Total time spent'])}</div>
        </div>
        <div class="stat-card stat-card--accent">
          <div class="stat-card__label">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
              <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M3 12a9 9 0 0 0 5.998 8.485M21 12a9 9 0 1 0-18 0m9-5v5m0 3h2a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h2m3-6v2a1 1 0 0 0 1 1h1m1-3v6" />
            </svg>
            Time Spent Today
          </div>
          <div class="stat-value">${formatDuration(todayTime)}</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__label stat-card__label--muted">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
              <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
                <path
                  d="M3 14c.83.642 2.077 1.017 3.5 1c1.423.017 2.67-.358 3.5-1s2.077-1.017 3.5-1c1.423-.017 2.67.358 3.5 1M8 3a2.4 2.4 0 0 0-1 2a2.4 2.4 0 0 0 1 2m4-4a2.4 2.4 0 0 0-1 2a2.4 2.4 0 0 0 1 2" />
                <path d="M3 10h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z" />
                <path d="M16.746 16.726a3 3 0 1 0 .252-5.555" />
              </g>
            </svg>
            Most Time Spent per Day
          </div>
          <div class="stat-value">${formatDuration(statistics['Most time spent'])}</div>
        </div>
        <div class="stat-card">
          <div class="stat-card__label stat-card__label--muted">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
              <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
                <path d="M5 13a7 7 0 1 0 14 0a7 7 0 0 0-14 0m2-9L4.25 6M17 4l2.75 2" />
                <path d="M8 13h1l2 3l2-6l2 3h1" />
              </g>
            </svg>
            Average Time Spent per Day
          </div>
          <div class="stat-value">${formatDuration(statistics['Average time spent'])}</div>
        </div>
        <div class="stat-row">
          <div class="stat-card">
            <div class="stat-card__label stat-card__label--muted">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
                  <path d="M10 2c0-.88 1.056-1.331 1.692-.722c1.958 1.876 3.096 5.995 1.75 9.12l-.08.174l.012.003c.625.133 1.203-.43 2.303-2.173l.14-.224a1 1 0 0 1 1.582-.153C18.733 9.46 20 12.402 20 14.295C20 18.56 16.409 22 12 22s-8-3.44-8-7.706c0-2.252 1.022-4.716 2.632-6.301l.605-.589c.241-.236.434-.43.618-.624C9.285 5.268 10 3.856 10 2" />
                </g>
              </svg>
              Current Streak
            </div>
            <div class="stat-value">${statistics['Current streak']}<span class="stat-value__unit stat-value__unit--spaced">days</span></div>
          </div>
          <div class="stat-card">
            <div class="stat-card__label stat-card__label--muted">
              <svg class="report-header__icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                <path fill="currentColor"
                  d="M10 2c0-.88 1.056-1.331 1.692-.722c1.958 1.876 3.096 5.995 1.75 9.12l-.08.174l.012.003c.625.133 1.203-.43 2.303-2.173l.14-.224a1 1 0 0 1 1.582-.153C18.733 9.46 20 12.402 20 14.295C20 18.56 16.409 22 12 22s-8-3.44-8-7.706c0-2.252 1.022-4.716 2.632-6.301l.605-.589c.241-.236.434-.43.618-.624C9.285 5.268 10 3.856 10 2" />
              </svg>
              Longest Streak
            </div>
            <div class="stat-value">${Math.max(
              statistics['Longest streak'],
              statistics['Current streak']
            )}<span class="stat-value__unit stat-value__unit--spaced">days</span></div>
          </div>
        </div>
      </main>
      <footer class="report-footer">
        <p>[Computer Generated Report]</p>
        <p>Last updated: <span class="report-footer__timestamp">${dayjs().format(
          'YYYY-MM-DD HH:mm:ss'
        )}</span></p>
      </footer>
    </div>
  </body>

  </html>
    `
}
