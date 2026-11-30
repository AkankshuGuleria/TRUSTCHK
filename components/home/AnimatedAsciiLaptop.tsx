"use client";

import { useEffect, useRef } from "react";
import { useReducedMotionSafe } from "@/components/fx/use-reduced-motion";

type ArtRole = "frame" | "screen" | "keys" | "trackpad" | "desk" | "shadow" | "particle";
type Stage = "boot" | "scanning" | "complete" | "safe-message" | "idle";

type ArtCell = {
  x: number;
  y: number;
  char: string;
  role: ArtRole;
};

const BASE_COLUMNS = 96;
const BASE_ROWS = 38;

const PALETTE = {
  silver: "#B8C6C7",
  cyan: "#72C9C1",
  aqua: "#91E3D7",
  mint: "#A4F1D4",
  emerald: "#55C69A",
  blue: "#3D7FE8",
  violet: "#9B7BDA",
  magenta: "#C17AC8",
  dim: "#50676C",
  shadow: "#26383B",
};

const BOOT_LINES = [
  "INITIALIZING SYSTEM...",
  "LOADING SECURITY ENGINE...",
  "PLEASE WAIT_",
];

const SCAN_LINES = [
  "> STARTING SECURITY CHECK",
  "> ANALYZING DIGITAL SIGNALS",
  "> INSPECTING SUSPICIOUS LINKS",
  "> CHECKING RISK INDICATORS",
];

const COMPLETE_LINES = [
  "[ OK ] SCAN COMPLETE",
  "[ OK ] CHECKS FINISHED",
  "STATUS: NO OBVIOUS THREATS FOUND",
];

const BRAND_LINES = [
  "PAUSE. VERIFY. STAY SAFER.",
  "Think before you click.",
];

