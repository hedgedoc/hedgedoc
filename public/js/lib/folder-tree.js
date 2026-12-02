import '../../css/ui/folder-tree.css'

const OPEN_KEY = 'hedgedoc.folderTree.open'
let moveNoteId = null
let moveItems = []

function labelsFrom (container) {
  const sidebar = container.closest('.folder-sidebar')
  const data = sidebar.data() || {}
  return {
    all: data.all || 'All notes',
    ungrouped: data.ungrouped || 'Ungrouped'
  }
}

function loadOpenPaths () {
  const raw = window.localStorage.getItem(OPEN_KEY)
  if (raw == null) return null
  try {
    const list = JSON.parse(raw)
    return new Set(Array.isArray(list) ? list : [])
  } catch (err) {
    return new Set()
  }
}

function saveOpenPaths (openSet) {
  window.localStorage.setItem(OPEN_KEY, JSON.stringify(Array.from(openSet)))
}

function childNodes (node) {
  return Object.keys(node.children).map(function (key) {
    return node.children[key]
  }).sort(function (a, b) {
    return a.name.localeCompare(b.name)
  })
}

function countNotes (node) {
  let count = node.notes.length
  childNodes(node).forEach(function (child) {
    count += countNotes(child)
  })
  return count
}

function buildTree (items) {
  const root = { name: '', path: '', children: {}, notes: [] }
  items.forEach(function (item) {
    const parts = item.folderPath ? String(item.folderPath).split('/') : []
    let node = root
    let acc = ''
    if (!parts.length || !item.folderPath) {
      root.notes.push(item)
      return
    }
    parts.forEach(function (part) {
      acc = acc ? acc + '/' + part : part
      if (!node.children[part]) {
        node.children[part] = { name: part, path: acc, children: {}, notes: [] }
      }
      node = node.children[part]
    })
    node.notes.push(item)
  })
  return root
}

export function folderMatches (path, selected) {
  const current = path || ''
  if (selected === '') return current === ''
  return current === selected || current.indexOf(selected + '/') === 0
}

export function collectFolderPaths (items) {
  const seen = {}
  const paths = []
  items.forEach(function (item) {
    if (!item.folderPath) return
    const parts = String(item.folderPath).split('/')
    let acc = ''
    parts.forEach(function (part) {
      acc = acc ? acc + '/' + part : part
      if (!seen[acc]) {
        seen[acc] = true
        paths.push(acc)
      }
    })
  })
  paths.sort()
  return paths
}

function noteLink (item, serverurl, currentId) {
  return $('<a class="folder-tree-note">')
    .toggleClass('is-current', !!currentId && item.id === currentId)
    .attr('href', serverurl + '/' + item.id)
    .text(item.text || item.id)
}

function appendNotes (list, notes, serverurl, currentId) {
  notes.forEach(function (item) {
    list.append($('<li class="folder-tree-note-item">').append(noteLink(item, serverurl, currentId)))
  })
}

function collectAllPaths (node, into) {
  if (node.path) into.add(node.path)
  childNodes(node).forEach(function (child) {
    collectAllPaths(child, into)
  })
}

function appendFolder (list, node, openSet, options, labels) {
  const li = $('<li class="folder-tree-node">')
  const subfolders = childNodes(node)
  const showNotes = !(options.container && options.container.closest('#home-folder-sidebar').length)
  const expandable = subfolders.length > 0 || (showNotes && node.notes.length > 0)
  const open = expandable && openSet.has(node.path)
  const row = $('<div class="folder-tree-row">')
    .attr('data-path', node.path)
    .toggleClass('is-selected', options.selected === node.path)
  let caret
  if (expandable) {
    caret = $('<button type="button" class="folder-tree-caret">').text(open ? '▾' : '▸')
    caret.on('click', function (event) {
      event.preventDefault()
      event.stopPropagation()
      if (openSet.has(node.path)) openSet.delete(node.path)
      else openSet.add(node.path)
      saveOpenPaths(openSet)
      renderFolderTree(options.container, options.items, options)
    })
  } else {
    caret = $('<span class="folder-tree-caret is-leaf" aria-hidden="true"><i class="fa fa-folder-o"></i></span>')
  }
  const name = $('<button type="button" class="folder-tree-name">').text(node.path ? node.name : labels.ungrouped)
  name.on('click', function (event) {
    event.preventDefault()
    if (node.path && !openSet.has(node.path)) {
      openSet.add(node.path)
      saveOpenPaths(openSet)
    }
    if (options.onSelect) options.onSelect(node.path)
    renderFolderTree(options.container, options.items, options)
  })
  row.append(caret)
  row.append(name)
  row.append($('<span class="folder-tree-count">').text(String(countNotes(node))))
  li.append(row)
  if (open) {
    const nested = $('<ul>')
    childNodes(node).forEach(function (child) {
      appendFolder(nested, child, openSet, options, labels)
    })
    appendNotes(nested, node.notes, options.serverurl, options.currentId)
    li.append(nested)
  }
  list.append(li)
}

