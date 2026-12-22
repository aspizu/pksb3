let SOUP =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#%()*+,-./:;=?@[]^_`{|}~"

class IdentifierGenerator {
  private _index = 0

  generate(skippedIds: Set<string>): string {
    let id = this._next()
    while (skippedIds.has(id)) {
      id = this._next()
    }
    return id
  }

  generateProcedure(code: string): string {
    let name = this._next()
    while (name.trim() !== name || /[%\\]/.test(name)) {
      name = this._next()
    }
    return [name, ...(code.match(/(?<!\\)%[nbs]/g) ?? [])].join(" ")
  }

  private _next(): string {
    let i = this._index++
    let str = ""
    while (i >= 0) {
      str = SOUP[i % SOUP.length] + str
      i = Math.floor(i / SOUP.length) - 1
    }
    return str
  }
}

export type IdentifierType = "Block" | "Variable" | "List" | "Argument" | "Procedure"

export interface Identifier {
  type: IdentifierType
  value: string
  references: Reference[]
}

export function renameIdentifiers(
  identifiers: Iterable<Identifier>,
  skippedIds: Set<string>,
): void {
  let frequencies: Identifier[][] = []
  for (let identifier of identifiers) {
    let count = identifier.references.length
    let bucket = frequencies[count] ?? []
    bucket.push(identifier)
    frequencies[count] = bucket
  }
  let generator = new IdentifierGenerator()
  let procedures = new IdentifierGenerator()
  for (let identifier of frequencies.reverse().flat()) {
    let value =
      identifier.type === "Procedure"
        ? procedures.generateProcedure(identifier.value)
        : generator.generate(skippedIds)
    for (let reference of identifier.references) {
      renameReference(reference, value)
    }
  }
}

import {renameReference} from "./identifier-reference.ts"
import type {Reference} from "./identifier-reference.ts"