const PARTICLES: Array<[number, number, string]> = [
  [9, 7, "."],
  [15, 3, "+"],
  [20, 12, ":"],
  [75, 4, "*"],
  [84, 9, "."],
  [81, 14, "+"],
  [13, 16, ":"],
  [88, 19, "."],
  [8, 22, "*"],
  [90, 25, ":"],
  [10, 32, "."],
  [88, 33, "+"],
];

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function blendHex(from: string, to: string, amount: number) {
  const t = clamp(amount);
  const channels = [1, 3, 5].map((offset) => {
    const start = Number.parseInt(from.slice(offset, offset + 2), 16);
    const end = Number.parseInt(to.slice(offset, offset + 2), 16);
    return Math.round(start + (end - start) * t)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
}

function makeScene(columns: number, rows: number, compact: boolean) {
  const cells = new Map<number, ArtCell>();
  const mapX = (value: number) => Math.round((value * (columns - 1)) / (BASE_COLUMNS - 1));
  const mapY = (value: number) => Math.round((value * (rows - 1)) / (BASE_ROWS - 1));

  const put = (x: number, y: number, char: string, role: ArtRole) => {
    const cellX = mapX(x);
    const cellY = mapY(y);
    if (char !== " " && cellX >= 0 && cellX < columns && cellY >= 0 && cellY < rows) {
      cells.set(cellY * columns + cellX, { x: cellX, y: cellY, char, role });
    }
  };

  const horizontal = (left: number, right: number, y: number, char: string, role: ArtRole) => {
    const start = mapX(left);
    const end = mapX(right);
    const lineY = mapY(y);
    for (let x = start; x <= end; x += 1) {
      cells.set(lineY * columns + x, { x, y: lineY, char, role });
    }
  };

  const vertical = (x: number, top: number, bottom: number, char: string, role: ArtRole) => {
    const lineX = mapX(x);
    const start = mapY(top);
    const end = mapY(bottom);
    for (let y = start; y <= end; y += 1) {
      cells.set(y * columns + lineX, { x: lineX, y, char, role });
    }
  };

  const centeredText = (y: number, text: string, role: ArtRole) => {
    const lineY = mapY(y);
    const start = Math.round((columns - text.length) / 2);
    for (let index = 0; index < text.length; index += 1) {
      const x = start + index;
      if (x >= 0 && x < columns) {
        cells.set(lineY * columns + x, { x, y: lineY, char: text[index], role });
      }
    }
  };

  const frameRole: ArtRole = "frame";

  // Screen bezel.
  put(23, 2, ".", frameRole);
  put(73, 2, ".", frameRole);
  horizontal(24, 72, 2, "=", frameRole);
  put(23, 3, "/", frameRole);
  put(73, 3, "\\", frameRole);
  vertical(23, 4, 16, "|", frameRole);
  vertical(73, 4, 16, "|", frameRole);
  put(23, 17, "\\", frameRole);
  put(73, 17, "/", frameRole);
  horizontal(24, 72, 17, "-", frameRole);

  // Inner screen frame.
  put(26, 4, "+", "screen");
  put(70, 4, "+", "screen");
  horizontal(27, 69, 4, "-", "screen");
  vertical(26, 5, 16, "|", "screen");
  vertical(70, 5, 16, "|", "screen");
  put(26, 17, "+", "screen");
  put(70, 17, "+", "screen");
  horizontal(27, 69, 17, "-", "screen");

  // Keyboard deck, with a slight taper toward the front.
  put(19, 19, ".", frameRole);
  put(77, 19, ".", frameRole);
  horizontal(20, 76, 19, "-", frameRole);
  put(17, 20, "/", frameRole);
  put(79, 20, "\\", frameRole);
  vertical(16, 21, 25, "|", frameRole);
  vertical(80, 21, 25, "|", frameRole);
  put(16, 26, "/", frameRole);
  put(80, 26, "\\", frameRole);
  horizontal(17, 79, 26, "_", frameRole);

  const keyRows = compact
    ? [
        "[1][2][3][4][5][6][7][8][9]",
        "[Q][W][E][R][T][Y][U][I][O][P]",
        " [A][S][D][F][G][H][J][K][L]",
        "   [Z][X][C][V][B][N][M]",
      ]
    : [
        "[ESC][1][2][3][4][5][6][7][8][9][0]",
        "[Q][W][E][R][T][Y][U][I][O][P]",
        " [A][S][D][F][G][H][J][K][L]",
        "   [Z][X][C][V][B][N][M]",
      ];
  keyRows.forEach((text, index) => centeredText(20 + index, text, "keys"));

  const trackpadY = mapY(25);
  const trackpadWidth = compact ? 8 : 10;
  const trackpadStart = Math.floor(columns / 2 - trackpadWidth / 2);
  for (let x = trackpadStart; x < trackpadStart + trackpadWidth; x += 1) {
    const char = x === trackpadStart || x === trackpadStart + trackpadWidth - 1 ? "|" : "_";
    cells.set(trackpadY * columns + x, { x, y: trackpadY, char, role: "trackpad" });
  }

  // Desk surface, front edge, and legs.
  horizontal(8, 88, 28, "-", "desk");
  put(7, 28, ".", "desk");
  put(89, 28, ".", "desk");
  vertical(7, 29, 31, "|", "desk");
  vertical(89, 29, 31, "|", "desk");
  horizontal(8, 88, 29, "=", "desk");
  horizontal(8, 88, 30, "-", "desk");
  put(7, 31, "+", "desk");
  put(89, 31, "+", "desk");
  horizontal(8, 88, 31, "_", "desk");
  vertical(15, 32, 35, "|", "desk");
  vertical(81, 32, 35, "|", "desk");
  put(15, 36, "+", "desk");
  put(81, 36, "+", "desk");
  horizontal(16, 80, 36, "-", "desk");

  // A soft punctuation shadow anchors the machine to the surface.
  const shadowLeft = mapX(23);
  const shadowRight = mapX(73);
  const shadowY = mapY(27);
  const shadow = compact ? ".:,,,,,,,,,,,,,,,,:." : "..::,,,,,,,,,,,,,,,,,,,,::..";
  const shadowStart = Math.round((columns - shadow.length) / 2);
  for (let index = 0; index < shadow.length; index += 1) {
    const x = shadowStart + index;
    if (x >= shadowLeft && x <= shadowRight) {
      cells.set(shadowY * columns + x, { x, y: shadowY, char: shadow[index], role: "shadow" });
    }
  }

  const particleCount = compact ? 7 : PARTICLES.length;
  PARTICLES.slice(0, particleCount).forEach(([x, y, char]) => put(x, y, char, "particle"));
  return { cells: Array.from(cells.values()), mapX, mapY };
}

function stageAt(elapsed: number): { stage: Stage; since: number } {
  const bootEnd = 5_200;
  const scanEnd = bootEnd + 7_200;
  const completeEnd = scanEnd + 2_300;
  const brandEnd = completeEnd + 6_000;
  const idleEnd = brandEnd + 2_800;
  const cycleTime = elapsed % idleEnd;

  if (cycleTime < bootEnd) return { stage: "boot", since: cycleTime };
  if (cycleTime < scanEnd) return { stage: "scanning", since: cycleTime - bootEnd };
  if (cycleTime < completeEnd) return { stage: "complete", since: cycleTime - scanEnd };
  if (cycleTime < brandEnd) return { stage: "safe-message", since: cycleTime - completeEnd };
  return { stage: "idle", since: cycleTime - brandEnd };
}

export function AnimatedAsciiLaptop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotionSafe();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const host = canvas?.parentElement;
    if (!canvas || !context || !host) return;

    let columns = 0;
    let rows = 0;
    let width = 0;
    let height = 0;
    let cellWidth = 0;
    let lineHeight = 0;
    let fontSize = 0;
    let compact = false;
    let dpr = 1;
    let scene = makeScene(1, 1, false);
    let frameId = 0;
    let lastFrame = 0;
    let startTime: number | null = null;
    let inView = true;

    const resize = () => {
      width = host.clientWidth;
      if (!width) return;
      compact = width < 520;
      columns = compact ? 64 : 96;
      rows = compact ? 26 : 38;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cellWidth = width / columns;
      fontSize = cellWidth / 0.61;
      lineHeight = fontSize * 1.12;
      height = rows * lineHeight;
      canvas.style.height = `${height}px`;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = makeScene(columns, rows, compact);
      if (reduceMotion) {
        cancelAnimationFrame(frameId);
        frameId = requestAnimationFrame(draw);
      }
    };

    const renderText = (
      text: string,
      row: number,
      role: "terminal" | "success" | "brand",
      time: number,
      alpha = 1,
      cursor = false,
    ) => {
      const rendered = cursor && Math.sin(time / 180) > 0 ? `${text}|` : text;
      if (!rendered) return;
      const left = scene.mapX(27);
      const right = scene.mapX(69);
      const availableWidth = Math.max(cellWidth, (right - left - 2) * cellWidth);
      const pitch = Math.min(
        cellWidth * (role === "brand" ? 1.22 : 1),
        availableWidth / rendered.length,
      );
      const size = pitch / 0.61;
      const textWidth = pitch * rendered.length;
      const xStart = ((left + right) * cellWidth - textWidth) / 2;
      const y = row * lineHeight + (lineHeight - size) / 2;
      context.save();
      context.font = `${size}px "SFMono-Regular", Consolas, "Liberation Mono", monospace`;
      context.textBaseline = "top";
      context.globalAlpha = alpha;
      for (let index = 0; index < rendered.length; index += 1) {
        const wave = (Math.sin(time / 700 + index * 0.22) + 1) / 2;
        const color =
          role === "success"
            ? blendHex(PALETTE.emerald, PALETTE.mint, wave)
            : role === "brand"
              ? blendHex(PALETTE.cyan, PALETTE.mint, (wave + index / rendered.length) / 2)
              : blendHex(PALETTE.blue, PALETTE.aqua, wave);
        context.fillStyle = color;
        context.shadowColor = color;
        context.shadowBlur = role === "brand" ? 5 : 3;
        context.fillText(rendered[index], xStart + index * pitch, y);
      }
      context.restore();
    };

    const typeLine = (text: string, elapsed: number, delay: number, speed: number) => {
      const count = Math.floor(clamp((elapsed - delay) / (text.length * speed)) * text.length);
      return text.slice(0, count);
    };

    function draw(timestamp: number) {
      if (!canvas || !width || !height || !context || !inView || document.hidden) return;
      if (startTime === null) startTime = timestamp;
      if (!reduceMotion && timestamp - lastFrame < 1000 / 24) {
        frameId = requestAnimationFrame(draw);
        return;
      }
      lastFrame = timestamp;

      const elapsed = reduceMotion ? 0 : timestamp - startTime;
      const { stage, since } = reduceMotion
        ? { stage: "safe-message" as const, since: 650 }
        : stageAt(elapsed);
      if (canvas.dataset.stage !== stage) canvas.dataset.stage = stage;

      context.clearRect(0, 0, width, height);
      context.textBaseline = "top";
      context.font = `${fontSize}px "SFMono-Regular", Consolas, "Liberation Mono", monospace`;

      const bootProgress = stage === "boot" ? clamp(since / 5_200) : 1;
      const flash =
        stage === "complete"
          ? Math.exp(-Math.pow((since - 120) / 430, 2))
          : stage === "safe-message"
            ? 0.35 * Math.exp(-Math.pow((since - 180) / 620, 2))
            : 0;

      scene.cells.forEach((cell) => {
        let alpha = 1;
        if (stage === "boot") {
          const revealStart =
            cell.role === "desk"
              ? 0.3 + (cell.x / columns) * 0.1
              : cell.role === "particle"
                ? 0.62 + (cell.x / columns) * 0.12
                : (cell.y / rows) * 0.53;
          alpha = 0.06 + 0.94 * clamp((bootProgress - revealStart) / 0.2);
        }

        const wave = (Math.sin(timestamp / 780 + cell.x * 0.12 + cell.y * 0.08) + 1) / 2;
        let color = PALETTE.silver;
        if (cell.role === "screen") color = blendHex(PALETTE.blue, PALETTE.cyan, 0.42 + wave * 0.4);
        if (cell.role === "keys") color = blendHex(PALETTE.silver, PALETTE.aqua, wave * 0.36);
        if (cell.role === "trackpad") color = blendHex(PALETTE.cyan, PALETTE.mint, wave * 0.52);
        if (cell.role === "desk") color = blendHex(PALETTE.dim, PALETTE.cyan, wave * 0.28);
        if (cell.role === "shadow") color = PALETTE.shadow;
        if (cell.role === "particle") {
          const colors = [PALETTE.cyan, PALETTE.blue, PALETTE.violet, PALETTE.magenta, PALETTE.mint];
          color = colors[Math.floor((timestamp / 720 + cell.x) % colors.length)];
          alpha *= 0.35 + (Math.sin(timestamp / 360 + cell.x) + 1) * 0.25;
        }

        context.globalAlpha = alpha;
        context.fillStyle = color;
        context.shadowColor = color;
        context.shadowBlur = (cell.role === "screen" ? 3 : 1) + flash * 8;
        context.fillText(cell.char, cell.x * cellWidth, cell.y * lineHeight);
      });

      // The desk's moving punctuation wave is part of the drawing, not a CSS effect.
      if (stage !== "boot") {
        const waveY = scene.mapY(28);
        const start = scene.mapX(13);
        const end = scene.mapX(83);
        const waveChars = ".-~=-.:";
        for (let x = start; x <= end; x += 3) {
          const drift = Math.floor(timestamp / 135);
          const character = waveChars[(x + drift) % waveChars.length];
          const intensity = (Math.sin(timestamp / 520 + x * 0.16) + 1) / 2;
          const color = blendHex(PALETTE.blue, PALETTE.mint, intensity);
          context.globalAlpha = 0.3 + intensity * 0.35;
          context.fillStyle = color;
          context.shadowColor = color;
          context.shadowBlur = 3;
          context.fillText(character, x * cellWidth, waveY * lineHeight);
        }
      }

      const headerRow = scene.mapY(5);
      renderText("TRUSTCHECK / VISUAL DEMO", headerRow, "terminal", timestamp, 0.76);
      const firstTextRow = scene.mapY(7);
      const lineGap = Math.max(1, scene.mapY(2) - scene.mapY(0));
      const screenRows = [firstTextRow, firstTextRow + lineGap, firstTextRow + lineGap * 2, firstTextRow + lineGap * 3];

      if (stage === "boot") {
        const fadeToBoot = clamp(since / 900);
        BRAND_LINES.forEach((line, index) =>
          renderText(line, screenRows[index + 1], "brand", timestamp, 1 - fadeToBoot),
        );
        BOOT_LINES.forEach((line, index) => {
          const typed = typeLine(line, since, 850 + index * 1_000, 38);
          renderText(typed, screenRows[index], "terminal", timestamp, fadeToBoot, typed.length === line.length);
        });
      }

      if (stage === "scanning") {
        const transition = clamp(since / 380);
        BOOT_LINES.slice(0, 2).forEach((line, index) =>
          renderText(line, screenRows[index], "terminal", timestamp, 1 - transition),
        );
        SCAN_LINES.forEach((line, index) => {
          const typed = typeLine(line, since, 180 + index * 1_250, 22);
          renderText(typed, screenRows[index], "terminal", timestamp, transition, typed.length === line.length);
        });
        const progress = clamp(since / 7_200);
        const barWidth = compact ? 14 : 22;
        const filled = Math.floor(progress * barWidth);
        const bar = `[${"#".repeat(filled)}${".".repeat(barWidth - filled)}] ${Math.round(progress * 100)}%`;
        renderText(bar, screenRows[3] + lineGap, "terminal", timestamp);

        const scanY = scene.mapY(8) + Math.round(progress * (scene.mapY(16) - scene.mapY(8)));
        const scanX = scene.mapX(27);
        const scanEnd = scene.mapX(69);
        const scanWidth = Math.max(1, scanEnd - scanX - 2);
        const scanPosition = scanX + 1 + Math.floor(progress * scanWidth);
        context.globalAlpha = 0.48;
        context.fillStyle = progress > 0.72 ? PALETTE.mint : PALETTE.violet;
        context.shadowColor = context.fillStyle;
        context.shadowBlur = 5;
        for (let x = scanX + 1; x < scanEnd; x += 1) {
          const distance = Math.abs(x - scanPosition);
          const char = distance < 2 ? "=" : distance < 5 ? "-" : ".";
          context.globalAlpha = distance < 2 ? 0.7 : 0.25;
          context.fillText(char, x * cellWidth, scanY * lineHeight);
        }
      }

      if (stage === "complete") {
        const fade = clamp(since / 420);
        COMPLETE_LINES.forEach((line, index) =>
          renderText(line, screenRows[index], "success", timestamp, fade),
        );
      }

      if (stage === "safe-message" || stage === "idle") {
        const fade = stage === "safe-message" ? clamp(since / 650) : 1;
        if (stage === "safe-message") {
          COMPLETE_LINES.forEach((line, index) =>
            renderText(line, screenRows[index], "success", timestamp, 1 - fade),
          );
        }
        BRAND_LINES.forEach((line, index) =>
          renderText(line, screenRows[index + 1], "brand", timestamp, fade),
        );
      }

      context.globalAlpha = 1;
      context.shadowBlur = 0;
      if (!reduceMotion) frameId = requestAnimationFrame(draw);
    }

    const resume = () => {
      cancelAnimationFrame(frameId);
      if (inView && !document.hidden) frameId = requestAnimationFrame(draw);
    };
    const visibilityObserver = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; resume(); });
    visibilityObserver.observe(host);
    document.addEventListener("visibilitychange", resume);
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    frameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", resume);
    };
  }, [reduceMotion]);

  return (
    <figure className="mx-auto w-full" aria-label="Decorative ASCII laptop animation">
      <div className="w-full">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="block h-auto w-full"
          data-stage="boot"
        />
      </div>
      <figcaption className="mt-1 text-center text-xs text-fg-dim lg:text-left">
        Illustrative sequence only - no live scan is running.
      </figcaption>
    </figure>
  );
}
