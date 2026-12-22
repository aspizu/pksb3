export abstract class Packer {
  protected readonly _project: Sb3Project

  constructor(project: Sb3Project) {
    this._project = project
  }

  abstract pack(): void

  protected _blocks(target: Sb3Target): Sb3Block[] {
    return Object.values(target.blocks).filter(
      (block): block is Sb3Block => !Array.isArray(block),
    )
  }

  protected _removeDefaults<T extends object>(item: T, defaults: Partial<T>): void {
    for (let key in defaults) {
      if (item[key] === defaults[key]) {
        delete item[key]
      }
    }
  }
}

import type {Sb3Block, Sb3Project, Sb3Target} from "../sb3.ts"
