/* Plays the scenes in a headless browser and encodes them into `images/demo.gif`. */
import ffmpeg from "ffmpeg-static"
import { execFileSync } from "node:child_process"
import { mkdtemp, rm, stat, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { setTimeout as sleep } from "node:timers/promises"
import { chromium } from "playwright-core"
import { createServer } from "vite"

import type { Demo } from "./page.ts"

interface Shot {
  duration: number
  /** Whether the frame is part of a transition. */
  isTransition: boolean
}

const OUTPUT = path.join(import.meta.dirname, "..", "images", "demo.gif")

/** Applies the palette to the frames, whose durations are in hundredths of a second. */
const FILTER = "settb=1/100[frames];[frames][1]paletteuse=dither=none:diff_mode=rectangle"

/** Durations of typed characters in milliseconds, uneven to look natural. */
const TYPING = [60, 70, 90, 60, 70, 80, 60]

const SETTINGS = `{
  "vueSnippets.vbase.styleLang":
    "scss",
  "vueSnippets.vbase.blockOrder": [
    "script",
    "template",
    "style"
  ]
}`

const frames = await mkdtemp(path.join(tmpdir(), "demo-"))
const server = await createServer({ logLevel: "warn", root: import.meta.dirname })
await server.listen()

const browser = await chromium.launch()
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { height: 520, width: 800 } })

const shots: Shot[] = []

/** Keys shown in the corner. */
const keys: string[] = []

await page.goto(server.resolvedUrls?.local[0] ?? "")
await page.waitForSelector("body[data-ready]")

// The title card opens the clip, as it is what is shown when animations are off
await hold(1300)

await openScene("Scaffold a component", () => call("open", "right", "UserList.vue", "vue"))
await hold(200)
await type("vbase")
await hold(260)
await pressTab(750)

await call("setTitle", "Edit once, update everywhere")
await type("vfor")
await hold(180)
await pressTab(450)
await fill("li")
await hold(160)
await pressTab(220)
await fill("user")
await hold(350)
await pressTab(350)

await call("setTitle", "Typed props in a second")
await call("select", "right", 2, 1)
await hold(200)
await type("vdefinep")
await hold(200)
await pressTab(350)
await fill("users")
await pressTab(180)
await fill("User[]")
await hold(1100)

await openScene("Pinia stores named after the file", () =>
  call("open", "right", "cart.ts", "typescript"),
)
await hold(200)
await type("pstore")
await hold(220)
await pressTab(1700)

await openScene("Your settings, your vbase", async () => {
  await call("setSplit")
  await call("open", "right", "Card.vue", "vue")
  await call("open", "left", "settings.json", "jsonc", SETTINGS)
})
await hold(350)
await call("select", "left", 3, 6, 10)
await hold(200)
await fill("postcss")
await hold(200)
await call("select", "left", 6, 5)
await hold(220)
await call("moveLineUp")
await showKeys(["Alt", "↑"])
await hold(550)
await showKeys([])
await call("applySettings")
await call("select", "right", 1, 1)
await hold(200)
await type("vbase")
await hold(200)
await pressTab(1900)

await call("setStyle", "#card", { display: "flex" })
await animate(240, (progress) => call("setStyle", "#card", { opacity: String(progress) }))
await hold(900)

await browser.close()
await server.close()
await encode()
await rm(frames, { recursive: true })

const seconds = shots.reduce((sum, { duration }) => sum + duration, 0) / 1000
const { size } = await stat(OUTPUT)

console.log(`${OUTPUT}: ${seconds.toFixed(1)} s, ${(size / 1e6).toFixed(2)} MB`)

/**
 * Captures a transition at 25 frames per second.
 *
 * @param duration Duration of the transition in milliseconds.
 * @param update Applies the eased progress, from 0 to 1, to the page.
 */
async function animate(
  duration: number,
  update: (progress: number) => Promise<unknown>,
): Promise<void> {
  const steps = Math.round(duration / 40)

  for (let step = 1; step <= steps; step++) {
    await update(1 - (1 - step / steps) ** 3)
    await capture(40, step < steps)
  }
}

/**
 * Calls a control of the page.
 *
 * @template Name Name of the control.
 * @param name Name of the control.
 * @param parameters Parameters of the control.
 */
async function call<Name extends keyof Demo>(
  name: Name,
  ...parameters: Parameters<Demo[Name]>
): Promise<void> {
  await page.evaluate(
    ([control, values]) => {
      const { demo } = globalThis as unknown as { demo: Record<string, (...v: unknown[]) => void> }

      demo[control]?.(...values)
    },
    [name, parameters as unknown[]] as const,
  )
}

