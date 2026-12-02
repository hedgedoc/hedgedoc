import TurndownService from 'turndown'
import { gfm } from 'turndown-plugin-gfm'

function createTurndown () {
  const service = new TurndownService({
    headingStyle: 'atx',
    codeBlockStyle: 'fenced',
    bulletListMarker: '-',
    emDelimiter: '*'
  })
  service.use(gfm)
  service.remove(['script', 'style', 'iframe', 'noscript', 'object', 'embed'])
  service.addRule('safeLink', {
    filter: 'a',
    replacement: function (content, node) {
      const href = node.getAttribute('href') || ''
      if (!/^https?:/i.test(href)) return content
      const text = (content.trim() || href).replace(/\]/g, '\\]')
      return '[' + text + '](' + href + ')'
    }
  })
  service.addRule('safeImage', {
    filter: 'img',
    replacement: function (content, node) {
      const src = node.getAttribute('src') || ''
      if (!/^https?:/i.test(src)) return ''
      const alt = (node.getAttribute('alt') || content || '').replace(/\]/g, '\\]')
      return '![' + alt + '](' + src + ')'
    }
  })
  return service
}

function hasMeaningfulHtml (html) {
  if (!html) return false
  return /<[a-z!/]/i.test(html)
}

export function attachPasteMarkdown (cm, options) {
  const isInCode = options && options.isInCode
  const service = createTurndown()

  cm.on('paste', function (instance, event) {
    if (!event || !event.clipboardData) return
    if (instance.getOption('readOnly')) return
    if (event.shiftKey && (event.ctrlKey || event.metaKey)) return
    if (typeof isInCode === 'function' && isInCode()) return

    const html = event.clipboardData.getData('text/html')
    if (!hasMeaningfulHtml(html)) return

    let markdown
    try {
      markdown = service.turndown(html).replace(/\n{3,}/g, '\n\n').trim()
    } catch (error) {
      if (error) return
    }
    if (!markdown) return

    event.preventDefault()
    instance.replaceSelection(markdown)
  })
}
