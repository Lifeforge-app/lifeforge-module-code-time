import { Resvg } from '@resvg/resvg-js'
import { eq } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import { type BuiltModuleSchema } from '@lifeforge/drizzle'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { decompress } from 'wawoff2'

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

const fontBufferCache = new Map<string, Buffer>()
const googleFontCache = new Map<string, Promise<Buffer[]>>()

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

interface ResolvedFont {
  family: string
  buffers: Buffer[]
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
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

function parseRgb(color: string): [number, number, number] | null {
  const hex = color.trim()

  if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
    return [
      parseInt(hex.slice(1, 3), 16),
      parseInt(hex.slice(3, 5), 16),
      parseInt(hex.slice(5, 7), 16)
    ]
  }

  const match = hex.match(
    /^rgb\(\s*(\d+)\s*[,\s]\s*(\d+)\s*[,\s]\s*(\d+)\s*\)$/i
  )

  if (match) {
    return [Number(match[1]), Number(match[2]), Number(match[3])]
  }

  return null
}

function blendColors(base: string, accent: string, weight: number): string {
  const baseRgb = parseRgb(base)
  const accentRgb = parseRgb(accent)

  if (!baseRgb || !accentRgb) {
    return base
  }

  const mix = (index: number) =>
    Math.round(baseRgb[index]! * (1 - weight) + accentRgb[index]! * weight)

  return `rgb(${mix(0)} ${mix(1)} ${mix(2)})`
}

async function loadGoogleFontBuffers(family: string): Promise<Buffer[]> {
  const cacheKey = family

  const cached = googleFontCache.get(cacheKey)

  if (cached) {
    return cached
  }

  const load = (async () => {
    const encoded = encodeURIComponent(family).replace(/%20/g, '+')

    const fetchCss = async (query: string) =>
      fetch(`https://fonts.googleapis.com/css2?family=${query}`, {
        headers: {
          'User-Agent': 'Mozilla/4.0'
        }
      })

    let cssResponse = await fetchCss(`${encoded}:wght@400;500;600;700`)

    if (!cssResponse.ok) {
      cssResponse = await fetchCss(encoded)
    }

    if (!cssResponse.ok) {
      return []
    }

    const css = await cssResponse.text()
    const urls = [
      ...new Set(
        [...css.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)]
          .map(match => match[1])
          .filter((url): url is string => Boolean(url))
      )
    ].slice(0, 4)

    const buffers: Buffer[] = []

    for (const url of urls) {
      const response = await fetch(url)

      if (response.ok) {
        buffers.push(Buffer.from(await response.arrayBuffer()))
      }
    }

    return buffers
  })()
    .then(result => {
      if (result.length === 0) {
        googleFontCache.delete(cacheKey)
      }

      return result
    })
    .catch(error => {
      googleFontCache.delete(cacheKey)

      throw error
    })

  googleFontCache.set(cacheKey, load)

  return load
}

async function loadCustomFontBuffers(
  db: CodeTimeDb,
  fontId: string
): Promise<ResolvedFont | null> {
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

  if (!customFont) {
    return null
  }

  const cacheKey = customFont.file

  let buffer = fontBufferCache.get(cacheKey)

  if (!buffer) {
    try {
      const apiHost = (
        process.env.VITE_API_HOST ||
        `http://localhost:${process.env.PORT ?? 3636}`
      ).replace(/\/$/, '')
      const response = await fetch(
        `${apiHost}/files/get?key=${encodeURIComponent(customFont.file)}`
      )

      if (!response.ok) {
        return null
      }

      let fontBuffer = Buffer.from(await response.arrayBuffer())

      if (fontBuffer.subarray(0, 4).toString('ascii') === 'wOF2') {
        fontBuffer = Buffer.from(await decompress(fontBuffer))
      }

      buffer = fontBuffer
      fontBufferCache.set(cacheKey, buffer)
    } catch {
      return null
    }
  }

  return {
    family: customFont.family,
    buffers: [buffer]
  }
}

