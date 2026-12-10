import assert from 'node:assert/strict'
import test from 'node:test'
import {commonmark} from 'commonmark.json'
import {micromark} from 'micromark'

const hasOwnProperty = {}.hasOwnProperty

const options = {allowDangerousHtml: true, allowDangerousProtocol: true}

/**
 * Spec examples skipped because this project intentionally changes hard line
 * breaks:
 * * two or more trailing spaces stay as text instead of forming a break
 * * a backslash break compiles to `<br>` instead of `<br />`
 *
 * Keyed by `[section, index]` as grouped below.
 *
 * @type {ReadonlySet<string>}
 */
const skipped = new Set([
  'Backslash escapes:4',
  'Paragraphs:7',
  'Hard line breaks:0',
  'Hard line breaks:1',
  'Hard line breaks:2',
  'Hard line breaks:3',
  'Hard line breaks:4',
  'Hard line breaks:5',
  'Hard line breaks:6'
])

/** @type {Record<string, Array<{input: string, output: string}>>} */
const sections = {}
let index = -1

while (++index < commonmark.length) {
  const d = commonmark[index]
  const list = sections[d.section] || (sections[d.section] = [])
  list.push({input: d.markdown, output: d.html})
}

test('commonmark', async function (t) {
  /** @type {string} */
  let key

  for (key in sections) {
    if (!hasOwnProperty.call(sections, key)) {
      continue
    }

    const section = sections[key]
    let index = -1

    while (++index < section.length) {
      const d = section[index]

      await t.test(
        key + ' (' + index + ')',
        {
          skip: skipped.has(key + ':' + index)
            ? 'hard line breaks are changed on purpose'
            : undefined
        },
        async function () {
          assert.equal(micromark(d.input, options), d.output)
        }
      )
    }
  }
})
