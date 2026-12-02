// 窗口样式：从系统数据库「窗口样式」类解析样式，生成窗口容器的 CSS。
import type { Attr, DataClass, DataItem } from '@/types'

export interface WindowStyle {
  id: number
  name: string
  /** 0 文字（纯色 + 边框）/ 1 图片九宫格 */
  type: 0 | 1
  /** 相对 Assets 的窗口图片路径，仅图片类型使用 */
  image: string
  /** 九宫格四边边距，源图像素 */
  left: number
  top: number
  right: number
  bottom: number
  /** 0 拉伸 / 1 平铺 */
  fill: 0 | 1
  background: string
  /** 0–100 */
  opacity: number
  borderColor: string
  borderWidth: number
  radius: number
  fontSize: number
  lineHeight: number
  textColor: string
  padding: number
  /** 0 左 / 1 中 / 2 右 */
  align: 0 | 1 | 2
  /** 选项/列表选中行的底图，相对 Assets；空表示用强调色块 */
  cursorImage: string
  /** 选中高亮图的九宫格四边边距，源图像素 */
  cursorLeft: number
  cursorTop: number
  cursorRight: number
  cursorBottom: number
}

export const DEFAULT_WINDOW_STYLE: WindowStyle = {
  id: 0,
  name: '默认窗口',
  type: 0,
  image: '',
  left: 6,
  top: 6,
  right: 6,
  bottom: 6,
  fill: 0,
  background: '#1f2425',
  opacity: 87,
  borderColor: '#3a4152',
  borderWidth: 2,
  radius: 8,
  fontSize: 18,
  lineHeight: 28,
  textColor: '#e6e8ec',
  padding: 16,
  align: 0,
  cursorImage: '',
  cursorLeft: 4,
  cursorTop: 4,
  cursorRight: 4,
  cursorBottom: 4,
}

const COLOR = /^#([0-9a-f]{6}|[0-9a-f]{8})$/i

function toNumber(value: unknown, fallback: number): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function toText(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

function toColor(value: unknown, fallback: string): string {
  return typeof value === 'string' && COLOR.test(value.trim()) ? value.trim().toLowerCase() : fallback
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)))
}

export function windowStyleClass(systemDB: DataClass[]): DataClass | null {
  return systemDB.find((item) => item.kind === 'window') || null
}

function styleItem(cls: DataClass, styleId: number): DataItem | null {
  return cls.itemList.find((item) => item.id === styleId) || cls.itemList[0] || null
}

function attrOf(cls: DataClass, label: string): Attr | null {
  return cls.attr.find((attr) => attr.label === label) || null
}

function read(cls: DataClass, item: DataItem, label: string, fallback: unknown): unknown {
  const attr = attrOf(cls, label)
  if (!attr) return fallback
  const value = item.value[attr.id]
  return value === undefined || value === null ? fallback : value
}