async function resolveFont(
  db: CodeTimeDb,
  rawFontFamily: string
): Promise<ResolvedFont> {
  if (rawFontFamily.startsWith('custom:')) {
    const customFont = await loadCustomFontBuffers(
      db,
      rawFontFamily.slice('custom:'.length)
    )

    if (customFont) {
      return customFont
    }

    return { family: 'Onest', buffers: await loadGoogleFontBuffers('Onest') }
  }

  const family = rawFontFamily.replace(/^["']|["']$/g, '') || 'Onest'

  try {
    return { family, buffers: await loadGoogleFontBuffers(family) }
  } catch {
    return { family, buffers: [] }
  }
}

function renderIcon({
  x,
  y,
  size,
  color,
  content,
  filled = false
}: {
  x: number
  y: number
  size: number
  color: string
  content: string
  filled?: boolean
}) {
  const scale = size / 24

  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${
    filled ? color : 'none'
  }" stroke="${
    filled ? 'none' : color
  }" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${content}</g>`
}

const STAT_HEIGHT = 42
const STAT_GAP = 8

const README_CACHE_TTL = 60 * 60 * 1000

let readmeCache: {
  promise: Promise<Buffer>
  expiresAt: number
} | null = null

async function buildReadmeImage(db: CodeTimeDb): Promise<Buffer> {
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
    ? blendColors(bgPalette[900]!, '#09090b', 0.5)
    : blendColors(bgPalette[200]!, '#ffffff', 0.5)
  const surfaceColor = isDark ? bgPalette[900]! : bgPalette[50]!
  const textColor = isDark ? bgPalette[50]! : bgPalette[800]!
  const mutedColor = isDark ? bgPalette[400]! : bgPalette[500]!
  const subtleColor = isDark ? bgPalette[500]! : bgPalette[600]!
  const borderColor = isDark ? bgPalette[800]! : bgPalette[200]!

  const font = await resolveFont(db, user?.fontFamily || 'Onest')
  const fontFamily = `${escapeXml(font.family)}, sans-serif`

  const fontsDir = await fs.mkdtemp(
    path.join(os.tmpdir(), 'lifeforge-code-time-readme-')
  )

  try {
    const fontFiles: string[] = []

    await Promise.all(
      font.buffers.map(async (fontBuffer, index) => {
        const fontPath = path.join(fontsDir, `font-${index}.ttf`)

        await fs.writeFile(fontPath, fontBuffer)
        fontFiles.push(fontPath)
      })
    )

    const measureTextWidth = (text: string, fontSize: number) => {
      const measureSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="100"><text x="0" y="50" font-family="${fontFamily}" font-size="${fontSize}" font-weight="500" letter-spacing="0.7">${escapeXml(
        text
      )}</text></svg>`

      try {
        const resvg = new Resvg(measureSvg, {
          font: {
            fontFiles,
            loadSystemFonts: fontFiles.length === 0,
            defaultFontFamily: font.family
          }
        })

        return resvg.getBBox()?.width ?? text.length * fontSize * 0.6
      } catch {
        return text.length * fontSize * 0.6
      }
    }

    const formatDuration = (minutes: number, unitColor: string) => {
      const value = dayjs.duration(minutes, 'minutes')

      return `${Math.floor(
        value.asHours()
      )}<tspan font-size="20" fill="${unitColor}">h</tspan> ${Math.floor(
        value.asMinutes() % 60
      )}<tspan font-size="20" fill="${unitColor}">m</tspan>`
    }

    const renderStatCard = ({
      x,
      y,
      width,
      label,
      icon,
      labelColor,
      valueColor,
      valueContent,
      border,
      iconColor,
      iconFilled
    }: {
      x: number
      y: number
      width: number
      label: string
      icon: string
      labelColor: string
      valueColor: string
      valueContent: string
      border?: boolean
      iconColor?: string
      iconFilled?: boolean
    }) =>
      `<rect x="${x + 1}" y="${y + 1}" width="${width - 2}" height="${
        STAT_HEIGHT - 2
      }" rx="4" fill="${surfaceColor}" ${
        border ? `stroke="${themeColor}" stroke-width="2"` : ''
      }/>
      ${renderIcon({
        x: x + 8,
        y: y + 10,
        size: 22,
        color: iconColor ?? labelColor,
        content: icon,
        filled: iconFilled
      })}
      <text x="${
        x + 38
      }" y="${y + 27}" font-family="${fontFamily}" font-size="16" font-weight="500" fill="${labelColor}">${label}</text>
      <text x="${
        x + width - 12
      }" y="${y + 29}" text-anchor="end" font-family="${fontFamily}" font-size="24" font-weight="600" letter-spacing="1.2" fill="${valueColor}">${valueContent}</text>`

    const card1Y = 80
    const card2Y = card1Y + STAT_HEIGHT + STAT_GAP
    const card3Y = card2Y + STAT_HEIGHT + STAT_GAP
    const card4Y = card3Y + STAT_HEIGHT + STAT_GAP
    const card5Y = card4Y + STAT_HEIGHT + STAT_GAP
    const contentX = 16
    const contentWidth = 1048
    const halfCardWidth = (contentWidth - 8) / 2
    const footerLineY = card5Y + STAT_HEIGHT + STAT_GAP
    const footerTextY = footerLineY + 25
    const svgHeight = footerTextY + 27

    const creditRight = 1056
    const creditNameWidth = measureTextWidth('Lifeforge.', 14)
    const creditIconSize = 20
    const creditIconX = creditRight - creditNameWidth - 14 - creditIconSize
    const creditLabelX = creditIconX - 8

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${svgHeight}" viewBox="0 0 1080 ${svgHeight}">
      <rect width="1080" height="${svgHeight}" fill="${pageBackground}" />
      <rect x="1" y="1" width="1078" height="${
        svgHeight - 2
      }" fill="none" stroke="${themeColor}" stroke-width="2" />

      ${renderIcon({
        x: 24,
        y: 28,
        size: 24,
        color: themeColor,
        content:
          '<path d="m7 8l-4 4l4 4m10-8l4 4l-4 4M14 4l-4 16" />'
      })}
      <text x="56" y="44" font-family="${fontFamily}" font-size="18" font-weight="600" fill="${textColor}">Code Time Statistics</text>

      <text x="${creditLabelX}" y="43" text-anchor="end" font-family="${fontFamily}" font-size="14" font-weight="500" letter-spacing="0.7" fill="${mutedColor}">powered by</text>
      ${renderIcon({
        x: creditIconX,
        y: 30,
        size: creditIconSize,
        color: themeColor,
        content:
          '<path d="m11.414 10l-7.383 7.418a2.09 2.09 0 0 0 0 2.967a2.11 2.11 0 0 0 2.976 0L14.414 13m3.707 2.293l2.586-2.586a1 1 0 0 0 0-1.414l-7.586-7.586a1 1 0 0 0-1.414 0L9.121 6.293a1 1 0 0 0 0 1.414l7.586 7.586a1 1 0 0 0 1.414 0" />'
      })}
      <text x="${creditRight}" y="43" text-anchor="end" font-family="${fontFamily}" font-size="14" font-weight="500" letter-spacing="0.7" fill="${textColor}">Lifeforge<tspan fill="${themeColor}">.</tspan></text>

      <line x1="16" y1="64" x2="1064" y2="64" stroke="${borderColor}" stroke-width="2" />

      ${renderStatCard({
        x: contentX,
        y: card1Y,
        width: contentWidth,
        label: 'Total Time Spent',
        icon: '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0m9 0l3 2m-3-7v5" />',
        labelColor: themeColor,
        valueColor: textColor,
        valueContent: formatDuration(
          statistics['Total time spent'],
          subtleColor
        ),
        border: true
      })}

      ${renderStatCard({
        x: contentX,
        y: card2Y,
        width: contentWidth,
        label: 'Time Spent Today',
        icon: '<path d="M3 12a9 9 0 0 0 5.998 8.485M21 12a9 9 0 1 0-18 0m9-5v5m0 3h2a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h2m3-6v2a1 1 0 0 0 1 1h1m1-3v6" />',
        labelColor: themeColor,
        valueColor: themeColor,
        valueContent: formatDuration(todayTime, themeColor),
        border: true
      })}

      ${renderStatCard({
        x: contentX,
        y: card3Y,
        width: contentWidth,
        label: 'Most Time Spent per Day',
        icon: '<path d="M3 14c.83.642 2.077 1.017 3.5 1c1.423.017 2.67-.358 3.5-1s2.077-1.017 3.5-1c1.423-.017 2.67.358 3.5 1M8 3a2.4 2.4 0 0 0-1 2a2.4 2.4 0 0 0 1 2m4-4a2.4 2.4 0 0 0-1 2a2.4 2.4 0 0 0 1 2" /><path d="M3 10h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z" /><path d="M16.746 16.726a3 3 0 1 0 .252-5.555" />',
        labelColor: mutedColor,
        valueColor: textColor,
        valueContent: formatDuration(
          statistics['Most time spent'],
          subtleColor
        )
      })}

      ${renderStatCard({
        x: contentX,
        y: card4Y,
        width: contentWidth,
        label: 'Average Time Spent per Day',
        icon: '<path d="M5 13a7 7 0 1 0 14 0a7 7 0 0 0-14 0m2-9L4.25 6M17 4l2.75 2" /><path d="M8 13h1l2 3l2-6l2 3h1" />',
        labelColor: mutedColor,
        valueColor: textColor,
        valueContent: formatDuration(
          statistics['Average time spent'],
          subtleColor
        )
      })}

      ${renderStatCard({
        x: contentX,
        y: card5Y,
        width: halfCardWidth,
        label: 'Current Streak',
        icon: '<path d="M10 2c0-.88 1.056-1.331 1.692-.722c1.958 1.876 3.096 5.995 1.75 9.12l-.08.174l.012.003c.625.133 1.203-.43 2.303-2.173l.14-.224a1 1 0 0 1 1.582-.153C18.733 9.46 20 12.402 20 14.295C20 18.56 16.409 22 12 22s-8-3.44-8-7.706c0-2.252 1.022-4.716 2.632-6.301l.605-.589c.241-.236.434-.43.618-.624C9.285 5.268 10 3.856 10 2" />',
        labelColor: mutedColor,
        valueColor: textColor,
        valueContent: `${statistics['Current streak']}<tspan dx="4" font-size="20" fill="${subtleColor}">days</tspan>`
      })}

      ${renderStatCard({
        x: contentX + halfCardWidth + 8,
        y: card5Y,
        width: halfCardWidth,
        label: 'Longest Streak',
        icon: '<path d="M10 2c0-.88 1.056-1.331 1.692-.722c1.958 1.876 3.096 5.995 1.75 9.12l-.08.174l.012.003c.625.133 1.203-.43 2.303-2.173l.14-.224a1 1 0 0 1 1.582-.153C18.733 9.46 20 12.402 20 14.295C20 18.56 16.409 22 12 22s-8-3.44-8-7.706c0-2.252 1.022-4.716 2.632-6.301l.605-.589c.241-.236.434-.43.618-.624C9.285 5.268 10 3.856 10 2" />',
        labelColor: mutedColor,
        valueColor: textColor,
        valueContent: `${Math.max(
          statistics['Longest streak'],
          statistics['Current streak']
        )}<tspan dx="4" font-size="20" fill="${subtleColor}">days</tspan>`,
        iconColor: themeColor,
        iconFilled: true
      })}

      <line x1="16" y1="${footerLineY}" x2="1064" y2="${footerLineY}" stroke="${borderColor}" stroke-width="2" />
      <text x="24" y="${footerTextY}" font-family="${fontFamily}" font-size="14" fill="${mutedColor}">[Computer Generated Report]</text>
      <text x="1056" y="${footerTextY}" text-anchor="end" font-family="${fontFamily}" font-size="14" fill="${mutedColor}">Last updated: <tspan fill="${textColor}" font-weight="500">${dayjs().format(
        'YYYY-MM-DD HH:mm:ss'
      )}</tspan></text>
    </svg>`

    const resvg = new Resvg(svg, {
      font: {
        fontFiles,
        loadSystemFonts: fontFiles.length === 0,
        defaultFontFamily: font.family
      },
      fitTo: {
        mode: 'original'
      }
    })

    return resvg.render().asPng()
  } finally {
    await fs.rm(fontsDir, { recursive: true, force: true }).catch(() => {})
  }
}

export async function renderReadmeImage(db: CodeTimeDb): Promise<Buffer> {
  const now = Date.now()

  if (readmeCache && readmeCache.expiresAt > now) {
    return readmeCache.promise
  }

  const promise = buildReadmeImage(db)

  readmeCache = {
    promise,
    expiresAt: now + README_CACHE_TTL
  }

  try {
    return await promise
  } catch (error) {
    if (readmeCache?.promise === promise) {
      readmeCache = null
    }

    throw error
  }
}

export default renderReadmeImage
