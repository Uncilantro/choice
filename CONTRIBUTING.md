# 版本与变更流程

## 分支与提交

- main 保存可运行的版本基线，功能使用 feat/描述，修复使用 fix/描述。
- 提交采用 feat:、fix:、docs:、test:、chore: 等前缀，说明实际改动。
- 后续变更优先通过 Pull Request，包含问题、行为变化、验证和已知限制；本文件不代表远端分支保护已经配置。
- .env 和真实数据不得入库；.env.example 只保存变量名及无敏感默认值。

## 检查与发版

1. 更新 package.json 版本和 CHANGELOG.md；运行 npm ci、npm run check、npm test。
2. 核对 git diff --check、待提交文件及密钥忽略规则。
3. 提交并推送经用户授权的变更，使用附注标签 v主版本.次版本.修订版本 标记发布提交。
4. 推送标签后检查 GitHub Actions。失败时用修复提交或新版本处理，不强推重写已发布历史。

## 回看旧版本

使用 git show v1.0.0 查看版本提交；需要独立体验时可执行 git worktree add ../joyce-v1.0.0 v1.0.0。回退主分支变更使用 git revert，并保留后续提交记录，不默认使用 reset 或 force push。
