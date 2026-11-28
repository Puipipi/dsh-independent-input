import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const tool = 'mcp__independent_input__independent_input'
const root = new URL('../', import.meta.url)
const entry = fileURLToPath(new URL('scripts/input-route-reminder.mjs', root))
function run(input) {
  const result = spawnSync(process.execPath, [entry], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8',
    timeout: 5000,
    windowsHide: true,
  })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(result.stderr, '')
  return JSON.parse(result.stdout)
}

for (const prompt of ['今天天气怎么样', '只看状态', '用浏览器查网页', '独立输入', '请打开窗口']) {
  assert.deepEqual(run({ hook_event_name: 'UserPromptSubmit', prompt }), {}, prompt)
}

const manifest = JSON.parse(readFileSync(new URL('.codex-plugin/plugin.json', root), 'utf8'))
const config = JSON.parse(readFileSync(new URL(manifest.hooks, root), 'utf8'))
assert.deepEqual(Object.keys(config.hooks), ['PreToolUse'])
assert.equal(config.hooks.PreToolUse.length, 1)
const [{ matcher, hooks }] = config.hooks.PreToolUse
assert.equal(matcher, '^mcp__independent_input__independent_input$')
assert.equal(hooks.length, 1)
assert.equal(hooks[0].command, 'node "${PLUGIN_ROOT}/scripts/input-route-reminder.mjs"')

const begin = { hook_event_name: 'PreToolUse', tool_name: tool, tool_input: { action: 'begin' } }
for (const name of ['Bash', 'mcp__other__independent_input', tool + '_extra', 'independent_input']) {
  assert.equal(new RegExp(matcher).test(name), false)
  assert.deepEqual(run({ ...begin, tool_name: name }), {})
}
for (const action of ['status', 'windows', 'observe', 'capture', 'open_status', 'control_wait',
  'control_request', 'resume', 'click', 'type', '', null]) {
  assert.deepEqual(run({ ...begin, tool_input: { action } }), {}, String(action))
}
assert.deepEqual(run('{invalid'), {})
assert.deepEqual(run({ ...begin, tool_input: '{"action":"begin"}' }), {})
assert.deepEqual(run({ ...begin, hook_event_name: 'PostToolUse' }), {})
const output = run(begin)
assert.deepEqual(Object.keys(output), ['hookSpecificOutput'])
const { hookSpecificOutput: advisory } = output
assert.deepEqual(Object.keys(advisory), ['hookEventName', 'additionalContext'])
assert.equal(advisory.hookEventName, 'PreToolUse')
assert.match(advisory.additionalContext, /同一.*执行器/)
assert.match(advisory.additionalContext, /工具目录.*status/)
assert.match(advisory.additionalContext, /begin.*observe/)
assert.ok(advisory.additionalContext.length < 200)
assert.deepEqual(run({
  ...begin,
  transcript_path: 'SYNTHETIC-DO-NOT-ECHO',
  tool_input: { action: 'begin', note: 'SYNTHETIC-DO-NOT-ECHO' },
}), output)
console.log('PASS: independent-input begin-only advisory and plugin manifest hook')