/**
 * Captures the page.
 *
 * @param duration How long the frame is shown in milliseconds.
 * @param isTransition Whether the frame is part of a transition.
 */
async function capture(duration: number, isTransition = false): Promise<void> {
  await page.screenshot({ path: path.join(frames, getFrameName(shots.length)) })
  shots.push({ duration, isTransition })
}

/**
 * Encodes the captured frames.
 *
 * One palette without dithering keeps the flat colors clean and the file small.
 * It is built without the transitions, so they do not shift these colors.
 */
async function encode(): Promise<void> {
  if (!ffmpeg) throw new Error("ffmpeg is not available on this platform")

  const list = shots.map((shot, index) => ({ ...shot, name: getFrameName(index) }))

  await writeList("frames.txt", list)
  await writeList(
    "steady.txt",
    list.filter(({ isTransition }) => !isTransition),
  )

  // prettier-ignore
  const palette = ["-f", "concat", "-i", "steady.txt", "-vf", "palettegen=max_colors=255", "-frames:v", "1", "palette.png"]
  // prettier-ignore
  const clip = ["-f", "concat", "-i", "frames.txt", "-i", "palette.png", "-lavfi", FILTER, "-fps_mode", "passthrough", OUTPUT]

  for (const parameters of [palette, clip]) {
    execFileSync(ffmpeg as unknown as string, ["-y", "-v", "error", ...parameters], { cwd: frames })
  }
}

/**
 * Types into a placeholder, without showing the keys.
 *
 * @param text Text to type.
 */
async function fill(text: string): Promise<void> {
  for (const character of text) {
    await page.keyboard.type(character)
    await hold(TYPING[shots.length % TYPING.length] ?? 0)
  }
}

/**
 * Names the file of a frame.
 *
 * @param index Index of the frame.
 * @returns The file name.
 */
function getFrameName(index: number): string {
  return `${String(index).padStart(4, "0")}.png`
}

/**
 * Lets the editor settle and captures it.
 *
 * @param duration How long the frame is shown in milliseconds.
 */
async function hold(duration: number): Promise<void> {
  await sleep(150)
  await capture(duration)
}

/**
 * Fades the current scene, or the title card, into the next one.
 *
 * @param title Caption of the scene.
 * @param prepare Sets the page up for the scene.
 */
async function openScene(title: string, prepare: () => Promise<void>): Promise<void> {
  const setScene = async (opacity: number, offset: number): Promise<void> => {
    const style = { opacity: String(opacity), transform: offset ? `translateY(${offset}px)` : "" }

    await call("setStyle", "#stage", style)
    await call("setStyle", "#title", style)
  }

  const isFirst = shots.length === 1

  if (!isFirst) await animate(120, (progress) => setScene(1 - progress, 0))

  await call("setTitle", title)
  await prepare()
  await setScene(0, 8)
  await sleep(250)

  if (isFirst) {
    await animate(200, (progress) => call("setStyle", "#card", { opacity: String(1 - progress) }))
    await call("setStyle", "#card", { display: "none" })
  }

  await animate(200, (progress) => setScene(progress, 8 * (1 - progress)))
}

/**
 * Presses Tab, either to insert a snippet or to go to its next placeholder.
 *
 * @param duration How long the result is shown in milliseconds.
 */
async function pressTab(duration: number): Promise<void> {
  await showKeys([...keys, "Tab"])
  await hold(220)
  await page.keyboard.press("Tab")
  await hold(180)
  await showKeys([])
  await hold(Math.max(40, duration - 180))
}

/**
 * Shows the pressed keys in the corner.
 *
 * @param pressed Keys to show.
 */
async function showKeys(pressed: string[]): Promise<void> {
  keys.splice(0, keys.length, ...pressed)
  await call("setKeys", pressed)
}

/**
 * Types a snippet prefix, showing the pressed keys.
 *
 * @param prefix Prefix to type.
 */
async function type(prefix: string): Promise<void> {
  for (const character of prefix) {
    await showKeys([...keys, character])
    await fill(character)
  }
}

/**
 * Writes a list of frames for the `concat` demuxer of ffmpeg.
 *
 * @param name Name of the list.
 * @param list Frames to include.
 */
async function writeList(name: string, list: (Shot & { name: string })[]): Promise<void> {
  const lines = list.flatMap((shot) => [`file ${shot.name}`, `duration ${shot.duration / 1000}`])

  await writeFile(path.join(frames, name), ["ffconcat version 1.0", ...lines].join("\n"))
}
