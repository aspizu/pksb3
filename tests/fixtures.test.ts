let fixtures = join(import.meta.dirname, "../fixtures")

for (let input of await glob("**/input.json", {cwd: fixtures})) {
  await test(input, async () => {
    let fixture = join(fixtures, input)
    let temporary = await mkdtemp(join(tmpdir(), "pksb3-fixture-"))
    try {
      let output = join(temporary, "output.json")
      execFileSync(
        "patch",
        ["--batch", "--fuzz=0", "--output", output, "input.json", "packed.patch"],
        {cwd: dirname(fixture)},
      )
      let project = sb3Validator.parse(await readFile(fixture, "utf8"))
      let expected: unknown = JSON.parse(await readFile(output, "utf8"))
      for (let Packer of packers) {
        new Packer(project).pack()
      }
      assert.deepEqual(project, expected)
      assert.equal(sb3Validator.validate(project, JSON.stringify(project)), null)
    } finally {
      await rm(temporary, {recursive: true, force: true})
    }
  })
}

import assert from "node:assert/strict"
import {execFileSync} from "node:child_process"
import {mkdtemp, readFile, rm} from "node:fs/promises"
import {tmpdir} from "node:os"
import {dirname, join} from "node:path"
import {test} from "node:test"

import {glob} from "glob"

import {packers} from "../src/packers/index.ts"
import {sb3Validator} from "../src/sb3-validator.ts"
