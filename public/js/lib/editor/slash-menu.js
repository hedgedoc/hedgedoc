import '../../../css/ui/slash-menu.css'

function block (lang, body, cursor) {
  const snippet = '```' + lang + '\n' + body + '\n```\n'
  return { snippet, cursor }
}

function callout (id, label, kind, icon) {
  const keywords = [kind, label]
  const snippet = ':::' + kind + '\n\n:::\n'
  const cursor = { line: 1, ch: 0 }
  return { id, label, icon, keywords, snippet, cursor }
}

const COMMANDS = [
  {
    id: 'h2',
    label: '二级标题',
    icon: 'fa-header',
    keywords: ['h2', 'heading', '标题'],
    snippet: '## ',
    cursor: { line: 0, ch: 3 }
  },
  {
    id: 'h3',
    label: '三级标题',
    icon: 'fa-header',
    keywords: ['h3', 'heading', '标题'],
    snippet: '### ',
    cursor: { line: 0, ch: 4 }
  },
  {
    id: 'ul',
    label: '无序列表',
    icon: 'fa-list-ul',
    keywords: ['ul', 'list', '无序', '列表'],
    snippet: '- ',
    cursor: { line: 0, ch: 2 }
  },
  {
    id: 'ol',
    label: '有序列表',
    icon: 'fa-list-ol',
    keywords: ['ol', 'number', '有序', '列表'],
    snippet: '1. ',
    cursor: { line: 0, ch: 3 }
  },
  {
    id: 'task',
    label: '任务列表',
    icon: 'fa-check-square-o',
    keywords: ['task', 'todo', 'checkbox', '任务'],
    snippet: '- [ ] ',
    cursor: { line: 0, ch: 6 }
  },
  {
    id: 'quote',
    label: '引用',
    icon: 'fa-quote-left',
    keywords: ['quote', 'blockquote', '引用'],
    snippet: '> ',
    cursor: { line: 0, ch: 2 }
  },
  {
    id: 'code',
    label: '代码块',
    icon: 'fa-code',
    keywords: ['code', 'fence', '代码'],
    snippet: '```\n\n```\n',
    cursor: { line: 1, ch: 0 }
  },
  {
    id: 'math',
    label: '公式',
    icon: 'fa-superscript',
    keywords: ['math', 'latex', '公式'],
    snippet: '$$\n\n$$\n',
    cursor: { line: 1, ch: 0 }
  },
  {
    id: 'draw',
    label: '代码绘图',
    icon: 'fa-paint-brush',
    keywords: ['diagram', 'mermaid', '绘图', '图'],
    children: [
      Object.assign({
        id: 'mermaid',
        label: 'Mermaid',
        icon: 'fa-share-alt',
        keywords: ['mermaid']
      }, block('mermaid', 'graph TD\n  A[开始] --> B[结束]', { line: 1, ch: 0 })),
      Object.assign({
        id: 'sequence',
        label: '时序图',
        icon: 'fa-exchange',
        keywords: ['sequence', '时序']
      }, block('sequence', 'Alice->Bob: 你好\nBob-->Alice: 收到', { line: 1, ch: 0 })),
      Object.assign({
        id: 'graphviz',
        label: 'Graphviz',
        icon: 'fa-sitemap',
        keywords: ['graphviz', 'dot']
      }, block('graphviz', 'digraph {\n  A -> B\n}', { line: 1, ch: 0 })),
      Object.assign({
        id: 'abc',
        label: '乐谱',
        icon: 'fa-music',
        keywords: ['abc', 'music', '乐谱']
      }, block('abc', 'X:1\nT:Title\nK:C\nCDEF GABc |', { line: 1, ch: 0 }))
    ]
  },
  {
    id: 'callout',
    label: '高亮块',
    icon: 'fa-lightbulb-o',
    keywords: ['callout', 'alert', '高亮', '提示'],
    children: [
      callout('info', '信息', 'info', 'fa-info-circle'),
      callout('success', '成功', 'success', 'fa-check-circle'),
      callout('warning', '警告', 'warning', 'fa-exclamation-triangle'),
      callout('danger', '危险', 'danger', 'fa-times-circle')
    ]
  },
  {
    id: 'image',
    label: '图片',
    icon: 'fa-picture-o',
    keywords: ['image', 'img', '图片'],
    snippet: '![](https://)',
    cursor: { line: 0, ch: 4 }
  },
  {
    id: 'table',
    label: '表格',
    icon: 'fa-table',
    keywords: ['table', '表格'],
    children: [
      {
        id: 'table-2',
        label: '2 列',
        icon: 'fa-table',
        keywords: ['2'],
        snippet: '|  |  |\n| --- | --- |\n|  |  |\n',
        cursor: { line: 0, ch: 2 }
      },
      {
        id: 'table-3',
        label: '3 列',
        icon: 'fa-table',
        keywords: ['3'],
        snippet: '|  |  |  |\n| --- | --- | --- |\n|  |  |  |\n|  |  |  |\n',
        cursor: { line: 0, ch: 2 }
      }
    ]
  },
  {
    id: 'emoji',
    label: 'emoji',
    icon: 'fa-smile-o',
    keywords: ['emoji', '表情'],
    snippet: ':',
    cursor: { line: 0, ch: 1 }
  },
  {
    id: 'upload',
    label: '附件',
    icon: 'fa-paperclip',
    keywords: ['upload', 'file', '附件', '上传'],
    action: 'upload'
  },
  {
    id: 'link',
    label: '链接',
    icon: 'fa-link',
    keywords: ['link', 'url', '链接'],
    snippet: '[文字](https://)',
    cursor: { line: 0, ch: 1 }
  },
  {
    id: 'hr',
    label: '水平线',
    icon: 'fa-minus',
    keywords: ['hr', 'line', 'divider', '分割线', '水平线'],
    snippet: '---\n',
    cursor: { line: 1, ch: 0 }
  },
  Object.assign({
    id: 'mindmap',
    label: '脑图',
    icon: 'fa-sitemap',
    keywords: ['mindmap', '脑图', '思维导图']
  }, block('mermaid', 'mindmap\n  root((主题))\n    分支一\n    分支二', { line: 2, ch: 2 })),
  Object.assign({
    id: 'flowchart',
    label: '流程图',
    icon: 'fa-random',
    keywords: ['flow', 'flowchart', '流程']
  }, block('mermaid', 'flowchart TD\n  A[开始] --> B{判断}\n  B -->|是| C[处理]\n  B -->|否| D[结束]', { line: 1, ch: 0 })),
  {
    id: 'embed',
    label: '第三方',
    icon: 'fa-cube',
    keywords: ['embed', 'youtube', '第三方'],
    children: [
      {
        id: 'youtube',
        label: 'YouTube',
        icon: 'fa-youtube-play',
        keywords: ['youtube'],
        snippet: '{%youtube  %}',
        cursor: { line: 0, ch: 10 }
      },
      {
        id: 'vimeo',
        label: 'Vimeo',
        icon: 'fa-vimeo',
        keywords: ['vimeo'],
        snippet: '{%vimeo  %}',
        cursor: { line: 0, ch: 8 }
      },
      {
        id: 'pdf',
        label: 'PDF',
        icon: 'fa-file-pdf-o',
        keywords: ['pdf'],
        snippet: '{%pdf https:// %}',
        cursor: { line: 0, ch: 6 }
      },
      {
        id: 'gist',
        label: 'Gist',
        icon: 'fa-github',
        keywords: ['gist', 'github'],
        snippet: '{%gist  %}',
        cursor: { line: 0, ch: 7 }
      },
      {
        id: 'slideshare',
        label: 'SlideShare',
        icon: 'fa-slideshare',
        keywords: ['slideshare'],
        snippet: '{%slideshare  %}',
        cursor: { line: 0, ch: 13 }
      },
      {
        id: 'speakerdeck',
        label: 'Speaker Deck',
        icon: 'fa-desktop',
        keywords: ['speakerdeck'],
        snippet: '{%speakerdeck  %}',
        cursor: { line: 0, ch: 14 }
      }
    ]
  }
]

