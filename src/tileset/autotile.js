// A2 自动图块（地面/墙体）的绘制工具：邻居位掩码 → 图案 → 四分之一块拼图。
// 图案编号与 RPG Maker MV 的 FLOOR_AUTOTILE_TABLE 一致，0 是四面都被包围的中心块，47 是孤立块。

export const AUTOTILE_KIND_A2 = 2
export const AUTOTILE_KIND_A3 = 3
export const AUTOTILE_KIND_A4 = 4

// A4 迷宫墙：图集按「墙顶 3 行 / 墙侧 2 行」交替分带，墙顶用地面图案、墙侧用墙面图案。
export const A4_BAND_HEIGHTS = [3, 2, 3, 2, 3, 2]

// 每个 A2 自动图块在素材里占 2 列 × 3 行图块（96 × 144）。
export const A2_GROUP_COLUMNS = 2
export const A2_GROUP_ROWS = 3

// 每个 A3 屋顶 / 外墙在素材里占 2 列 × 2 行图块（96 × 96）。
export const A3_GROUP_COLUMNS = 2
export const A3_GROUP_ROWS = 2

// RPG Maker MV 的 FLOOR_AUTOTILE_TABLE：48 个图案，每个图案由 4 个 24×24 的四分之一块拼成。
// 坐标是 2×3 图块区域内的半块下标（0..3 列、0..5 行）。
export const FLOOR_AUTOTILE_TABLE = [
  [[2, 4], [1, 4], [2, 3], [1, 3]],
  [[2, 0], [1, 4], [2, 3], [1, 3]],
  [[2, 4], [3, 0], [2, 3], [1, 3]],
  [[2, 0], [3, 0], [2, 3], [1, 3]],
  [[2, 4], [1, 4], [2, 3], [3, 1]],
  [[2, 0], [1, 4], [2, 3], [3, 1]],
  [[2, 4], [3, 0], [2, 3], [3, 1]],
  [[2, 0], [3, 0], [2, 3], [3, 1]],
  [[2, 4], [1, 4], [2, 1], [1, 3]],
  [[2, 0], [1, 4], [2, 1], [1, 3]],
  [[2, 4], [3, 0], [2, 1], [1, 3]],
  [[2, 0], [3, 0], [2, 1], [1, 3]],
  [[2, 4], [1, 4], [2, 1], [3, 1]],
  [[2, 0], [1, 4], [2, 1], [3, 1]],
  [[2, 4], [3, 0], [2, 1], [3, 1]],
  [[2, 0], [3, 0], [2, 1], [3, 1]],
  [[0, 4], [1, 4], [0, 3], [1, 3]],
  [[0, 4], [3, 0], [0, 3], [1, 3]],
  [[0, 4], [1, 4], [0, 3], [3, 1]],
  [[0, 4], [3, 0], [0, 3], [3, 1]],
  [[2, 2], [1, 2], [2, 3], [1, 3]],
  [[2, 2], [1, 2], [2, 3], [3, 1]],
  [[2, 2], [1, 2], [2, 1], [1, 3]],
  [[2, 2], [1, 2], [2, 1], [3, 1]],
  [[2, 4], [3, 4], [2, 3], [3, 3]],
  [[2, 4], [3, 4], [2, 1], [3, 3]],
  [[2, 0], [3, 4], [2, 3], [3, 3]],
  [[2, 0], [3, 4], [2, 1], [3, 3]],
  [[2, 4], [1, 4], [2, 5], [1, 5]],
  [[2, 0], [1, 4], [2, 5], [1, 5]],
  [[2, 4], [3, 0], [2, 5], [1, 5]],
  [[2, 0], [3, 0], [2, 5], [1, 5]],
  [[0, 4], [3, 4], [0, 3], [3, 3]],
  [[2, 2], [1, 2], [2, 5], [1, 5]],
  [[0, 2], [1, 2], [0, 3], [1, 3]],
  [[0, 2], [1, 2], [0, 3], [3, 1]],
  [[2, 2], [3, 2], [2, 3], [3, 3]],
  [[2, 2], [3, 2], [2, 1], [3, 3]],
  [[2, 4], [3, 4], [2, 5], [3, 5]],
  [[2, 0], [3, 4], [2, 5], [3, 5]],
  [[0, 4], [1, 4], [0, 5], [1, 5]],
  [[0, 4], [3, 0], [0, 5], [1, 5]],
  [[0, 2], [3, 2], [0, 3], [3, 3]],
  [[0, 2], [1, 2], [0, 5], [1, 5]],
  [[0, 4], [3, 4], [0, 5], [3, 5]],
  [[2, 2], [3, 2], [2, 5], [3, 5]],
  [[0, 2], [3, 2], [0, 5], [3, 5]],
  [[0, 0], [1, 0], [0, 1], [1, 1]],
]

