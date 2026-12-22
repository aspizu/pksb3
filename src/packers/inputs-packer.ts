export class InputsPacker extends Packer {
    override pack(): void {
        for (let target of this._project.targets) {
            for (let block of Object.values(target.blocks)) {
                if (Array.isArray(block)) continue
                this._packBlock(block)
            }
        }
    }

    private _packBlock(block: Sb3Block): void {
        for (let input of Object.values(block.inputs ?? {})) {
            for (let index of input.keys()) {
                this._packColor(input, index)
                this._packText(input, index)
            }
        }
    }

    private _packColor(input: Sb3Input, index: number): void {
        let primitive = input[index]
        if (!Array.isArray(primitive) || primitive[0] !== 9) return
        input[index] = [4, Number.parseInt(primitive[1].slice(1), 16)]
    }

    private _packText(input: Sb3Input, index: number): void {
        let primitive = input[index]
        if (!Array.isArray(primitive) || primitive[0] !== 10) return
        input[index] = [4, primitive[1]]
    }
}

import type {Sb3Block, Sb3Input} from "../sb3.ts"
import {Packer} from "./packer.ts"
