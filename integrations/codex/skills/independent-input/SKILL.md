---
name: independent-input
description: 使用 dsh-independent-input 在 Windows 桌面观察和操作获授权的本机窗口，优先保留用户鼠标和前台焦点。适用于独立指针、多鼠标和后台窗口输入。
---

# Windows 独立输入

## 先选后端，再核对当前执行器

- 本机 Windows 桌面任务默认选独立输入。用户明确指定别的后端时按指定执行。仅说“用 CU”的续办沿用当前独立输入，同一任务不并行使用官方输入。网页和专用连接器按任务适用性选择。
- 每个桌面任务由同一个已协调的执行器完成。委派时，父执行器在子执行器首次工具调用前点名 `independent-input / independent_input`，并交代已获授权的目标、动作范围和前台约束。简短续办也明确后端。子执行器据此检查**自己的**工具目录是否有 `mcp__independent_input__independent_input`，并调用只读 `status` 核对运行版本、控制协议 3 和 `control`。父会话的工具、已安装技能和 Hook 提示均不能证明子执行器可调用。已信任的 Hook 也只提供提示，后端仍按当前授权选择。涉及专用动作时，另核对当前工具模式与参数。
- 工具缺失、过旧或启动失败时，报告实际目录或状态回执，使用宿主支持的插件刷新入口。在同一执行器中重新读回。`coordinatorRuntimeVersion` 可用时一并核对。不要通过临时客户端、直接加载 engine 或切换到其他后端来绕过拒绝。

## 观察、预约和派发

1. 只读任务可直接用 `status`、`windows`、`observe` 或 `capture`，无需预约。操作任务可先用 `windows` 识别唯一根 HWND。必要的预观察只供身份确认。
2. 有权限且可预约时用 `begin`。协议 3 同桌面最多三条 lane，对同一根 HWND 和同一进程生存期排他。容量不足进入 FIFO（公平性限于兼容协议的插件实例，官方 CU 状态未知），用 `control_request` 和 `control_wait`（单次最多 45 秒）。等待超时仍未 ready，获授权的原执行器保持当前回合，立即续等同一票，票未续约 120 秒可过期。`control_cancel` 只撤自己的票。根冲突时不持旧根等待另一根。`resume-required` 表示暂停，按下文处理。ready 后依次 `begin` → fresh `observe`。只有 begin 成功后取得的观察 ID 可用于动作。
3. 优先用同一次观察的根 `hwnd`、`observationId` 和 `elementId` 执行一次已获授权的元素动作。默认 `preserve`。`auto/message` 的元素语义支持已核实的标准原生 Button/Edit。该元素路线拒绝后，若实际新图确认目标且映射有效，可显式选择新观察绑定的坐标 `message`。使用屏幕绝对物理像素和 fresh `windowObservationId`，勿混用其他后端的窗口、元素或截图 ID。普通 `type/key` 拒绝可识别的密码字段。此版本无专用密码写入动作。
4. 派发一次后重新观察应用结果。明确 stale 且未派发时，重新观察后仅重试一次原动作。普通用户输入冲突先刷新观察，再按工具回执和当前状态决定能否安全恢复。若部分派发、超时或结果未知，只读核对现场，避免重放或换后端。若仍有动作且前一动作后的观察足够新，可以直接使用该观察。

窗口 WGC 截图以实际附件为准，只有保存路径时先查看文件。UIA 的名称、边界和可见标记是提供程序报告。图与 UIA 不符时，仅只读重新核对同一目标。仅在 `mappingVerified:true` 时用所报原点换算截图中的物理像素。窗口 WGC 失败时返回失败，不自动转为屏幕拷贝。显式 `rect` 或 `full` 使用 screen-copy（`occlusionSafe:false`），画面会包含遮挡物。接收端回执、命中检测、值回读和前台抽样仅证明各自观测到的状态。

## 收尾、停止与临时让出

- 同一执行器保持整个桌面子任务的有效回合，正常完成后 `finish` 释放自己的 lane。物理 Ctrl+Esc 暂停该桌面的全部插件 lane，显式 `pause` 与宿主停止只影响本 lane。单独 Esc 不暂停插件，Ctrl+Alt+Q 仍是兼容停止手势。真实停止、权限拒绝或宿主 stopped/ended 后立即停止派发，取消自己的待领票。按返回的 stop 来源报告。
- `begin` 不能清暂停。只有用户明确继续，才能由获准执行器 `resume` 自己仍有效的 lane。宿主硬结束后不能用 `resume` 恢复旧执行。若只需交还且本 lane 要求恢复，已获用户继续授权时确认恢复后直接 `finish`，无应用输入。
- 临时让出桌面用 `finish` 加 `yieldSeconds`，根任务仍继续。以回执的 `resourceYield.untilUtc` 为准（如有），原执行器保持当前回合，有界等到期限后重新排队，ready → begin → fresh observe。用户暂停任务或宿主结束时停止等待，不按时限自动恢复。

## 专用路线

- RDP 窗口消息、打开和移窗、屏幕提示以及窄 UIA 动作，见 [窗口操作](references/windows.md)。
