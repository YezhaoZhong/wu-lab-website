# 改版验收记录

## 范围与来源

本地开发分支：`dev/probing-biology-redesign`。未提交、未推送、未部署。
品牌改为 Probing Biology；中文名称保留功能核酸组学团队。
Research 合并四方向、三项精选成果与论文总入口；Story 直接展示完整 PI
介绍和三篇代表论文，移除个人访谈入口；新增 Resources 和 Target 2035。
招聘只维护四个共同研究方向，覆盖硕士、博士和博士后。

`docs/redesign-baseline.json` 记录改前论文 ID/方向关联、方向顺序、10 场活动、
三项精选、PI 论文与标题 CSS 声明。所有原论文归类均保留。

## 精选配图

- SPARK-seq：本地 Science PDF 第 1 页 Research Article Summary 的完整总览图，
  输出 `assets/publications/selected/spark-seq-summary.png`。
- Apt-seq：本地 JACS PDF 第 1 页摘要右侧原图，输出
  `assets/publications/selected/apt-seq-abstract.png`。包含全部原图文字和构图。
- Blocker-SELEX：当前保留该论文已有代表性子图。已核对本地 PDF 首页，
  尚未确认独立 graphical abstract/TOC 资产，不将现图冒称图文摘要。

前两张以 Poppler 从 PDF 指定区域渲染，已目视检查提取结果；只作用于精选
卡片。Publications 不在顶部导航单列，保留其他入口；论文列表改为全宽纯文字横列，
保留筛选、作者、PDF、DOI 与研究解读链接，移除封面/子图切换。
清理了 39 张不再使用的封面与子图源图；研究详情使用的子图、
精选研究配图和新闻共用的一张封面仍保留，原始 PDF 不变。
三项学生故事暂用一个中文占位段，
英文界面仍保留中文并带 `lang="zh"`。

## 地图与待补素材

- Excel 来源：根目录 `20260920_课题组学生信息收集/成员名单及信息汇总.xlsx`。
  全部 66 个有姓名的条目纳入统计范围，不过滤人员类型或离组日期。
  35 人有家乡，31 人未填，汇总为 18 个省级地点。表格没有 PI 本人一行；
  不能声称地图已经包含全部人员。只公开省级人数和覆盖率，不输出姓名。
- 2021 徒步、2022 春节、2023 Women in Science、2026 团队联谊缺代表照片。
  活动记录保留，未借用其他活动照片。
- 软件发布地址、使用文档与可公开适配体序列仍缺。Resources 不生成虚假下载。
- 首页未来视频位为空，无播放器、按钮或占位说明。
- 现有重要新闻先选 SHIFT-001 启动；后续来访/大型会议可逐条设重要标志。
  目前只有一条重要配图新闻，因此该处不会为了轮播而复制新闻。

## Target 2035 事实边界

倡议介绍来源：https://www.thesgc.org/target2035 。
共同署名及机构来源：本地 DOI `10.1016/j.chembiol.2024.08.003` PDF 第 2 页，
列出 Qin Wu 和 Cheryl H. Arrowsmith，以及后者的 University of Toronto/SGC
机构信息。网页不宣称实验室是倡议正式成员，也不把论文擅自归入倡议。

## 冗余与兼容

移除个人访谈函数/入口及运行时数据、旧文化四句标语、旧 PI 预览、重复招聘
数据与未引用旧 `script.js`/`styles.css`。删除重复地图数据输出，统一到
`assets/people/origins.json`。PI 翻译单独迁入 `data/pi.json`。
清理 80 个旧访谈/预览/文化/大 Logo 等 CSS 选择器和 14 个已废弃的展开/招聘流程选择器。照片全部保留，团队图片
目录从 `assets/minds/` 迁到 `assets/story/` 并更新引用。
旧栏目目录仅留静态跳转壳；包括带参数的 study、person、activity 链接。
历史内容仍可通过 Git 记录恢复，不修改 Version9/10/11 目录。

## 验证边界

本轮结果：构建成功，57 个入口中英文与子路径回归共 15,131 项断言通过；
54 个保留标题字号声明的 50% 对照通过；32 组配色对比、主题状态切换、
JavaScript 语法及 `git diff --check` 通过。

构建与 DOM 回归覆盖中英文、所有入口、图片/链接、子路径、导航、筛选、图像
切换、轮播、地图、单图活动、招聘及旧链接。标题按原断点 CSS 声明逐项减半，
不对容器整体缩放；品牌、导航、标语和正文保持原字号。
浏览器工具报告 `browser access host is unavailable`，因此尚未完成桌面/手机
实际截图、32px 图标剪影检查和 computed font-size 对照。DOM 与颜色对比测试
不能替代这些视觉验收；上线前仍需检查，尤其是减半后小标题的可读性。
