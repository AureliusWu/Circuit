# 《回路》执行约定

阅读 `docs/production/PROJECT-ACCEPTANCE.md`、`docs/GAME_DESIGN.md`、`docs/STORY_BIBLE.md`、`docs/CHAPTER_AUTHORING.md` 与 `docs/ROADMAP.md`。

- 调查、证据、推理与按章解锁是核心；第一部六章与第二部五章均已实现结局；创作收束与实际平台验证分别记录。
- 保留稳定剧情、证据和存档身份；不强加传统 Galgame 素材数量。
- 只维护 main，不强推、不覆盖公开版本；先验证再提交，保留远端前移。
- Windows 构建与实际运行分开留证；未执行不记成功。
- Web 依赖使用 `npm ci`，桌面构建使用 Cargo 的 `--locked`。改动相应依赖时同步提交锁文件。Python 字体、媒体、浏览器检查使用 CPython 3.12，以及由对应 `.in` 生成的 [媒体锁文件](requirements-media.lock) 和 [浏览器锁文件](requirements-browser.lock)。子目录部署使用 `CIRCUIT_BASE_PATH`，见 `.env.example`。验证入口见 `.github/workflows/ci.yml`。
- `pv-remotion/` 是独立的宣传片项目，使用自己的 npm 锁文件。下载素材和渲染视频保留在本地生成目录。

项目类型和完成标准另读 [本作验收](docs/production/PROJECT-ACCEPTANCE.md)，以用户 2026-10-25 四作要求为准。按各作实际玩法验收，不强制统一 Galgame 模板；资源必须实际触发并验证效果，才能标记完成。

跨仓制作工作流另读 [VN 工作流 R1](docs/production/VN-WORKFLOW-R1.md) 与 `.vn/workflow.json`。复用方法按本作语义适配；清单检查 PASS 不授予运行、内容或发布 PASS。
