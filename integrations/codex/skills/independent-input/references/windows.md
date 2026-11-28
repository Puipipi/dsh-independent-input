# 窗口操作

默认使用保焦的目标窗口消息。Windows 同一输入桌面只有一个系统前台及键盘焦点，应用可能自行请求激活。以下显式路线各自受到工具的实际能力与用户授权限制。

## 经典 mstsc

获授权的经典 mstsc 窗口可尝试普通 `auto/message` 路线。以 fresh WGC 画面核对本机根 HWND、远端视口和物理坐标，并使用 `windowObservationId`。滚动和拖拽后观察远端实际结果；消息送达并不能验证远端消费。本版本无专用 RDP 前台入口。消息路线受限时报告实际限制。

## 打开、移窗及可见性

- `open` 接受已授权的本地绝对路径。一次打开票据用同 execution/lease 的 `open_status` 查询。`accepted` 是 Shell 回执；pending/unknown 先观察，不重开。确认唯一新增目标窗后，或已确认既有授权目标窗在主屏时，如适用且获准移窗，优先用 `place` 到 `preferredMonitor`。默认优先副屏，单屏用主屏；用户明确指定显示器时用 `monitor` 指定。也可用物理外框 `bounds`。共享实例或多个候选先做身份核对；可在原位置完成的获准动作无需先移窗。bounds/place 保持 NOACTIVATE/NOZORDER。最小化或最大化窗口遵守拒绝。结束输入会话不会关闭已打开应用。
- `reveal` 只用于获授权、可见且非最小化的顶层窗口。它提升普通 Z 序，可能遮挡同屏窗口，不移动、缩放、永久置顶或主动激活。禁止把它作为独占游戏上的自动后备路线。以后续 fresh observe 核对 renderer 与画面。
- 受管 Chrome 启动只对已核实 Chrome 可执行文件、绝对非默认 profile 路径的本机快捷方式使用临时副本，尝试减轻遮挡降频。原快捷方式和 profile 保留；同 profile 已运行时启动参数可能无效。renderer 缺失或归属不明时不以根消息回执证明页面响应。
- 调查截图或浮层时优先截图目标应用；插件反馈窗口由运行时拒绝捕获。需要时用 `status(details:true)` 查看反馈状态。窗口几何、屏幕映射、遮挡属性和业务状态要分别核实。

默认陪伴模式 `companion` 保持光标显示，`clean` 在动作后默认约 2600 ms 收起。`overlay` 可临时设置光标选项；`cursorSize:0` 按目标屏 Windows 光标大小 × 1.5625 自动计算，手动为 24–192 像素。`overlay {show:false}` 仅隐藏本 lane 的反馈，结束 lane 用 `finish`。

## 窄 UIA 动作

- `click mode:"invoke"` 对已启用、onscreen 的 Button/Hyperlink InvokePattern 使用根和 fresh 元素双 ID，不传坐标。默认 preserve 要求该根已经是系统前台。外部前台时遵守拒绝，已派发但结果未知时只读核对。
- `type mode:"value"` 对已启用、非密码、可写 Edit/ComboBox 使用根和 fresh 元素双 ID。默认 preserve 也要求目标根已在系统前台。精确 Value 回读只证明 UIA 值，应用事件及最终业务结果需观察。
- 一般 `mode:"uia"` 输入默认受 `preserve` 拒绝。只有用户明确自行启用持久 `focusPolicy:"allow-activation"` 并启动新运行时后才可选，仍可能主动聚焦。通用 physical 禁用。

## 观察与屏幕反馈

- 元素观察默认是紧凑格式。用 `details:true` 查看附加字段；名称、值或标题截断时看对应的长度和截断标记。需要时可用 `maxTextChars` 请求 1–16384 字符。原始 `type/key` 如果未提供显式窗口观察 ID，仍须消费最近的同根 fresh 窗口观察。不要混用元素观察与窗口观察参数。
- 每屏共享一个操作提示，随当前目标屏变化。只读观察和无目标的 `begin` 不显示操作提示。正常结束、临时让出和用户停止的提示分别对应各自的输入会话回执。用户可在提示自身面板拖动、调整大小或右键设置尺寸，按显示器保存。