// A3（屋顶/外墙）用 16 图案的墙面表，图块区域是 2×2 图块（96×96）。
export const WALL_AUTOTILE_TABLE = [
  [[2, 2], [1, 2], [2, 1], [1, 1]],
  [[0, 2], [1, 2], [0, 1], [1, 1]],
  [[2, 0], [1, 0], [2, 1], [1, 1]],
  [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[2, 2], [3, 2], [2, 1], [3, 1]],
  [[0, 2], [3, 2], [0, 1], [3, 1]],
  [[2, 0], [3, 0], [2, 1], [3, 1]],
  [[0, 0], [3, 0], [0, 1], [3, 1]],
  [[2, 2], [1, 2], [2, 3], [1, 3]],
  [[0, 2], [1, 2], [0, 3], [1, 3]],
  [[2, 0], [1, 0], [2, 3], [1, 3]],
  [[0, 0], [1, 0], [0, 3], [1, 3]],
  [[2, 2], [3, 2], [2, 3], [3, 3]],
  [[0, 2], [3, 2], [0, 3], [3, 3]],
  [[2, 0], [3, 0], [2, 3], [3, 3]],
  [[0, 0], [3, 0], [0, 3], [3, 3]],
]

// 邻居位：北 1、东北 2、东 4、东南 8、南 16、西南 32、西 64、西北 128。
export const NB = { N: 1, NE: 2, E: 4, SE: 8, S: 16, SW: 32, W: 64, NW: 128 }

export function patternFromBitmask(mask) {
  const N = (mask & NB.N) !== 0
  const NE = (mask & NB.NE) !== 0
  const E = (mask & NB.E) !== 0
  const SE = (mask & NB.SE) !== 0
  const S = (mask & NB.S) !== 0
  const SW = (mask & NB.SW) !== 0
  const W = (mask & NB.W) !== 0
  const NW = (mask & NB.NW) !== 0

  // 对角线只有两侧主方向都在时才参与图案，避免没有支撑的拐角。
  const gNE = NE && N && E
  const gSE = SE && S && E
  const gSW = SW && S && W
  const gNW = NW && N && W

  const cardinals = (N ? 1 : 0) + (E ? 1 : 0) + (S ? 1 : 0) + (W ? 1 : 0)

  if (cardinals === 4) {
    return (!gNW ? 1 : 0) | (!gNE ? 2 : 0) | (!gSE ? 4 : 0) | (!gSW ? 8 : 0)
  }
  if (cardinals === 3) {
    if (!W) return 16 + (!gNE ? 1 : 0) + (!gSE ? 2 : 0)
    if (!N) return 20 + (!gSE ? 1 : 0) + (!gSW ? 2 : 0)
    if (!E) return 24 + (!gSW ? 1 : 0) + (!gNW ? 2 : 0)
    return 28 + (!gNW ? 1 : 0) + (!gNE ? 2 : 0)
  }
  if (cardinals === 2) {
    if (N && S) return 32
    if (E && W) return 33
    if (S && E) return 34 + (!gSE ? 1 : 0)
    if (S && W) return 36 + (!gSW ? 1 : 0)
    if (N && W) return 38 + (!gNW ? 1 : 0)
    return 40 + (!gNE ? 1 : 0)
  }
  if (cardinals === 1) {
    if (S) return 42
    if (E) return 43
    if (N) return 44
    return 45
  }
  return 47
}

// A3 的墙面图案：16 种，按「哪几边没有同类邻居」取图案。
// 位含义：西 1、北 2、东 4、南 8；孤立块 = 15，四面都被包围 = 0。
export function wallPatternFromBitmask(mask) {
  const N = (mask & NB.N) !== 0
  const E = (mask & NB.E) !== 0
  const S = (mask & NB.S) !== 0
  const W = (mask & NB.W) !== 0
  return (!W ? 1 : 0) | (!N ? 2 : 0) | (!E ? 4 : 0) | (!S ? 8 : 0)
}

export function isAutotileTileset(tileset) {
  if (!tileset) return false
  return (
    tileset.kind === AUTOTILE_KIND_A2 ||
    tileset.kind === AUTOTILE_KIND_A3 ||
    tileset.kind === AUTOTILE_KIND_A4
  )
}

// A4 的图集分带：每带 3 行（墙顶）或 2 行（墙侧），顺序固定。
export function a4Bands(tileset) {
  if (!tileset) return []
  const totalRows = Math.max(0, Number(tileset.rows) || 0)
  const bands = []
  let top = 0
  for (let index = 0; index < A4_BAND_HEIGHTS.length; index++) {
    const height = A4_BAND_HEIGHTS[index]
    if (top + height > totalRows) break
    bands.push({ index, top, height, wall: index % 2 === 1 })
    top += height
  }
  return bands
}

