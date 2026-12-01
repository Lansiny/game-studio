// 地图事件实例：按条件选择页面，供运行时与渲染共用。
import type { Event, EventPage } from '@/types'
import type { Game } from './game'
import { evaluateConditions } from './conditions'

export class EventInstance {
  readonly data: Event

  constructor(data: Event) {
    this.data = data
  }

  get id(): number {
    return this.data.id
  }

  get x(): number {
    return this.data.x
  }

  get y(): number {
    return this.data.y
  }

  /** 从最后一页往前找第一个条件全部满足的页 */
  page(game: Game): EventPage | null {
    const pages = this.data.pages || []
    for (let i = pages.length - 1; i >= 0; i--) {
      const page = pages[i]
      if (evaluateConditions(page.conditions, game.conditionState())) return page
    }
    return null
  }
}
