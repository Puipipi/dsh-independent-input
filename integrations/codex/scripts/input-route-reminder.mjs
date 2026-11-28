#!/usr/bin/env node
const event = 'PreToolUse'
const tool = 'mcp__independent_input__independent_input'
const additionalContext = '仅由同一获授权的桌面执行器继续。以该执行器自己的工具目录和 status 核实实际能力；begin 成功后重新 observe，再执行一次已授权动作并核对结果。'

let output = {}
try {
  const chunks = []
  for await (const chunk of process.stdin) chunks.push(chunk)
  const input = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  if (input?.hook_event_name === event && input.tool_name === tool && input.tool_input?.action === 'begin') {
    output = { hookSpecificOutput: { hookEventName: event, additionalContext } }
  }
} catch {
  // An unreadable hook payload has no advisory.
}
process.stdout.write(JSON.stringify(output) + '\n')