export function renderFolderTree (container, items, options) {
  const labels = labelsFrom(container)
  const tree = buildTree(items || [])
  if (loadOpenPaths() == null) {
    const opened = new Set([''])
    collectAllPaths(tree, opened)
    saveOpenPaths(opened)
  }
  const currentOpen = loadOpenPaths() || new Set()
  options.container = container
  options.items = items
  const root = $('<ul class="folder-tree">')
  const allRow = $('<button type="button" class="folder-tree-row">')
    .toggleClass('is-selected', options.selected == null)
  allRow.append($('<span class="folder-tree-caret" aria-hidden="true">'))
  allRow.append($('<span class="folder-tree-name">').text(labels.all))
  allRow.append($('<span class="folder-tree-count">').text(String((items || []).length)))
  allRow.on('click', function (event) {
    event.preventDefault()
    if (options.onSelect) options.onSelect(null)
    renderFolderTree(container, items, options)
  })
  root.append($('<li>').append(allRow))
  const ungrouped = { name: '', path: '', children: {}, notes: tree.notes }
  appendFolder(root, ungrouped, currentOpen, options, labels)
  childNodes(tree).forEach(function (child) {
    appendFolder(root, child, currentOpen, options, labels)
  })
  container.empty().append(root)
}

export function bindSidebar (sidebar, storageKey, defaultCollapsed, onChange) {
  const stored = window.localStorage.getItem(storageKey)
  const collapsed = stored == null ? defaultCollapsed : stored === '1'
  function setCollapsed (next) {
    sidebar.toggleClass('is-collapsed', next)
    window.localStorage.setItem(storageKey, next ? '1' : '0')
    if (onChange) onChange(next)
  }
  setCollapsed(collapsed)
  sidebar.find('.folder-sidebar-toggle').on('click', function () {
    setCollapsed(!sidebar.hasClass('is-collapsed'))
  })
  return setCollapsed
}

export function bindFolderMove (handlers) {
  $('#folderMoveSave').on('click', function () {
    const typed = $.trim($('#folderMoveInput').val())
    const folderPath = typed || $('#folderMoveSelect').val() || ''
    const messages = $('#folderMoveModal').data()
    $.ajax({
      url: handlers.serverurl + '/' + encodeURIComponent(moveNoteId) + '/folder',
      method: 'PATCH',
      contentType: 'application/json',
      data: JSON.stringify({ folderPath })
    }).done(function (data) {
      $('#folderMoveStatus').text(messages.saved || '')
      $('#folderMoveModal').modal('hide')
      if (handlers.onMoved) handlers.onMoved(moveNoteId, data.folderPath, moveItems)
    }).fail(function () {
      $('#folderMoveStatus').text(messages.failed || '')
    })
  })
}

export function openFolderMove (noteId, items) {
  moveNoteId = noteId
  moveItems = items || []
  const paths = collectFolderPaths(moveItems)
  const current = (moveItems.filter(function (item) { return item.id === noteId })[0] || {}).folderPath || ''
  const select = $('#folderMoveSelect')
  const ungrouped = $('#folderMoveModal').data('ungrouped') || ''
  select.empty()
  select.append($('<option>').val('').text(ungrouped))
  paths.forEach(function (path) {
    select.append($('<option>').val(path).text(path))
  })
  select.val(current)
  $('#folderMoveInput').val('')
  $('#folderMoveStatus').text('')
  $('#folderMoveModal').modal('show')
}
