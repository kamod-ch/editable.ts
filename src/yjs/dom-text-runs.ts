import { getBlockOperationText, stripInternalChars } from '../operation-text-model.js'
import { OPERATION_LINE_BREAK } from '../operation-types.js'
import * as nodeType from '../node-type.js'
import type * as Y from 'yjs'
import { hostDomHasFormattingMarkup } from '../dom-text-runs.js'
import { defaultInlineFormatRegistry, type InlineFormatRegistry } from '../inline-format-codec.js'

export {
  buildLinkFormatAttributes,
  buildToggleFormatAttributes,
  getBlockTextRuns,
  hostDomHasFormattingMarkup,
  textRunsToPlainText,
  type TextRun
} from '../dom-text-runs.js'

/**
 * Applies inline formats from markup tags when run extraction produced plain text only.
 * Formats each element's own operation-text span, including repeated phrases only once.
 */
export function applyHostInlineMarkupToYText(
  yText: Y.Text,
  host: HTMLElement,
  doc: Document,
  registry: InlineFormatRegistry = defaultInlineFormatRegistry
): boolean {
  if (!hostDomHasFormattingMarkup(host, registry)) return false

  const plain = getBlockOperationText(host)
  if (yText.toString() !== plain) return false

  let applied = false
  let offset = 0

  const walk = (node: Node): void => {
    if (node.nodeType === nodeType.textNode) {
      offset += stripInternalChars((node as Text).data).length
      return
    }
    if (node.nodeType !== nodeType.elementNode) return

    const element = node as Element
    if (element.getAttribute('data-editable') === 'remove') return
    if (element.nodeName === 'BR') {
      offset += OPERATION_LINE_BREAK.length
      return
    }

    const start = offset
    for (let child = element.firstChild; child; child = child.nextSibling) walk(child)
    if (element === host) return

    const length = offset - start
    if (length <= 0) return

    for (const codec of registry.codecsForTag(element.nodeName)) {
      if (codec.yjsKey === 'link') continue
      const value = codec.readDomElement(element, doc)
      if (value === undefined) continue

      const format = registry.toYTextFormatMap({ [codec.yjsKey]: value }, doc)
      if (Object.keys(format).length === 0) continue
      yText.format(start, length, format)
      applied = true
    }
  }

  walk(host)
  return applied
}
