let MONITOR_DEFAULTS = {
  mode: "default",
  spriteName: null,
  sliderMin: 0,
  sliderMax: 100,
  isDiscrete: true,
  width: 0,
  height: 0,
  x: null,
  y: null,
}

export class MetadataPacker extends Packer {
  override pack(): void {
    delete this._project.extensions
    delete this._project.meta.agent
    delete this._project.meta.origin
    delete this._project.meta.vm
    this._removeUnusedMonitors()
  }

  private _removeUnusedMonitors(): void {
    if (this._project.monitors === undefined) return
    let shownIds = this._collectShownMonitorIds()
    this._project.monitors = this._project.monitors.filter(
      (monitor) => monitor.visible !== false || shownIds.has(monitor.id),
    )
    if (this._project.monitors.length === 0) {
      delete this._project.monitors
      return
    }
    for (let monitor of this._project.monitors) {
      this._removeDefaults(monitor, MONITOR_DEFAULTS)
    }
  }

  private _collectShownMonitorIds(): Set<string> {
    let ids = new Set<string>()
    for (let target of this._project.targets) {
      for (let block of this._blocks(target)) {
        this._collectShownMonitor(block, ids)
      }
    }
    return ids
  }

  private _collectShownMonitor(block: Sb3Block, ids: Set<string>): void {
    let field: Sb3Field | undefined
    if (block.opcode === "data_showvariable") {
      field = block.fields?.["VARIABLE"]
    } else if (block.opcode === "data_showlist") {
      field = block.fields?.["LIST"]
    }
    if (field?.[1] !== undefined) {
      ids.add(field[1])
    }
  }
}

import type {Sb3Block, Sb3Field} from "../sb3.ts"
import {Packer} from "./packer.ts"
