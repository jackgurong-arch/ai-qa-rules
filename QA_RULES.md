# QA_RULES.md — AI + Playwright 防翻车规则包

> **适用工具**：Antigravity / Claude Code / Cursor / Playwright E2E  
> **来源实测**：[`@greensroll`](https://x.com/greensroll)（[23.8s 跑通 8 条 E2E 抓 4 个 Bug 实录](https://x.com/greensroll/status/2129554682947539059) · [QA_RULES 首发长文](https://x.com/greensroll/status/2130676510889795771)）  
> **核心原则**：AI 写代码越快，人类越需要一条自动化安全带——否则它 1 分钟生成 300 行代码，你要找 3 小时隐形 Bug。

---

## 一、AI 编写 E2E 测试的 5 条铁律（Ironclad Rules）

### 1. 禁止写死 `sleep` / 硬等待（No Hard Waits）
- ❌ **严禁**：`await page.waitForTimeout(3000)`、`setTimeout` 或任何固定毫秒数等待。
- ✅ **必须**：使用 Playwright **Web-First Assertions**（自带自动重试与等待）或显式网络/状态等待：
  - `await expect(page.getByTestId('submit-btn')).toBeEnabled()`
  - `await expect(page.getByText('保存成功')).toBeVisible()`
  - `await page.waitForResponse(res => res.url().includes('/api/checkout') && res.status() === 200)`

### 2. 强制使用 `data-testid` / 语义定位器（Resilient Locators Only）
- ❌ **严禁**：脆弱的 CSS 层级选择器（`.container > div:nth-child(2) > button`）、易变的样式类名或绝对 XPath。
- ✅ **必须**：按以下优先级选择定位器：
  1. `page.getByTestId('...')`（关键交互按钮、表单项、状态徽标优先补全 `data-testid`）
  2. `page.getByRole('button', { name: '提交订单' })`
  3. `page.getByLabel('First Name')` / `page.getByPlaceholder(...)`

### 3. 禁止删除或放水断言（No Weakening or Deleting Assertions）
- ❌ **严禁**为了“让测试变绿”而：
  - 删除原本失败的 `expect(...)`；
  - 将严格断言（如 `toHaveText('SKU-001')`）放水为宽泛断言（如 `toBeVisible()`）；
  - 使用 `test.skip()`、`test.fixme()` 或 `try { ... } catch {}` 吞掉异常。
- ✅ **必须**：测试失败 = 真实代码缺陷或测试前置条件有问题，必须定位根因并修复，**绝不允许篡改验收标准**。

### 4. 核心路径黄金 3 条（Golden 3 Critical Paths）
冷启动或中小型项目不要一上来写几十条低价值 UI 样式测试，优先锁死并跑通 **最核心的 3 条用户主链路**：
1. **入口与鉴权链路**：核心页面可访问、登录态正确加载（配合 `storageState` 复用）。
2. **核心业务读写链路**：列表渲染（含真实图片/SKU 数据校验）、搜索/筛选、加购或核心表单提交。
3. **关键状态流转 / 结账链路**：表单校验、提交后后端返回非 200 时的错误提示、刷新后状态持久化。

### 5. 鉴权解耦与凭证安全（Auth Decoupling & Secret Hygiene）
- 业务测试用例中**严禁重复编写登录步骤**，严禁在测试代码里硬编码真实账号密码。
- 统一使用 `auth.setup.ts` 生成 `.auth/user.json` 并通过 `storageState` 挂载（见 [`examples/playwright/`](./examples/playwright/)）。
- 必须确保 `.auth/` 与 `.env*` 已加入 `.gitignore`。

### 6. 2 次连续失败熔断（2-Failure Circuit Breaker）
- **同一条用例或同一个报错连续修改 2 轮仍未通过**：**立即停止盲目重试！**
- 禁止在同一上下文里继续第 3 次瞎猜，必须按以下格式输出总结并交由人类或切换新会话/强推理模型接手：
  - **已排除原因（Ruled-out）**：前 2 轮改了什么、排除了什么；
  - **最小复现与根因假设（Hypothesis）**：报错截图/Trace 指向的具体组件或接口；
  - **建议下一步（Next Step）**：需要人类确认哪个业务预期，或需要切换模型排查。

---

## 二、4 步标准化执行 SOP（4-Step QA SOP）

| 步骤 | 动作 | 产出 / 验收标准 |
| :--- | :--- | :--- |
| **Step 1：锁定黄金 3 条与定位契约** | 先明确本次要守住哪 3 条核心路径，为关键按钮/表单/卡片补齐 `data-testid` | 一份清晰的验收清单，不测无意义样式细节 |
| **Step 2：解耦登录态（`storageState`）** | 用 `auth.setup.ts` 跑通 1 次登录并保存 `.auth/user.json` | 所有业务 spec 直接从已登录态起步，消除登录页超时 |
| **Step 3：编写并运行 Playwright 验收** | 严格遵循「零 `waitForTimeout` + 语义/TestID 定位 + 真实数据断言」运行测试 | `npx playwright test` 全绿通过，无跳过、无放水 |
| **Step 4：Trace 排查与 2 次熔断** | 若失败，读取 Playwright Trace / 截图定位真实 Bug；连错 2 次立即熔断总结 | 暴露真实隐藏 Bug 并修复，不浪费 Token 原地打转 |

---

## 三、完成定义（Definition of Done — 融合 pstack 实证验收原则）

借鉴 `pstack` 的 `tdd` 与 `principle-prove-it-works` 规范：**“代码能编译”或“Agent 口头说已修好”均不构成完成，未附真实运行证据一律视作 `Inconclusive`（待验证）。** 修复任何 Bug 或新增测试前，必须满足以下 4 项验收硬条件：

1. **先红后绿（Fail-Before-Fix）**：动手改业务代码前，必须先跑出失败复现（粘贴命令与原始失败输出），确认用例是因为目标 Bug 失败，而不是环境或选择器写错。
2. **行为断言完备（防假修复）**：不仅要断言报错消失或本字段值正确，必须同时断言**相邻字段未被状态污染**（例如填 `Last Name` 后 `First Name` 仍保持原值）及**下游页面/草稿回显正确**。
3. **强制实证交付物（截图 / Trace 证据）**：交付结果中必须附带以下至少一项可核查产物：
   - 改前失败与改后全绿的原始终端命令输出（含通过/失败计数与耗时）；
   - 失败时的 Playwright 截图路径（`test-results/.../test-failed-1.png`）或 `trace.zip` 路径；
   - 如因环境原因某项检查无法执行，必须显式标注 **`Inconclusive`** 并写明阻塞原因，严禁脑补“应该已通过”。
4. **零断言放水核验**：提交前对照 `git diff tests/` 自检，确认没有删除 `expect(...)`、没有把严格值校验放宽为 `toBeVisible()`、没有新增 `test.skip()` / `test.fixme()`。

### Agent 交付回执模板（建议直接贴进任务结尾要求）

```markdown
### [QA Evidence] 验收实证回执
- **复现命令与改前输出（Red）**：`<命令>` → `<粘贴关键失败输出 / 截图或 trace.zip 路径>`
- **根因与最小改动文件**：`<file:line 说明>`
- **回归命令与改后输出（Green）**：`npx playwright test` → `<X passed, 0 failed, 耗时>`
- **断言完整性核验**：`git diff tests/` 未删除或放宽任何原有断言（✅ / ❌）
```

---

## 四、真实 Bug 案例参考（为什么不能只信 AI 口头说“测通了”）

以下两个案例均来自 `@greensroll` 使用 **Antigravity + Playwright（23.8 秒跑通 8 条 E2E 用例，抓出 4 个真实隐藏 Bug）** 的真实工程实录：

### 案例 1：全站商品“集体变狗”（硬编码占位图偷懒）
- **现象**：后台明明配置了 6 个不同商品，AI 编写前端列表组件时为了省事，在所有卡片上硬编码了同一张占位图 URL。结果页面预览时 6 个商品卡片整齐划一地显示「一只狗叼着网球」。
- **为什么肉眼/静态检查容易漏**：组件能正常渲染、无控制台报错、图片 HTTP 200，AI 自检会直接汇报“商品列表页面已测通”。
- **Playwright 防线**：在黄金路径用例中，不要只断言 `img` `toBeVisible()`，必须断言不同商品卡片的 `src` / `alt` 与后端返回的 SKU 数据一一对应（不能全部相同）。

### 案例 2：姓氏强行覆盖名字（结账表单状态互相污染）
- **现象**：在结账表单的 `Last Name` 输入 `"QA"` 并触发校验/提交时，页面不仅校验报错，还顺手把 `First Name` 输入框的值覆盖改写成了 `"QA"`。
- **为什么静态审查几乎看不出**：通常是共享 State 键名写错或 `onChange` 闭包引用同一个字段导致，AI 自己写完不会逐个字段真实键入并回读表单值。
- **Playwright 防线**：使用独立字段逐一 `fill()` 后，显式断言相邻字段的值未被意外篡改：
  ```ts
  await page.getByTestId('first-name-input').fill('Jack');
  await page.getByTestId('last-name-input').fill('QA');
  await expect(page.getByTestId('first-name-input')).toHaveValue('Jack');
  ```
