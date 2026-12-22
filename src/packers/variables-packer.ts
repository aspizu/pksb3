export class VariablesPacker extends Packer {
  override pack(): void {
    let monitored = this._collectMonitoredIds()
    let used = new Set(monitored)
    for (let target of this._project.targets) {
      for (let block of Object.values(target.blocks)) {
        this._collectBlockReferences(block, used)
      }
    }
    for (let target of this._project.targets) {
      let keepDefaults = target.isStage ? used : monitored
      this._pruneDefinitions(target.variables, used, keepDefaults)
      this._pruneDefinitions(target.lists, used, keepDefaults)
    }
  }

  private _pruneDefinitions(
    definitions: Record<string, Sb3Variable | Sb3List> | undefined,
    used: Set<string>,
    keepDefaults: Set<string>,
  ): void {
    if (!definitions) return
    for (let [id, definition] of Object.entries(definitions)) {
      if (keepDefaults.has(id)) continue
      if (!used.has(id) || this._hasDefaultValue(definition)) {
        delete definitions[id]
      }
    }
  }

  private _hasDefaultValue(definition: Sb3Variable | Sb3List): boolean {
    if (definition[2] === true) return false
    let value = definition[1]
    return value === 0 || (Array.isArray(value) && value.length === 0)
  }

  private _collectMonitoredIds(): Set<string> {
    let ids = new Set<string>()
    for (let monitor of this._project.monitors ?? []) {
      if (
        monitor.opcode === "data_variable" ||
        monitor.opcode === "data_listcontents"
      ) {
        ids.add(monitor.id)
      }
    }
    return ids
  }

  private _collectBlockReferences(
    block: Sb3Block | Sb3TopLevelPrimitive,
    ids: Set<string>,
  ): void {
    if (Array.isArray(block)) {
      ids.add(block[2])
      return
    }
    for (let name of ["VARIABLE", "LIST"]) {
      let id = block.fields?.[name]?.[1]
      if (id === undefined) continue
      ids.add(id)
    }
    for (let value of Object.values(block.inputs ?? {}).flat()) {
      if (Array.isArray(value) && (value[0] === 12 || value[0] === 13)) {
        ids.add(value[2])
      }
    }
  }
}

import type {Sb3Block, Sb3List, Sb3TopLevelPrimitive, Sb3Variable} from "../sb3.ts"
import {Packer} from "./packer.ts"
