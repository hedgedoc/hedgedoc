import '../../../css/ui/mobile-toolbar.css'
import appState from '../appState'
import modeType from '../modeType'

const ACTIONS = [
  { id: 'heading', label: '#', title: '标题' },
  { id: 'list', label: '-', title: '无序列表' },
  { id: 'task', label: '☐', title: '任务列表' },
  { id: 'bold', label: 'B', title: '加粗' },
  { id: 'code', label: '`', title: '行内代码' },
  { id: 'fence', label: '</>', title: '代码块' },
  { id: 'indent', label: '→', title: '缩进' },
  { id: 'outdent', label: '←', title: '反缩进' },
  { id: 'undo', label: '↶', title: '撤销' },
  { id: 'redo', label: '↷', title: '重做' }
]

function prefixLines (cm, prefix) {
  const selections = cm.listSelections()
  const hasSelection = selections.some(function (selection) { return !selection.empty() })
  if (!hasSelection) {
    cm.replaceSelection(prefix)
    cm.focus()
    return
  }
  const ranges = selections.map(function (selection) {
    return { from: selection.from(), to: selection.to() }
  }).sort(function (a, b) {
    return b.from.line - a.from.line
  })
  cm.operation(function () {
    ranges.forEach(function (range) {
      const start = { line: range.from.line, ch: 0 }
      const end = { line: range.to.line, ch: cm.getLine(range.to.line).length }
      let text = cm.getRange(start, end)
      text = prefix + text.replace(/\n/g, '\n' + prefix)
      cm.replaceRange(text, start, end)
    })
  })
  cm.focus()
}

function wrapSelection (cm, marker) {
  const selected = cm.getSelection()
  if (selected) {
    cm.replaceSelection(marker + selected + marker)
  } else {
    const cursor = cm.getCursor()
    cm.replaceSelection(marker + marker)
    cm.setCursor({ line: cursor.line, ch: cursor.ch + marker.length })
  }
  cm.focus()
}

function insertFence (cm) {
  const selected = cm.getSelection()
  if (selected) {
    cm.replaceSelection('```\n' + selected + '\n```\n')
    cm.focus()
    return
  }
  const cursor = cm.getCursor()
  cm.replaceSelection('```\n\n```\n')
  cm.setCursor({ line: cursor.line + 1, ch: 0 })
  cm.focus()
}

function runAction (cm, id) {
  if (cm.getOption('readOnly')) return
  if (id === 'heading') {
    prefixLines(cm, '#')
  } else if (id === 'list') {
    prefixLines(cm, '- ')
  } else if (id === 'task') {
    prefixLines(cm, '- [ ] ')
  } else if (id === 'bold') {
    wrapSelection(cm, '**')
  } else if (id === 'code') {
    wrapSelection(cm, '`')
  } else if (id === 'fence') {
    insertFence(cm)
  } else if (id === 'indent') {
    cm.execCommand('indentMore')
    cm.focus()
  } else if (id === 'outdent') {
    cm.execCommand('indentLess')
    cm.focus()
  } else if (id === 'undo') {
    cm.undo()
    cm.focus()
  } else if (id === 'redo') {
    cm.redo()
    cm.focus()
  }
}

export function attachMobileToolbar (cm) {
  const narrowMedia = window.matchMedia('(max-width: 768px)')
  const bar = $('<div class="mobile-symbol-bar" role="toolbar" aria-label="符号快捷栏"></div>')
  ACTIONS.forEach(function (action) {
    const button = $('<button type="button" class="mobile-symbol-btn"></button>')
    button.attr('title', action.title)
    button.attr('aria-label', action.title)
    button.text(action.label)
    button.on('pointerdown', function (event) {
      event.preventDefault()
      runAction(cm, action.id)
    })
    bar.append(button)
  })
  bar.appendTo(document.body)

  function updateOffset () {
    const viewport = window.visualViewport
    if (!viewport) {
      bar.css({ bottom: '0px', left: '0px', width: '100%' })
      return
    }
    const keyboardOffset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
    bar.css({
      bottom: keyboardOffset + 'px',
      left: viewport.offsetLeft + 'px',
      width: viewport.width + 'px'
    })
  }

  function sync () {
    const visible = narrowMedia.matches && appState.currentMode === modeType.edit
    bar.toggleClass('is-visible', visible)
    $(document.body).toggleClass('mobile-toolbar-open', visible)
    if (visible) updateOffset()
  }

  if (narrowMedia.addEventListener) {
    narrowMedia.addEventListener('change', sync)
  } else if (narrowMedia.addListener) {
    narrowMedia.addListener(sync)
  }
  $(window).on('resize', sync)
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', function () {
      if (bar.hasClass('is-visible')) updateOffset()
    })
    window.visualViewport.addEventListener('scroll', function () {
      if (bar.hasClass('is-visible')) updateOffset()
    })
  }
  sync()

  return { sync }
}