const QUERY_PATTERN = /^[\w\u4e00-\u9fff-]*$/

export function attachSlashMenu (cm) {
  let slashPos = null
  let query = ''
  let activeIndex = 0
  let subIndex = 0
  let submenuFocus = false
  let matches = COMMANDS.slice()
  const menu = $('<div class="slash-menu" role="listbox" hidden></div>')
  const submenu = $('<div class="slash-menu slash-menu-sub" role="listbox" hidden></div>')
  menu.appendTo(document.body)
  submenu.appendTo(document.body)

  menu.add(submenu).on('mousedown', function (event) {
    event.preventDefault()
  })

  menu.on('mouseenter', '.slash-menu-item', function () {
    if (submenuFocus) return
    const index = Number($(this).attr('data-index'))
    if (index === activeIndex) return
    activeIndex = index
    subIndex = 0
    markActive()
    renderSubmenu()
    placeSubmenu()
  })

  menu.on('click', '.slash-menu-item', function (event) {
    event.preventDefault()
    const command = matches[Number($(this).attr('data-index'))]
    if (!command) return
    if (command.children) {
      activeIndex = Number($(this).attr('data-index'))
      submenuFocus = true
      subIndex = 0
      markActive()
      renderSubmenu()
      placeSubmenu()
      return
    }
    apply(command)
  })

  submenu.on('click', '.slash-menu-item', function (event) {
    event.preventDefault()
    const child = currentChildren()[Number($(this).attr('data-index'))]
    if (child) apply(child)
  })

  $(document).on('mousedown', function (event) {
    if (!isOpen()) return
    if ($(event.target).closest('.slash-menu').length) return
    close()
  })

  cm.getInputField().addEventListener('keydown', function (event) {
    if (!isOpen()) return
    if (!matches.length && (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'Enter')) {
      close()
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      event.stopPropagation()
      move(-1)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      event.stopPropagation()
      move(1)
    } else if (event.key === 'ArrowRight') {
      if (!currentParent() || !currentParent().children || submenuFocus) return
      event.preventDefault()
      event.stopPropagation()
      submenuFocus = true
      subIndex = 0
      markActive()
      renderSubmenu()
    } else if (event.key === 'ArrowLeft') {
      if (!submenuFocus) return
      event.preventDefault()
      event.stopPropagation()
      submenuFocus = false
      markActive()
      renderSubmenu()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      event.stopPropagation()
      confirmActive()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      if (submenuFocus) {
        submenuFocus = false
        markActive()
        renderSubmenu()
        return
      }
      close()
    }
  }, true)

  cm.on('inputRead', function (instance, change) {
    if (!canEdit()) return
    if (!change || change.origin !== '+input') return
    if (!change.text || change.text.length !== 1 || change.text[0] !== '/') return
    const before = instance.getLine(change.from.line).slice(0, change.from.ch)
    if (before.length > 0 && !/\s$/.test(before)) return
    slashPos = { line: change.from.line, ch: change.from.ch }
    activeIndex = 0
    subIndex = 0
    submenuFocus = false
    refresh()
  })

  cm.on('cursorActivity', function () {
    if (!isOpen()) return
    refresh()
  })

  cm.on('scroll', function () {
    if (!isOpen()) return
    if (!position()) close()
  })

  cm.on('blur', function () {
    if (!isOpen()) return
    window.setTimeout(function () {
      if (menu.is(':hover') || submenu.is(':hover')) return
      close()
    }, 0)
  })

  $(window).on('resize', function () {
    if (!isOpen()) return
    if (!position()) close()
  })

  function canEdit () {
    return !cm.getOption('readOnly')
  }

  function isOpen () {
    return slashPos !== null
  }

  function readQuery () {
    if (!slashPos) return null
    const cursor = cm.getCursor()
    if (cursor.line !== slashPos.line || cursor.ch < slashPos.ch) return null
    const text = cm.getRange(slashPos, cursor)
    if (text.charAt(0) !== '/') return null
    const next = text.slice(1)
    if (!QUERY_PATTERN.test(next)) return null
    return next
  }

  function commandMatches (command, needle) {
    if (!needle) return true
    if (command.label.toLowerCase().indexOf(needle) === 0) return true
    return (command.keywords || []).some(function (keyword) {
      return keyword.toLowerCase().indexOf(needle) === 0
    })
  }

  function parentMatches (command, needle) {
    if (commandMatches(command, needle)) return true
    return (command.children || []).some(function (child) {
      return commandMatches(child, needle)
    })
  }

  function currentParent () {
    return matches[activeIndex] || null
  }

  function currentChildren () {
    const parent = currentParent()
    if (!parent || !parent.children) return []
    if (!query) return parent.children
    const filtered = parent.children.filter(function (child) {
      return commandMatches(child, query)
    })
    return filtered.length ? filtered : parent.children
  }

  function refresh () {
    const nextQuery = readQuery()
    if (nextQuery === null) {
      close()
      return
    }
    query = nextQuery.toLowerCase()
    submenuFocus = false
    subIndex = 0
    matches = COMMANDS.filter(function (command) {
      return parentMatches(command, query)
    })
    if (activeIndex >= matches.length) activeIndex = 0
    render()
    if (!position()) close()
  }

  function itemButton (command, index, selected) {
    const item = $('<button type="button" class="slash-menu-item" role="option"></button>')
    item.attr('data-id', command.id)
    item.attr('data-index', index)
    item.toggleClass('is-active', selected)
    item.attr('aria-selected', selected ? 'true' : 'false')
    const main = $('<span class="slash-menu-main"></span>')
    main.append($('<i class="fa fa-fw slash-menu-icon"></i>').addClass(command.icon || 'fa-angle-right'))
    main.append($('<span class="slash-menu-label"></span>').text(command.label))
    item.append(main)
    if (command.children) {
      item.append($('<i class="fa fa-angle-right slash-menu-chevron"></i>'))
    }
    return item
  }

  function render () {
    menu.empty()
    if (!matches.length) {
      menu.append($('<div class="slash-menu-empty"></div>').text('无匹配'))
      submenu.prop('hidden', true).empty()
      return
    }
    matches.forEach(function (command, index) {
      menu.append(itemButton(command, index, !submenuFocus && index === activeIndex))
    })
    const active = menu.children().get(activeIndex)
    if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest' })
    renderSubmenu()
  }

  function renderSubmenu () {
    const children = currentChildren()
    submenu.empty()
    if (!children.length) {
      submenu.prop('hidden', true)
      return
    }
    children.forEach(function (command, index) {
      submenu.append(itemButton(command, index, submenuFocus && index === subIndex))
    })
    submenu.prop('hidden', false)
    if (submenuFocus) {
      const active = submenu.children().get(subIndex)
      if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest' })
    }
  }

  function markActive () {
    menu.children('.slash-menu-item').each(function (index, element) {
      const selected = !submenuFocus && index === activeIndex
      $(element).toggleClass('is-active', selected).attr('aria-selected', selected ? 'true' : 'false')
    })
    submenu.children('.slash-menu-item').each(function (index, element) {
      const selected = submenuFocus && index === subIndex
      $(element).toggleClass('is-active', selected).attr('aria-selected', selected ? 'true' : 'false')
    })
  }

  function position () {
    if (!slashPos) return false
    const coords = cm.cursorCoords(true, 'page')
    const top = coords.bottom - window.scrollY
    const left = coords.left - window.scrollX
    if (top < 0 || top > window.innerHeight || left < 0 || left > window.innerWidth) {
      return false
    }
    menu.prop('hidden', false)
    menu.css({ top: top + 'px', left: left + 'px' })
    const rect = menu.get(0).getBoundingClientRect()
    let nextLeft = left
    let nextTop = top
    if (rect.right > window.innerWidth - 8) {
      nextLeft = Math.max(8, window.innerWidth - rect.width - 8)
    }
    if (rect.bottom > window.innerHeight - 8) {
      nextTop = Math.max(8, coords.top - window.scrollY - rect.height - 4)
    }
    menu.css({ top: nextTop + 'px', left: nextLeft + 'px' })
    placeSubmenu()
    return true
  }

  function placeSubmenu () {
    if (submenu.prop('hidden')) return
    const rect = menu.get(0).getBoundingClientRect()
    submenu.css({ top: rect.top + 'px', left: (rect.right + 6) + 'px' })
    const subRect = submenu.get(0).getBoundingClientRect()
    if (subRect.right > window.innerWidth - 8) {
      submenu.css({ left: Math.max(8, rect.left - subRect.width - 6) + 'px' })
    }
    const placed = submenu.get(0).getBoundingClientRect()
    if (placed.bottom > window.innerHeight - 8) {
      submenu.css({ top: Math.max(8, window.innerHeight - placed.height - 8) + 'px' })
    }
  }

  function move (delta) {
    if (submenuFocus) {
      const children = currentChildren()
      if (!children.length) return
      subIndex = (subIndex + delta + children.length) % children.length
      markActive()
      const active = submenu.children().get(subIndex)
      if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest' })
      return
    }
    if (!matches.length) return
    activeIndex = (activeIndex + delta + matches.length) % matches.length
    subIndex = 0
    markActive()
    renderSubmenu()
    placeSubmenu()
    const active = menu.children().get(activeIndex)
    if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest' })
  }

  function confirmActive () {
    if (submenuFocus) {
      const child = currentChildren()[subIndex]
      if (child) apply(child)
      return
    }
    const command = currentParent()
    if (!command) return
    if (command.children) {
      submenuFocus = true
      subIndex = 0
      markActive()
      renderSubmenu()
      placeSubmenu()
      return
    }
    apply(command)
  }

  function apply (command) {
    if (!canEdit() || !slashPos) return
    const from = slashPos
    const to = cm.getCursor()
    close()
    cm.focus()
    if (command.action === 'upload') {
      cm.replaceRange('', from, to)
      const input = document.querySelector('#uploadImage input')
      if (input) {
        input.click()
        return
      }
      cm.replaceRange('![](https://)', from, from)
      cm.setCursor({ line: from.line, ch: from.ch + 4 })
      return
    }
    cm.replaceRange(command.snippet, from, to)
    const cursor = command.cursor.line === 0
      ? { line: from.line, ch: from.ch + command.cursor.ch }
      : { line: from.line + command.cursor.line, ch: command.cursor.ch }
    cm.setCursor(cursor)
  }

  function close () {
    slashPos = null
    query = ''
    matches = COMMANDS.slice()
    activeIndex = 0
    subIndex = 0
    submenuFocus = false
    menu.prop('hidden', true).empty()
    submenu.prop('hidden', true).empty()
  }
}