export function resolveWindowStyle(systemDB: DataClass[], styleId: number): WindowStyle {
  const cls = windowStyleClass(systemDB)
  if (!cls) return { ...DEFAULT_WINDOW_STYLE }
  const item = styleItem(cls, styleId)
  if (!item) return { ...DEFAULT_WINDOW_STYLE }
  const readNumber = (label: string, fallback: number) => toNumber(read(cls, item, label, fallback), fallback)
  const align = clamp(readNumber('水平对齐', DEFAULT_WINDOW_STYLE.align), 0, 2)
  return {
    id: item.id,
    name: toText(item.label, DEFAULT_WINDOW_STYLE.name),
    type: readNumber('类型', DEFAULT_WINDOW_STYLE.type) === 1 ? 1 : 0,
    image: toText(read(cls, item, '窗口图片', ''), ''),
    left: clamp(readNumber('左边距', DEFAULT_WINDOW_STYLE.left), 0, 512),
    top: clamp(readNumber('上边距', DEFAULT_WINDOW_STYLE.top), 0, 512),
    right: clamp(readNumber('右边距', DEFAULT_WINDOW_STYLE.right), 0, 512),
    bottom: clamp(readNumber('下边距', DEFAULT_WINDOW_STYLE.bottom), 0, 512),
    fill: readNumber('填充方式', DEFAULT_WINDOW_STYLE.fill) === 1 ? 1 : 0,
    background: toColor(read(cls, item, '背景色', DEFAULT_WINDOW_STYLE.background), DEFAULT_WINDOW_STYLE.background),
    opacity: clamp(readNumber('透明度', DEFAULT_WINDOW_STYLE.opacity), 0, 100),
    borderColor: toColor(read(cls, item, '边框颜色', DEFAULT_WINDOW_STYLE.borderColor), DEFAULT_WINDOW_STYLE.borderColor),
    borderWidth: clamp(readNumber('边框宽度', DEFAULT_WINDOW_STYLE.borderWidth), 0, 64),
    radius: clamp(readNumber('圆角', DEFAULT_WINDOW_STYLE.radius), 0, 64),
    fontSize: clamp(readNumber('字号', DEFAULT_WINDOW_STYLE.fontSize), 8, 72),
    lineHeight: clamp(readNumber('行高', DEFAULT_WINDOW_STYLE.lineHeight), 8, 120),
    textColor: toColor(read(cls, item, '文字颜色', DEFAULT_WINDOW_STYLE.textColor), DEFAULT_WINDOW_STYLE.textColor),
    padding: clamp(readNumber('内边距', DEFAULT_WINDOW_STYLE.padding), 0, 64),
    align: align as 0 | 1 | 2,
    cursorImage: toText(read(cls, item, '选中高亮图片', ''), ''),
    cursorLeft: clamp(readNumber('光标左边距', 4), 0, 512),
    cursorTop: clamp(readNumber('光标上边距', 4), 0, 512),
    cursorRight: clamp(readNumber('光标右边距', 4), 0, 512),
    cursorBottom: clamp(readNumber('光标下边距', 4), 0, 512),
  }
}

/** #rrggbb / #rrggbbaa → rgba()，透明度按 0–100 叠加 */
function colorWithOpacity(hex: string, opacity: number): string {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/i.exec(hex)
  if (!match) return `rgba(31, 36, 37, ${opacity / 100})`
  const alpha = (match[4] ? parseInt(match[4], 16) / 255 : 1) * (opacity / 100)
  return `rgba(${parseInt(match[1], 16)}, ${parseInt(match[2], 16)}, ${parseInt(match[3], 16)}, ${alpha.toFixed(3)})`
}

/** 生成窗口容器的内联样式（Vue :style 用） */
export function windowBoxCss(style: WindowStyle, imageUrl = ''): Record<string, string> {
  const css: Record<string, string> = {
    'font-size': `${style.fontSize}px`,
    'line-height': `${style.lineHeight}px`,
    color: style.textColor,
    padding: `${style.padding}px`,
    'text-align': ['left', 'center', 'right'][style.align] || 'left',
  }
  if (style.type === 1 && imageUrl) {
    css['border-style'] = 'solid'
    css['border-width'] = `${style.top}px ${style.right}px ${style.bottom}px ${style.left}px`
    css['border-color'] = 'transparent'
    css['border-image-source'] = `url("${imageUrl}")`
    css['border-image-slice'] = `${style.top} ${style.right} ${style.bottom} ${style.left}`
    css['border-image-width'] = `${style.top}px ${style.right}px ${style.bottom}px ${style.left}px`
    css['border-image-repeat'] = style.fill === 1 ? 'repeat' : 'stretch'
    css['background-color'] = colorWithOpacity(style.background, style.opacity)
    css['background-clip'] = 'padding-box'
  } else {
    css['background-color'] = colorWithOpacity(style.background, style.opacity)
    css['border-radius'] = `${style.radius}px`
    if (style.borderWidth > 0) {
      css.border = `${style.borderWidth}px solid ${style.borderColor}`
    }
  }
  return css
}
