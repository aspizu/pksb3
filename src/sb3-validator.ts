function _isObject(value: unknown): value is object {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function _hasProjectStructure(value: unknown): value is Sb3Project {
  if (!_isObject(value)) return false
  if (!("meta" in value) || !_isObject(value.meta)) return false
  if (!("targets" in value) || !Array.isArray(value.targets)) return false
  return value.targets.every((target: unknown) => {
    if (!_isObject(target)) return false
    if (!("blocks" in target) || !_isObject(target.blocks)) return false
    if (!("costumes" in target) || !Array.isArray(target.costumes)) return false
    return "sounds" in target && Array.isArray(target.sounds)
  })
}

export class SB3Validator {
  private readonly _validate: ValidateFunction

  constructor() {
    let ajv = new Ajv({strict: false})
    ajv.addSchema(definitions)
    this._validate = ajv.compile(schema)
  }

  parse(json: string): Sb3Project {
    let project: unknown = JSON.parse(json)
    if (!_hasProjectStructure(project)) {
      throw new TypeError("Invalid Scratch project structure")
    }
    return project
  }

  validate(project: unknown, json: string): string | null {
    if (this._validate(project)) return null
    return betterAjvErrors(schema, project, this._validate.errors ?? [], {json})
  }
}

export let sb3Validator = new SB3Validator()

import {Ajv} from "ajv"
import type {ValidateFunction} from "ajv"
import betterAjvErrors from "better-ajv-errors"

import type {Sb3Project} from "./sb3.ts"
import definitions from "./sb3_definitions.json" with {type: "json"}
import schema from "./sb3_schema.json" with {type: "json"}
