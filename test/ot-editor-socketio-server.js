'use strict'

const assert = require('assert')
const mock = require('mock-require')

describe('EditorSocketIOServer.onGetOperations()', function () {
  let server

  beforeEach(function () {
    mock('../lib/config', { documentMaxLength: 100000 })
    const EditorSocketIOServer = mock.reRequire('../lib/ot/editor-socketio-server')
    const TextOperation = mock.reRequire('../lib/ot/text-operation')
    const WrappedOperation = mock.reRequire('../lib/ot/wrapped-operation')
    server = new EditorSocketIOServer('', [], 'note')
    server.receiveOperation(0, new WrappedOperation(new TextOperation().insert('a'), null))
    server.receiveOperation(1, new WrappedOperation(new TextOperation().retain(1).insert('b'), null))
  })

  afterEach(function () {
    mock.stopAll()
  })

  function getOperations (base, head) {
    const emitted = []
    server.onGetOperations({ emit: (...args) => emitted.push(args) }, base, head)
    return emitted
  }

  it('returns the operations starting at revision zero', function () {
    assert.deepStrictEqual(getOperations(0, 1), [['operations', 1, [['a']]]])
    assert.deepStrictEqual(getOperations(0, 2), [['operations', 2, [['a'], [1, 'b']]]])
  })

  it('returns the operations starting at a later revision', function () {
    assert.deepStrictEqual(getOperations(1, 2), [['operations', 2, [[1, 'b']]]])
  })

  it('ignores invalid revisions', function () {
    assert.deepStrictEqual(getOperations('0', 1), [])
    assert.deepStrictEqual(getOperations(0, '1'), [])
    assert.deepStrictEqual(getOperations(0.5, 1), [])
    assert.deepStrictEqual(getOperations(-1, 1), [])
    assert.deepStrictEqual(getOperations(2, 1), [])
    assert.deepStrictEqual(getOperations(undefined, 1), [])
    assert.deepStrictEqual(getOperations(0, null), [])
  })
})