function a4GroupInfo(tileset, number) {
  const layout = groupLayout(tileset)
  const columns = layout.columns
  const bands = a4Bands(tileset)
  if (!columns) return null
  const index = number - 1
  const bandIndex = Math.floor(index / columns)
  const band = bands[bandIndex]
  if (!band) return null
  return { band, column: index % columns }
}

// 每组的图块尺寸：A2 是 2×3，A3 是 2×2。
export function groupSize(tileset) {
  if (tileset && tileset.kind === AUTOTILE_KIND_A3) {
    return { columns: A3_GROUP_COLUMNS, rows: A3_GROUP_ROWS }
  }
  return { columns: A2_GROUP_COLUMNS, rows: A2_GROUP_ROWS }
}

// 自动图块按组切分，组编号按行优先、从 1 开始。A4 按「带」编号（每带一行组）。
export function groupLayout(tileset) {
  if (!tileset) return { columns: 0, rows: 0, count: 0 }
  if (tileset.kind === AUTOTILE_KIND_A4) {
    const columns = Math.max(0, Math.floor((Number(tileset.columns) || 0) / 2))
    const bands = a4Bands(tileset)
    return { columns, rows: bands.length, count: columns * bands.length }
  }
  const size = groupSize(tileset)
  const columns = Math.max(0, Math.floor((Number(tileset.columns) || 0) / size.columns))
  const rows = Math.max(0, Math.floor((Number(tileset.rows) || 0) / size.rows))
  return { columns, rows, count: columns * rows }
}

// 第 number 组（1 起）在素材里的像素原点。
export function groupOrigin(tileset, number) {
  const layout = groupLayout(tileset)
  if (!layout.columns || number < 1 || number > layout.count) return null
  const tileWidth = Math.max(1, Number(tileset.tileWidth) || 48)
  const tileHeight = Math.max(1, Number(tileset.tileHeight) || 48)
  const margin = Math.max(0, Number(tileset.margin) || 0)
  const spacing = Math.max(0, Number(tileset.spacing) || 0)
  if (tileset.kind === AUTOTILE_KIND_A4) {
    const info = a4GroupInfo(tileset, number)
    if (!info) return null
    return {
      x: margin + info.column * 2 * (tileWidth + spacing),
      y: margin + info.band.top * (tileHeight + spacing),
      width: 2 * tileWidth,
      height: info.band.height * tileHeight,
    }
  }
  const size = groupSize(tileset)
  const index = number - 1
  const column = index % layout.columns
  const row = Math.floor(index / layout.columns)
  return {
    x: margin + column * size.columns * (tileWidth + spacing),
    y: margin + row * size.rows * (tileHeight + spacing),
    width: size.columns * tileWidth,
    height: size.rows * tileHeight,
  }
}

// 把一个自动图块按邻居形状画进 ctx 的格子里；size 是目标格子边长（默认图块尺寸）。
export function drawAutotile(ctx, image, tileset, number, dx, dy, bitmask, size) {
  if (!image || !image.naturalWidth) return
  const origin = groupOrigin(tileset, number)
  if (!origin) return
  let isWall
  if (tileset.kind === AUTOTILE_KIND_A4) {
    const info = a4GroupInfo(tileset, number)
    if (!info) return
    isWall = info.band.wall
  } else {
    isWall = tileset.kind === AUTOTILE_KIND_A3
  }
  const table = isWall ? WALL_AUTOTILE_TABLE : FLOOR_AUTOTILE_TABLE
  const pattern = table[isWall ? wallPatternFromBitmask(bitmask) : patternFromBitmask(bitmask)]
  if (!pattern) return
  const sourceHalfWidth = Math.max(1, Number(tileset.tileWidth) || 48) / 2
  const sourceHalfHeight = Math.max(1, Number(tileset.tileHeight) || 48) / 2
  const cell = Math.max(1, Number(size) || Number(tileset.tileWidth) || 48)
  const destHalf = cell / 2
  for (let corner = 0; corner < 4; corner++) {
    const source = pattern[corner]
    const sx = origin.x + source[0] * sourceHalfWidth
    const sy = origin.y + source[1] * sourceHalfHeight
    const tx = dx + (corner % 2) * destHalf
    const ty = dy + Math.floor(corner / 2) * destHalf
    ctx.drawImage(image, sx, sy, sourceHalfWidth, sourceHalfHeight, tx, ty, destHalf, destHalf)
  }
}
