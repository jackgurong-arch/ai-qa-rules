# 3_LAYER_RULES_TEMPLATE.md — AI 编程 3 层目录规则架构模板

> **核心理念**：给 AI 的提示词越长，它越容易抓错重点；把不变的约束固化成 **3 层目录规则文件**，比每次在对话框苦口婆心写 500 字管用 10 倍。  
> **适用工具**：Antigravity / Claude Code / Cursor

---

## 一、标准 3 层目录结构（直接抄作业）

```text
project-root/
├── CLAUDE.md                 # [L1 项目宪章] 仅放 5 条以内死规矩（技术栈版本 / 禁改核心文件）
├── .cursorrules              # [L1 同源映射] 与 CLAUDE.md 保持同步，跨工具不漂移
├── SAFE_GUARD.md             # [L1 门禁引用] 高危白名单 + Diff 门禁 + 2 次失败熔断
│
├── tests/
│   ├── QA_RULES.md           # [L2 模块防雷] 禁写死 sleep / 强制 data-testid / 真实断言
│   └── e2e/
│       └── checkout.spec.ts
│
├── src/api/
│   ├── API_RULES.md          # [L2 模块防雷] 入参校验 / 错误码格式 / 禁裸抛异常
│   └── ...
│
└── .ai/
    └── TASK_CURRENT.md       # [L3 单次任务] 仅写：本次改什么 + 验收标准 + 禁碰目录（用完即删）
```

### 3 层职责速查表

| 层级 | 放置位置 | 更新频率 | 核心职责（为什么能防返工） |
| :--- | :--- | :--- | :--- |
| **L1 项目宪章层** | 项目根目录 | 几乎不动 | 锁死技术栈版本、架构边界与禁止触碰的红线文件 |
| **L2 模块防雷层** | 按功能目录就近放置 | 随模块演进微调 | Agent 进哪个目录才读哪份约束，避免全局上下文超载 |
| **L3 单次任务清单** | `.ai/TASK_CURRENT.md` 或新会话首条 | **用完即毁** | 隔离单次需求范围；任务合并后立刻开新会话清空脏上下文 |

---

## 二、各层复制即用模板（Copy-Ready Templates）

### 模板 L1：根目录 `CLAUDE.md`（控制在 5 条以内）

```markdown
# Project Charter (L1)

1. **技术栈锁死**：Next.js 15 (App Router) + TypeScript strict + Playwright。禁止擅自升级大版本或引入新状态库。
2. **目录边界**：UI 组件禁止直接 import 数据库 client；数据访问统一走 `src/services/`。
3. **高危只读**：未经明确点名，严禁修改 `src/auth/**`、`prisma/schema.prisma`、`src/billing/**`。
4. **模块规则就近读取**：修改 `tests/` 前必读 `tests/QA_RULES.md`；修改 `src/api/` 前必读 `src/api/API_RULES.md`。
5. **门禁与熔断**：遵循根目录 `SAFE_GUARD.md`（>2 文件改前报 Diff；同一报错连错 2 次立刻熔断）。
```

---

### 模板 L2：模块目录 `src/api/API_RULES.md`（按需扩展示例）

> 注：测试目录的 L2 规则请直接使用本仓库的 [`QA_RULES.md`](./QA_RULES.md)。

```markdown
# API Module Rules (L2)

1. 所有外部入参必须使用 Zod / Schema 校验，严禁直接信任 `req.body`。
2. 统一返回标准 JSON 错误结构 `{ error: string, code: string }`，禁止向前端裸抛未捕获堆栈。
3. 涉及状态变更的接口必须校验当前用户鉴权与资源归属权（防越权）。
```

---

### 模板 L3：单次任务 `.ai/TASK_CURRENT.md`（用完即删）

```markdown
# Current Task (L3 - Ephemeral)

- **本次只改什么**：为商品搜索列表增加防抖（300ms）与空状态提示。
- **验收标准**：
  1. `npx playwright test tests/e2e/search.spec.ts` 全绿通过；
  2. 快速连续输入时，仅最后一次请求结果生效（无旧请求覆盖新结果竞态）。
- **明确禁碰**：`src/auth/**`、`src/billing/**`、以及无关页面样式。

> 任务验收通过并提交后，请清空本文件并开启新的 Agent 对话窗口处理下一个需求。
```
