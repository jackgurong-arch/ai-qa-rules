# ai-qa-rules

> **AI + Playwright 防翻车规则包 & Agent 编码防返工工作流模板**  
> **AI Coding Guardrails, Anti-Flaky Playwright QA Rules & 3-Layer Agent Workflow Templates**

由 **Jack (`@greensroll`)** 基于真实 *Write in Public* 工程实测整理开源。核心目标：**让 AI 编程助手（Antigravity / Claude Code / Cursor）写得快、不瞎改老代码、不写脆弱测试，并用自动化 E2E 守住交付底线。**

---

## 🔗 关联代表作与主页 | Origin & Links

- **X 主页 / Author**: [Jack｜AI编程与Agent实测 (`@greensroll`)](https://x.com/greensroll)
- **代表作 #01（实战实录）**: [23.8 秒跑完 8 条 E2E 用例，用 AI 抓出 4 个真实隐藏 Bug](https://x.com/greensroll/status/2129554682947539059)（免驱配置 + 报错排查 + QA 规范实录）
- **代表作 #02（规则包首发）**: [别再让 AI 瞎写脆弱测试了！开源可抄的「AI + Playwright 防翻车规则包」](https://x.com/greensroll/status/2130676510889795771)（根目录 `QA_RULES.md` 模板 + 4 步 SOP）

---

## 📁 仓库目录结构 | Repository Structure

```text
ai-qa-rules/
├── README.md                              # 仓库说明、代表作回链与 5 分钟快速上手
├── QA_RULES.md                            # [核心] AI + Playwright 防翻车规则包 + 4 步 SOP + 真实 Bug 案例
├── SAFE_GUARD.md                          # [门禁] 高危文件白名单 + 多文件 Diff 门禁 + 2 次失败熔断模板
├── 3_LAYER_RULES_TEMPLATE.md              # [架构] L1 项目宪章 / L2 模块防雷 / L3 单次任务 3 层规则模板
├── examples/
│   ├── pstack-qa-lab/                     # [实验靶场] 零外网依赖本地结账 Bug 复现环境与 1 条命令 pstack 挂载脚本
│   └── playwright/
│       ├── auth.setup.ts                  # 15 行脱敏 storageState 鉴权复用示例
│       └── playwright.config.example.ts   # 挂载 dependencies: ['setup'] 与 storageState 配置示例
├── .gitignore                             # 忽略 .auth/、node_modules/、.env*、test-results/、playwright-report/
└── LICENSE                                # MIT License (2026 Jack (@greensroll))
```

---

## ⚡ 5 分钟快速上手 | 5-Minute Quickstart

### Step 1：复制核心规则到你的项目（1 分钟）
将本仓库的核心规则文件按需复制到你的项目目录中：

```bash
# 1. 复制 QA 测试防翻车规则到测试目录（推荐）
mkdir -p tests
cp QA_RULES.md tests/QA_RULES.md

# 2. 复制高危文件门禁到项目根目录（或合并进你的 CLAUDE.md / .cursorrules）
cp SAFE_GUARD.md SAFE_GUARD.md
```

### Step 2：按 3 层结构拆分上下文约束（2 分钟）
不要把所有规矩全塞进一个几百行的全局 Prompt 里。参考 [`3_LAYER_RULES_TEMPLATE.md`](./3_LAYER_RULES_TEMPLATE.md) 建立：
- **L1（根目录）**：`CLAUDE.md` / `.cursorrules` —— 只放 5 条以内不可违背的项目铁律。
- **L2（模块目录）**：`tests/QA_RULES.md` —— Agent 进到哪个目录，才读取该模块的防雷规则。
- **L3（单次任务）**：`.ai/TASK_CURRENT.md` —— 本次改动范围 + 验收标准 + 禁碰目录，任务合并后即开新会话清空。

### Step 3：接入 Playwright `storageState` 鉴权复用（2 分钟）
如果你的业务页面需要登录才能测试，不要让 AI 在每条用例里重复写登录流：
1. 参考 [`examples/playwright/auth.setup.ts`](./examples/playwright/auth.setup.ts) 与 [`examples/playwright/playwright.config.example.ts`](./examples/playwright/playwright.config.example.ts) 配置前置 `setup` 项目。
2. 确保 `.gitignore` 已包含 `.auth/` 与 `.env*`，严禁把测试凭证或 `storageState` 状态文件提交到 Git。

### Step 4：给你的 AI Agent 下达指令
在开启新任务时，直接告诉 Antigravity / Claude Code / Cursor：

```text
请先阅读根目录 SAFE_GUARD.md 与 tests/QA_RULES.md。
本次任务仅修改 <目标模块>，涉及超过 2 个文件前先输出 Diff 影响面等我确认。
完成后运行 npx playwright test 验收，同一报错连续失败 2 次立即熔断总结，禁止删除或放水断言。
```

---

## 📄 License

[MIT](./LICENSE) © 2026 Jack (`@greensroll`)
