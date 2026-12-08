export type Lang = 'en' | 'zh'
export type AdmissionsLens = 'default' | 'cmu' | 'ntu'
export type ProjectCategory = 'all' | 'games' | '3d'

export interface BilingualText {
  en: string
  zh: string
}

export interface ExternalLinkItem {
  label: BilingualText
  url: string
  kind: 'video' | 'build' | 'trailer' | 'talk' | 'asset'
}

export interface GalleryImage {
  src: string
  title: BilingualText
  caption: BilingualText
  tag?: BilingualText
}

export interface EngineeringCase {
  title: BilingualText
  problem: BilingualText
  solution: BilingualText
  reflection: BilingualText
}

export interface ProjectItem {
  id: string
  index: string
  title: string
  category: 'games' | '3d'
  genre: BilingualText
  tagline: BilingualText
  accent: string
  cover: string
  year: string
  duration: BilingualText
  teamSize: BilingualText
  role: BilingualText
  platform: BilingualText
  techStack: string[]
  cmuHighlight: BilingualText
  ntuHighlight: BilingualText
  overview: BilingualText
  myContribution: BilingualText[]
  engineeringCases: EngineeringCase[]
  gallery: GalleryImage[]
  links: ExternalLinkItem[]
  teamCredits: BilingualText
  assetsAndTools: BilingualText
  aiDisclosure?: BilingualText
  labTab?: 'vr' | 'climb' | 'coop'
}

export const PROFILE = {
  nameEn: 'Jiahao Qian',
  nameZh: '钱佳豪',
  githubUrl: 'https://github.com/Qjh123123',
  githubHandle: 'Qjh123123',
  liveSiteUrl: 'https://qjh123123.github.io/',
  email: 'qianjiahao0822@163.com',
  emailAlt: '1069945279@qq.com',
  phoneMY: '(+60) 147485405',
  phoneCN: '(+86) 15706809884',
  location: {
    en: 'Xiamen University Malaysia (Sepang) · China',
    zh: '厦门大学马来西亚分校（雪邦）· 中国',
  },
  headline: {
    en: 'Gameplay Systems, XR Interaction & Creative Technologist',
    zh: '游戏玩法系统 · XR 交互设计 · 数字媒体技术开发者',
  },
  subheadline: {
    en: 'B.Eng. Digital Media Technology (Honours) student bridging game mechanics, VR/AR interaction, 3D pipelines, and structured AI-assisted prototyping.',
    zh: '数字媒体技术（荣誉）工学学士在读。聚焦游戏核心玩法、VR/AR 交互、3D 动画与建模管线，以及可复用的 AI 辅助原型开发工作流。',
  },
  statement: {
    en: 'Across five Unity prototypes—spanning VR physical interaction, 5-player social racing, open-world RPG traversal, multi-level FPS continuity, and networked co-op roguelike—I focus on turning gameplay concepts into coherent, tested player experiences where movement, feedback, and spatial rules agree.',
    zh: '在涵盖 VR 物理交互、五人联机派对竞速、开放世界 RPG 攀爬穿越、三关卡 FPS 连续性与双人联机合作原型的五个 Unity 项目中，我专注于将玩法构想转化为机制、反馈与空间规则彼此自洽的真实可玩体验。',
  },
  goalNote: {
    en: 'Applying for 2027 Graduate Programs in Entertainment Technology, Game Design & Interactive Media (CMU ETC, NTU GDAT, Edinburgh, PolyU).',
    zh: '2027 研究生申请作品集：面向娱乐技术、游戏设计与交互媒体方向（CMU ETC、NTU GDAT、爱丁堡大学、香港理工大学等）。',
  },
  cvEnUrl: './JiahaoQian_CV.pdf',
  cvZhUrl: './JiahaoQian_Bio_ZH.pdf',
}

export const ADMISSIONS_LENSES: Record<
  AdmissionsLens,
  {
    label: BilingualText
    badge: BilingualText
    description: BilingualText
  }
> = {
  default: {
    label: { en: 'Full Portfolio', zh: '完整作品视角' },
    badge: { en: '7 Curated Works', zh: '7 个精选案例' },
    description: {
      en: 'Balanced showcase of 5 Unity game prototypes, 2 Maya 3D/Animation studies, AR educational research, and interactive technical sandboxes.',
      zh: '全面展示 5 款 Unity 游戏原型、2 个 Maya 动画与建模案例、AR 教育游戏科研，以及 3 个可实时操控的工程机制沙盒。',
    },
  },
  cmu: {
    label: { en: 'CMU ETC Focus', zh: 'CMU ETC 评审视角' },
    badge: { en: 'Interdisciplinary & Prototyping', zh: '跨学科协作 & 快速原型' },
    description: {
      en: 'Highlights exact personal role attribution across 5-person teams, Meta Quest 3S VR hardware iteration, rapid 1-week co-op prototyping, and real debugging post-mortems.',
      zh: '重点凸显 5 人跨学科团队中的清晰分工归属、Meta Quest 3S 硬件实测、1 周极速联机原型开发，以及真实的工程排错复盘。',
    },
  },
  ntu: {
    label: { en: 'NTU GDAT Focus', zh: 'NTU GDAT 评审视角' },
    badge: { en: 'Art × Tech & AI Transparency', zh: '艺工交叉 & AI 透明工作流' },
    description: {
      en: 'Emphasizes hybrid Art-Design-Computing fluency (Unity systems + Maya animation/modelling + AR EdTech), full creative process diagrams, and transparent AI workflow disclosure.',
      zh: '重点凸显“艺术设计 × 计算机技术”的跨界能力（Unity 系统 + Maya 动画/建模 + AR 科研）、完整过程图谱，以及诚实透明的 AI 协作开发规范。',
    },
  },
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'naughty-cat',
    index: '01',
    title: 'Naughty Cat',
    category: 'games',
    genre: { en: 'VR Physical Interaction', zh: 'VR 物理交互游戏' },
    tagline: {
      en: 'Playful physical tasks and tactile wrist-UI design in a two-level Meta Quest 3S VR world.',
      zh: '双关卡 Meta Quest 3S VR 交互世界：趣味物理任务与稳定可读的腕部任务界面。',
    },
    accent: '#f5a623',
    cover: './assets/naughty-cat/cover.webp',
    year: 'Sept. 2025',
    duration: { en: '2–4 Weeks', zh: '约 2–4 周' },
    teamSize: { en: '5 Members (Team Lead)', zh: '5 人团队（组长 / 主程）' },
    role: {
      en: 'Team Leader · Lead Programmer · VR Interaction & Level Integration',
      zh: '团队负责人 · 主程序员 · VR 物理交互与双关卡整合',
    },
    platform: { en: 'Meta Quest 3S (Standalone APK)', zh: 'Meta Quest 3S 头显实测' },
    techStack: ['Unity', 'C#', 'Auto Hand VR', 'XR Interaction', 'Physics Joints'],
    cmuHighlight: {
      en: 'Tested on real Meta Quest 3S hardware; solved VR hand-layer trigger conflict via Parent Constraint.',
      zh: 'Meta Quest 3S 真机实测；用 Parent Constraint 解决 VR 手部层级冲突与交互可读性难题。',
    },
    ntuHighlight: {
      en: 'Full VR UI ergonomics iteration from hold-to-read failure to intuitive wrist-tap toggle + tactile physics tasks.',
      zh: '完整呈现 VR 界面人因迭代（按住阅读失败 → 单触切换开关），融合趣味物理关节与任务反馈。',
    },
    overview: {
      en: 'Players explore a cosy, oversized home from a playful cat’s perspective across two VR levels, completing physical tasks in any order—opening constrained drawers, rescuing a fish back into an aquarium, wall climbing, cube placement, golf, and breaking vases. Completing the mission set activates visual guidance and unlocks the teleport portal.',
      zh: '玩家以调皮猫咪的视角探索双关卡 VR 家居场景，自由顺序完成物理任务——拉开受限关节抽屉、将小鱼救回鱼缸、攀爬墙面、放置方块、打高尔夫与打碎花瓶。完成任务集合后，系统激活引导并解锁通往下一场景的传送点。',
    },
    myContribution: [
      {
        en: 'Led the 5-person team: allocated milestones, tracked builds, coordinated revisions, and delivered final Quest 3S APK integration with Fan Yinjie.',
        zh: '担任 5 人小组组长与主程，统筹分工进度、组织头显测试，并与 Fan Yinjie 共同完成双关卡整合与最终 APK 交付。',
      },
      {
        en: 'Designed and configured the left-wrist scrolling Mission Panel, decoupling trigger detection from the hand layer hierarchy and iterating to a one-touch toggle.',
        zh: '主导开发并配置左手腕滚动任务面板，将触发器从手部层级剥离并通过 Parent Constraint 跟随，迭代为单触开关式交互。',
      },
      {
        en: 'Configured Level 2 physical interactions using Auto Hand VR and physics joints: cabinets/drawers, door opening, cube placement, wall climbing, vase breaking, and fish-tank/golf completion feedback.',
        zh: '基于 Auto Hand VR 与物理关节配置第 2 关多项交互：柜门/抽屉、开门、方块放置、攀爬、碎花瓶，以及鱼缸与高尔夫完成反馈。',
      },
      {
        en: 'Connected individual task states to the Level Task Manager to trigger progression guidance and teleport activation, plus Level 1 BGM, task SFX, and start/end menus.',
        zh: '将各任务状态接入 Level Task Manager，驱动全任务完成后的传送点解锁与指引，并负责第 1 关背景音乐、音效与起止菜单。',
      },
    ],
    engineeringCases: [
      {
        title: {
          en: 'Isolating Wrist Trigger from Runtime Hand-Layer Changes',
          zh: '分离腕部触发器与运行时手部 Layer 变化',
        },
        problem: {
          en: 'Initially, the watch task trigger lived inside the watch-hand hierarchy. When Auto Hand dynamically altered the hand’s physics layer at runtime during grabbing, the trigger inherited the layer change and silently stopped detecting the opposite hand.',
          zh: '任务触发器最初挂载在手部层级内部。运行时 Auto Hand 在抓取物体时动态修改手部物理 Layer，触发器继承该变化导致另一只手的触碰检测完全失效。',
        },
        solution: {
          en: 'Moved the actual trigger collider outside the watch-hand hierarchy and bound its transform to a wrist reference node via a Unity Parent Constraint—preserving 1:1 wrist tracking without inheriting runtime layer mutations.',
          zh: '将真实触发器移出手部层级，通过 Unity Parent Constraint 跟随手腕参考节点，在保持精确空间跟随的同时彻底免疫手部 Layer 变动。',
        },
        reflection: {
          en: 'VR interaction bugs often sit at the boundary between physics middleware lifecycles and Unity scene hierarchy. Decoupling tracking from parenting made detection consistently reliable on Quest 3S.',
          zh: 'VR 交互问题常隐藏在物理框架生命周期与场景层级交界处。将空间跟随与父子层级解耦后，Quest 3S 真机触发变得稳定可靠。',
        },
      },
      {
        title: {
          en: 'Redesigning Wrist UI Ergonomics: Hold-to-Open → Toggle',
          zh: '腕部界面人因迭代：持续触碰 → 切换式开关',
        },
        problem: {
          en: 'The initial prototype opened the Mission Panel on trigger enter and closed it on trigger exit—forcing players to awkwardly hold their other hand against their wrist while trying to read and scroll tasks.',
          zh: '初版采用进入触发器打开、离开即关闭的逻辑，导致玩家另一只手一移开面板便瞬间消失，无法自然阅读或滚动任务列表。',
        },
        solution: {
          en: 'Iterated the interaction state machine to a stateful toggle with button audio feedback: one tap opens and keeps the Scroll View legible hands-free; a second tap dismisses it.',
          zh: '将交互改为带音效反馈的切换式状态机：轻触一次打开并保持 Scroll View 持续可见，移开手即可从容浏览，再次轻触关闭。',
        },
        reflection: {
          en: 'A technically functioning trigger is not yet a usable VR interface. Next priority would be formal first-time player testing on accidental triggers, discoverability, and wrist comfort.',
          zh: '技术上“能触发”并不等于 VR 体验可用。下一步适合引入新玩家试玩，验证误触率、功能发现性与手腕舒适度。',
        },
      },
    ],
    gallery: [
      {
        src: './assets/naughty-cat/cover.webp',
        title: { en: 'Title Screen & Cat-Scale VR Setting', zh: '主界面与猫咪视角 VR 场景' },
        caption: {
          en: 'Warm stylized domestic environment built for playful, non-linear physical VR interaction on Meta Quest 3S.',
          zh: '面向 Meta Quest 3S 打造的暖色调卡通家居世界，支持自由顺序探索与物理交互。',
        },
        tag: { en: 'Cover', zh: '封面' },
      },
      {
        src: './assets/naughty-cat/fig-2.webp',
        title: { en: 'Wrist Mission Panel In-Headset', zh: '腕部任务面板头显实机' },
        caption: {
          en: 'Touching the left wrist toggles the scrollable mission list; the panel stays legible after the activating hand moves away.',
          zh: '触碰左手腕切换滚动任务清单，触发手移开后界面依然保持清晰可读。',
        },
        tag: { en: 'VR UI', zh: '腕部 UI' },
      },
      {
        src: './assets/naughty-cat/fig-3.webp',
        title: { en: 'Scroll View Unity Hierarchy', zh: 'Unity Scroll View 层级配置' },
        caption: {
          en: 'TaskBarCanvas Scroll View hierarchy organizing mission entries and completion state updates in Unity.',
          zh: 'Unity 中 TaskBarCanvas 的 Scroll View 层级结构，用于管理各项任务条目与状态刷新。',
        },
        tag: { en: 'Unity Editor', zh: '引擎配置' },
      },
      {
        src: './assets/naughty-cat/fig-4.webp',
        title: { en: 'Kitchen Physical Object Handling', zh: '厨房物理抓握与关节交互' },
        caption: {
          en: 'Auto Hand VR physics manipulation with constrained cabinet/drawer joints and interactive household props.',
          zh: '基于 Auto Hand VR 的物理抓取交互，包含受限关节柜门与场景道具操作。',
        },
        tag: { en: 'Gameplay', zh: '实机玩法' },
      },
      {
        src: './assets/naughty-cat/fig-5.webp',
        title: { en: 'Fish Rescue Task Feedback', zh: '鱼缸任务完成视觉反馈' },
        caption: {
          en: 'Completing the aquarium rescue triggers clear visual feedback and updates the Level Task Manager.',
          zh: '将鱼送回鱼缸后触发清晰的完成反馈并同步更新关卡任务管理器。',
        },
        tag: { en: 'Feedback', zh: '任务反馈' },
      },
      {
        src: './assets/naughty-cat/fig-6.webp',
        title: { en: 'Unlocked Progression Portal', zh: '全任务完成解锁传送点' },
        caption: {
          en: 'Once all level tasks are completed, Level Task Manager activates guidance and enables the transition teleport.',
          zh: '全部任务完成后，Level Task Manager 激活指引并开放关卡推进传送点。',
        },
        tag: { en: 'Progression', zh: '关卡推进' },
      },
    ],
    links: [
      {
        label: { en: 'Watch Gameplay Video', zh: '观看实机演示' },
        url: 'https://drive.google.com/file/d/1IXvGuh2ZniNHskQ9NBSa46ilH9N9yXg7/view?usp=sharing',
        kind: 'video',
      },
      {
        label: { en: 'Quest 3S APK Build', zh: '下载 Quest 3S APK' },
        url: 'https://drive.google.com/file/d/1b9edtPSUl-0yZHGy4YXNPjZThDtI0sEz/view?usp=sharing',
        kind: 'build',
      },
    ],
    teamCredits: {
      en: '5-member team: Qian Jiahao (Team Lead, wrist UI, Level 2 physical interactions, Level Task Manager, audio, shared integration); Fan Yinjie (additional Level 2 systems & shared integration); Tang Feilian (major Level 1 interactions); Sun Yunhui & Dai Xiaofei (environments & task design).',
      zh: '5 人团队分工：钱佳豪（组长、腕部界面、第 2 关物理交互、关卡任务管理器、音效及共同整合）；Fan Yinjie（第 2 关其余系统与共同整合）；Tang Feilian（第 1 关主要交互）；Sun Yunhui 与 Dai Xiaofei（场景与任务设计）。',
    },
    assetsAndTools: {
      en: 'Built in Unity (C#) on top of Auto Hand VR framework and sourced 3D models. Feature code was developed with AI assistance alongside hands-on Unity configuration, joint/layer debugging, and Meta Quest 3S hardware testing.',
      zh: '基于 Unity (C#)、Auto Hand VR 框架与外部 3D 模型素材构建。功能脚本采用 AI 辅助生成，所有 Unity 交互配置、关节约束、层级排错、项目整合与 Meta Quest 3S 真机测试均由本人亲自完成。',
    },
    labTab: 'vr',
  },
  {
    id: 'ski-party',
    index: '02',
    title: 'SKI PARTY',
    category: 'games',
    genre: { en: 'Multiplayer Party & Racing', zh: '多人联机滑雪派对' },
    tagline: {
      en: 'Online 5-player downhill racing with aerial tricks, tactical items, and social snow-trail deduction.',
      zh: '支持 5 人联机的双模式滑雪派对：加速坡道特技竞速、战术道具与雪地绘画推理。',
    },
    accent: '#56ccf2',
    cover: './assets/ski-party/cover.webp',
    year: '2025',
    duration: { en: '2–4 Weeks', zh: '约 2–4 周' },
    teamSize: { en: '5 Members (Team Lead)', zh: '5 人团队（组长）' },
    role: {
      en: 'Team Leader · Race Mode Gameplay Developer · Shared Integration',
      zh: '团队负责人 · 竞速模式系统开发 · 多人联机测试与共同整合',
    },
    platform: { en: 'Windows PC (Up to 5 Online Players)', zh: 'Windows PC（最多 5 人在线联机）' },
    techStack: ['Unity', 'C#', 'Photon PUN', 'Arcade Ski Controller', 'Physics Tuning'],
    cmuHighlight: {
      en: 'Multi-state controller integration combining boost ramps, aerial spins, 5 tactical items, and ice-lake physics across 5 online players.',
      zh: '面向最多 5 人联机场景，整合坡道加速、空中特技、5 种道具与冰湖物理状态恢复。',
    },
    ntuHighlight: {
      en: 'Balances kinetic arcade game-feel tuning (character-ski binding, foot offsets, jump arcs) with social party game modes.',
      zh: '兼顾底层手感打磨（角色雪板绑定、脚部偏移、起跳弧线调优）与双模式社交派对体验。',
    },
    overview: {
      en: 'SKI PARTY blends high-energy downhill competition with social deduction across two playable online modes for 1–5 players. In Race Mode, racers launch off boost ramps for aerial tricks and deploy tactical items (nitro, shield, trap, snow fog, snowball), scored by both finishing rank and trick points. In Fun Mode (led by teammates), ski trails become snow drawings for a hidden-word deduction round.',
      zh: 'SKI PARTY 将刺激的下坡竞速与社交绘画推理融入同一雪地派对体验，支持最多 5 人联机。竞速模式结合加速坡道、空中特技与战术道具，按名次与特技分综合结算；团队完成的趣味模式则让玩家用滑雪轨迹作画并推理出不同词条的玩家。',
    },
    myContribution: [
      {
        en: 'Led the 5-member team, divided tasks, coordinated multiplayer playtests, and shared overall codebase integration and debugging with Fan Yinjie.',
        zh: '担任 5 人团队组长，推进排期分工与联机测试，并与 Fan Yinjie 共同承担项目整合与调试。',
      },
      {
        en: 'Personally bound the character rig to the skis in Unity, calibrated foot offsets, and iteratively tuned movement speed, jump force, boost duration, and airborne steering.',
        zh: '在 Unity 中亲自完成角色与雪板绑定、脚部偏移校准，并通过反复试玩调优滑行速率、跳跃力、加速时长与空中转向。',
      },
      {
        en: 'Developed Race Mode mechanics: boost ramp triggers, airborne turning & spinning connected to trick tracking, and all five race items (nitro, shield, trap, snow fog, snowball).',
        zh: '主导实现竞速模式核心机制：加速坡道触发、空中转向旋转与特技判定衔接，以及氮气、护盾、陷阱、雪雾、雪球五种竞赛道具。',
      },
      {
        en: 'Built the ice-lake environmental hazard with player warning UI and temporary movement state changes, ensuring overlapping effects cleanly reset.',
        zh: '实现冰湖环境机制与玩家警告提示，并系统验证坡道、道具与冰面叠加时的移动状态恢复逻辑。',
      },
    ],
    engineeringCases: [
      {
        title: {
          en: 'Controlling Launch Velocity & Steering After Boost Ramps',
          zh: '调优加速坡道起跳速度与落地可控性',
        },
        problem: {
          en: 'Early ramp parameters accelerated the skier too abruptly, overshooting the landing slope and making steering inputs tuned for normal speed feel twitchy or unrecoverable.',
          zh: '早期坡道参数导致角色加速过于剧烈、频繁飞越落地区域，且常速下调好的转向手感在高速状态下难以掌控。',
        },
        solution: {
          en: 'Iteratively tuned acceleration curves, planar max speed caps, boost duration, and airborne turning responsiveness while linking ramp launches to the team’s trick tracker.',
          zh: '通过多轮实机试玩反复调整加速度、平面速度上限、加速持续时间与空中转向响应，使起跳既能完成空中特技，又能稳健衔接落地赛道。',
        },
        reflection: {
          en: 'Tuning one movement state in isolation breaks others. A remaining prototype limitation is drifting too far off-track; a checkpoint return-to-track recovery system is the top next priority.',
          zh: '运动手感不能孤立调参。当前原型仍存在偏离赛道过远难以返回的限制，自动检查点回溯机制是下一步最务实的改进重点。',
        },
      },
      {
        title: {
          en: 'Preventing Movement-State Corruption Across Overlapping Effects',
          zh: '多重临时移动效果叠加时的状态恢复',
        },
        problem: {
          en: 'Boost ramps, nitro items, hostile interference (traps/snowballs/fog), and the ice lake all modified shared locomotion variables simultaneously.',
          zh: '加速坡道、氮气、干扰道具与冰湖同时作用于同一组滑雪移动参数，叠加触发时容易造成速度或摩擦力残留异常。',
        },
        solution: {
          en: 'Tested combined activation/expiration sequences across the controller and verified timed resets and zone-exit restoration alongside clear HUD feedback (shield visual, ice warning).',
          zh: '围绕角色控制器梳理了定时到期与离区恢复逻辑，结合护盾视觉反馈与冰湖警告提示，确保各项临时状态干净还原。',
        },
        reflection: {
          en: 'Controller-level state coordination proved just as vital as implementing each individual item.',
          zh: '在多人竞速游戏中，角色控制器层的状态协调与单个道具逻辑同等重要。',
        },
      },
    ],
    gallery: [
      {
        src: './assets/ski-party/cover.webp',
        title: { en: 'SKI PARTY Main Menu', zh: 'SKI PARTY 主界面' },
        caption: {
          en: 'Stylized alpine winter village setting for up to 5 online players across Race Mode and Fun Mode.',
          zh: '面向最多 5 名在线玩家的雪地村庄主题，包含竞速模式与趣味绘画模式。',
        },
        tag: { en: 'Cover', zh: '封面' },
      },
      {
        src: './assets/ski-party/fig-2.webp',
        title: { en: 'Boost Ramp Launch & Aerial Control', zh: '加速坡道起跳与空中操控' },
        caption: {
          en: 'Launching off a tuned boost ramp into airborne spins connected to the trick scoring system.',
          zh: '通过调优后的加速坡道起跳，并在空中完成与特技计分衔接的转向旋转动作。',
        },
        tag: { en: 'Race Mode', zh: '竞速机制' },
      },
      {
        src: './assets/ski-party/fig-3.webp',
        title: { en: 'Nitro Item Activation', zh: '氮气加速道具生效' },
        caption: {
          en: 'Inventory triggers timed nitro speed states with visible trail and HUD feedback.',
          zh: '道具栏触发限时氮气加速，并伴随清晰的拖尾特效与界面状态提示。',
        },
        tag: { en: 'Items', zh: '道具系统' },
      },
      {
        src: './assets/ski-party/fig-4.webp',
        title: { en: 'Defensive Shield Feedback', zh: '防御护盾实时反馈' },
        caption: {
          en: 'Active shield protects racers from disruptive traps and snowballs during close downhill overtakes.',
          zh: '护盾生效后可抵御陷阱与雪球干扰，为竞速提供攻防博弈空间。',
        },
        tag: { en: 'Defense', zh: '攻防交互' },
      },
      {
        src: './assets/ski-party/fig-5.webp',
        title: { en: 'Combined Race & Trick Podium', zh: '名次与特技综合结算' },
        caption: {
          en: 'Team’s race results screen combining finishing placement with aerial trick points.',
          zh: '团队结算画面将到达名次与空中特技积分合并计分。',
        },
        tag: { en: 'Results', zh: '赛果结算' },
      },
      {
        src: './assets/ski-party/fig-6.webp',
        title: { en: 'Fun Mode Snow-Trail Drawing', zh: '趣味模式雪地轨迹绘画' },
        caption: {
          en: 'Team’s contrasting social deduction mode using coloured ski trails as snow canvases (credited to Fan Yinjie & Huang Yuting).',
          zh: '团队打造的对比社交模式：利用彩色滑雪轨迹在雪地作画并投票推理（队友主导实现）。',
        },
        tag: { en: 'Team Mode', zh: '团队模式' },
      },
      {
        src: './assets/ski-party/fig-7.webp',
        title: { en: 'Snow Fog Visibility Interference', zh: '雪雾视线干扰效果' },
        caption: {
          en: 'Snow fog temporarily alters visibility during multiplayer rounds, adding tactical variety.',
          zh: '雪雾效果在联机对局中短暂改变能见度，丰富道具博弈层次。',
        },
        tag: { en: 'Hazard', zh: '环境效果' },
      },
    ],
    links: [
      {
        label: { en: 'Watch Trailer', zh: '观看预告片' },
        url: 'https://drive.google.com/file/d/1_844VlE9nTLl_5AVn_QUQvrJna-jGCxB/view?usp=sharing',
        kind: 'trailer',
      },
      {
        label: { en: 'Watch Gameplay', zh: '观看实机演示' },
        url: 'https://drive.google.com/file/d/1vFcNvyD3N3XCUYzPsuhwn0p_ezrFHsuU/view?usp=sharing',
        kind: 'video',
      },
      {
        label: { en: 'Playable Build Folder', zh: '获取可玩构建包' },
        url: 'https://drive.google.com/drive/folders/1WdXDjEoWJxvaRBHw7c7Ow9sB5tXVyQSB?usp=sharing',
        kind: 'build',
      },
    ],
    teamCredits: {
      en: '5-member team: Qian Jiahao (Team Lead, Race Mode ramps/airborne/items/ice lake, character-ski binding, shared integration); Fan Yinjie (lobby, customisation, Fun Mode & shared integration); Dai Xiaofei (race environment & trailer); Huang Yuting (art, Fun Mode environment, TV display & trailer); Tang Feilian (initial trick system).',
      zh: '5 人团队分工：钱佳豪（组长、竞速模式坡道/空中/道具/冰湖、雪板绑定与共同整合）；Fan Yinjie（大厅、自定义、趣味模式与共同整合）；Dai Xiaofei（竞速场景与预告片）；Huang Yuting（美术、趣味模式场景、大屏展示与预告片）；Tang Feilian（初始特技系统）。',
    },
    assetsAndTools: {
      en: 'Built in Unity (C#) & Photon PUN using Arcade Ski Controller and Paint in 3D foundations. Race Mode scripts were developed with Codex assistance alongside manual character-ski rigging, parameter calibration, multiplayer testing, and shared integration.',
      zh: '基于 Unity (C#)、Photon PUN、Arcade Ski Controller 与 Paint in 3D 构建。竞速模式脚本由 Codex 辅助编写，角色雪板绑定、参数调优、联机测试与系统整合均由本人主导完成。',
    },
  },
  {
    id: 'ilmyrna',
    index: '03',
    title: 'The Liberation of Ilmyrna',
    category: 'games',
    genre: { en: '3D Action-Adventure RPG', zh: '3D 开放世界动作 RPG' },
    tagline: {
      en: 'Multi-island quest architecture, calibrated contextual climbing, and Unity Editor workflow automation.',
      zh: '跨三座岛屿的任务叙事架构、手部锚点校准攀爬系统与自定义 Unity 编辑器批处理工具。',
    },
    accent: '#ff6b8b',
    cover: './assets/ilmyrna/cover.webp',
    year: 'Sept. 2025',
    duration: { en: '2–4 Weeks', zh: '约 2–4 周' },
    teamSize: { en: '5 Members (Team Lead)', zh: '5 人团队（组长）' },
    role: {
      en: 'Team Leader · Traversal & Quest Architect · Unity Editor Tools',
      zh: '团队负责人 · 攀爬与任务系统设计开发 · Unity 编辑器工具与整合',
    },
    platform: { en: 'Windows PC', zh: 'Windows PC' },
    techStack: ['Unity', 'C#', 'Animator State Machines', 'Unity Editor Tools', 'Quest Architecture'],
    cmuHighlight: {
      en: 'Replaced ill-fitting store traversal with calibrated climb-anchor logic, authored custom Unity Editor batch tools, and led 5-person shared controller integration.',
      zh: '改造不适配的商店攀爬插件并校准手部锚点对齐，编写自定义 Unity 编辑器批处理工具，统筹 5 人共用控制器整合。',
    },
    ntuHighlight: {
      en: 'Connects narrative progression (3-island rescue arc) directly to spatial affordances, Animator state trees, HUD panels, audio zones, and boss VFX.',
      zh: '将三岛救援叙事与空间探索动线紧密耦合，完整展示任务流程图、攀爬动画状态树、HUD 面板与 Boss 区域特效。',
    },
    overview: {
      en: 'A third-person 3D action-adventure RPG following a young protagonist seeking a cure for her sick grandmother. Early local medicine quests lead to a church revelation about a curse, launching a journey across three interconnected islands culminating at Devine Veil Isle and a final confrontation with boss Ilmyrna.',
      zh: '一款第三人称 3D 动作冒险 RPG：少女为患病祖母寻找解药，经由早期草药任务在教堂揭开诅咒真相，踏上横跨三座互联岛屿的冒险，最终抵达 Devine Veil Isle 与 Boss Ilmyrna 展开决战。',
    },
    myContribution: [
      {
        en: 'Led the 5-person production around a shared player-controller baseline to minimize merge conflicts across combat, parkour, and climbing workstreams.',
        zh: '担任 5 人团队负责人，围绕统一玩家控制器协调战斗、跑酷与攀爬三条开发线，减少多人整合冲突。',
      },
      {
        en: 'Designed the three-island quest progression and island connections, implementing quest flow, memory-crystal interaction panels, apple easter-egg rewards, and health/stamina UI configuration.',
        zh: '设计三座岛屿的连接动线与完整主线任务结构，完成任务交互逻辑、记忆水晶提示面板、苹果彩蛋奖励及生命/体力 UI 配置。',
      },
      {
        en: 'Adapted contextual climbing beyond FS Parkour and Climbing System, calibrating player offsets and climb-anchor positions so character palms convincingly contact wooden ledges during stationary hangs and lateral transitions.',
        zh: '基于并改造 FS Parkour and Climbing System，通过玩家偏移与攀爬锚点校准解决手掌穿模/悬空问题，确保停留与横移顺滑自然。',
      },
      {
        en: 'Authored custom Unity Editor batch tools to streamline collaborative scene setup, plus area audio triggers and boss arena VFX.',
        zh: '编写自定义 Unity 编辑器批处理工具提升团队场景配置效率，并负责区域音效与 Boss 区域特效。',
      },
    ],
    engineeringCases: [
      {
        title: {
          en: 'Calibrating Climb-Anchor Contact & Ledge Transitions',
          zh: '攀爬手掌贴合锚点校准与点间过渡',
        },
        problem: {
          en: 'The off-the-shelf FS Parkour & Climbing foundation did not match our stylized character proportions—character palms floated away from or clipped into wooden ledge anchors, breaking visual trust in the traversal route.',
          zh: '现成插件 FS Parkour and Climbing System 与团队卡通角色比例不匹配，手掌无法自然贴合木质攀爬点，破坏了探索路线的可信度。',
        },
        solution: {
          en: 'Defined project-specific climbing behavior with animation state trees and ledge detection, then calibrated player offsets and climb-point transforms across ledges while verifying continuous left/right point transitions.',
          zh: '结合动画状态树与检测逻辑定制攀爬行为，逐一校准角色偏移与攀爬点空间位置，同时验证停留姿态与连续横移的对齐表现。',
        },
        reflection: {
          en: 'Technical correctness and convincing visual contact must be designed together—players read climbable architecture through visible hand contact. Next step: broader ledge geometry tests and signifier readability checks.',
          zh: '“技术可运行”与“视觉可信”必须协同设计，玩家正是通过手部接触来阅读可攀爬路线。下一步将测试更多几何坡面并检验路线引导清晰度。',
        },
      },
      {
        title: {
          en: 'Binding Spatial Traversal to Narrative Quest Structure',
          zh: '将空间穿越机制与叙事任务流统一编排',
        },
        problem: {
          en: 'Open island exploration risked feeling like disconnected technical gyms (climbing here, combat there) without a clear dramatic pull.',
          zh: '开放岛屿地图若缺乏统一编排，容易沦为彼此割裂的机制展示区，玩家难以感知前进目标。',
        },
        solution: {
          en: 'Structured a six-stage main quest graph linking family motivation → early NPC requests → church revelation → harbour ship route → Devine Veil Isle traversal → Ilmyrna boss finale, supported by proximity prompts and memory panels.',
          zh: '构建六阶段主线任务图谱（家族动机 → 早期任务 → 教堂揭示 → 港口航线 → 跨岛攀爬与战斗 → Ilmyrna 决战），并配以靠近提示与记忆内容面板。',
        },
        reflection: {
          en: 'Placing climb points directly alongside harbour routes and quest beats turned traversal from an isolated feature into storytelling momentum.',
          zh: '将攀爬点布置与港口航线、任务节拍结合，使移动机制真正成为推进故事的叙事动力。',
        },
      },
    ],
    gallery: [
      {
        src: './assets/ilmyrna/cover.webp',
        title: { en: 'Title Screen — The Liberation of Ilmyrna', zh: '主界面 — The Liberation of Ilmyrna' },
        caption: {
          en: 'Stylized fantasy archipelago setting the tone for the three-island rescue adventure.',
          zh: '绚丽的奇幻群岛主界面，奠定三座岛屿拯救祖母的冒险基调。',
        },
        tag: { en: 'Cover', zh: '封面' },
      },
      {
        src: './assets/ilmyrna/fig-2.webp',
        title: { en: 'Implemented Main Quest Architecture', zh: '完整主线任务架构图' },
        caption: {
          en: 'Six-stage progression connecting NPC requests, church revelation, harbour crossing, Devine Veil Isle traversal, and the final Ilmyrna boss fight.',
          zh: '六阶段主线流程：从家庭动机与早期任务到教堂揭秘、跨岛航行及最终决战 Ilmyrna。',
        },
        tag: { en: 'Systems Design', zh: '任务架构' },
      },
      {
        src: './assets/ilmyrna/fig-3.webp',
        title: { en: 'Calibrated Hand Contact on Wooden Ledge', zh: '校准后的木质墙面手部贴合' },
        caption: {
          en: 'Close view of palm alignment against climb anchors after player-offset and anchor calibration.',
          zh: '调整玩家偏移与攀爬锚点位置后，角色手掌在木质边缘的贴合表现。',
        },
        tag: { en: 'Traversal', zh: '攀爬对齐' },
      },
      {
        src: './assets/ilmyrna/fig-4.webp',
        title: { en: 'Continuous Ledge-to-Ledge Transition', zh: '攀爬点连续横移过渡' },
        caption: {
          en: 'Adjacent climb pose verifying smooth movement and sustained hand contact between consecutive points.',
          zh: '相邻攀爬点过渡状态，验证连续横移过程中的接触一致性。',
        },
        tag: { en: 'Animation', zh: '点间过渡' },
      },
      {
        src: './assets/ilmyrna/climb-detection.webp',
        title: { en: 'Climb Detection & Anchor Gizmos', zh: '攀爬检测与锚点配置视图' },
        caption: {
          en: 'Unity scene diagnostic showing climb surface detection logic used to calibrate traversal reliability.',
          zh: 'Unity 场景中的攀爬表面检测视图，用于校准穿越判定精度。',
        },
        tag: { en: 'Unity Debug', zh: '引擎检测' },
      },
      {
        src: './assets/ilmyrna/climb-tree.webp',
        title: { en: 'Climbing Animator State Machine', zh: '攀爬动画状态机' },
        caption: {
          en: 'Animator state transitions governing climb entry, hang, directional movement, and dismount states.',
          zh: '控制攀爬进入、悬挂、多向移动与退出动作的 Animator 状态机。',
        },
        tag: { en: 'State Machine', zh: '状态机' },
      },
      {
        src: './assets/ilmyrna/player-ui.webp',
        title: { en: 'Health & Stamina HUD Configuration', zh: '生命与体力 UI 配置' },
        caption: {
          en: 'Player HUD setup connecting vitality, stamina consumption, and exploration feedback.',
          zh: '玩家生命值与体力条配置，连接探索穿越与战斗状态反馈。',
        },
        tag: { en: 'UI Setup', zh: '界面系统' },
      },
      {
        src: './assets/ilmyrna/boss-vfx.webp',
        title: { en: 'Final Arena VFX & Ilmyrna Confrontation', zh: 'Boss 区域特效与最终对决' },
        caption: {
          en: 'Devine Veil Isle finale featuring atmospheric boss-zone VFX (combat & boss models credited as shared team production).',
          zh: 'Devine Veil Isle 最终决战区域与氛围特效（战斗系统与 Boss 模型为团队共同成果）。',
        },
        tag: { en: 'Finale', zh: '最终决战' },
      },
    ],
    links: [
      {
        label: { en: 'Watch Gameplay Video', zh: '观看实机演示' },
        url: 'https://drive.google.com/file/d/1N8eLMjdKUnz9LoBiEJIxvLqDBGXuWqqN/view?usp=sharing',
        kind: 'video',
      },
      {
        label: { en: 'Playable Build Folder', zh: '获取可玩构建包' },
        url: 'https://drive.google.com/drive/folders/1wQpT_RxSi2ibvsvm3biAJfs5EelGNlBL?usp=sharing',
        kind: 'build',
      },
      {
        label: { en: 'Individual Presentation', zh: '观看个人讲解录像' },
        url: 'https://drive.google.com/file/d/1aZxWtSw4J8m0k9dS2QJpXieQ4JQBQgCS/view?usp=sharing',
        kind: 'talk',
      },
    ],
    teamCredits: {
      en: '5-member team: Qian Jiahao (Team Lead, climbing adaptation & calibration, quest architecture, island connections, HUD/panels/audio/boss VFX, Unity Editor batch tools & integration); Fan Yinjie, Dai Xiaofei, Tang Feilian, and Sun Yunhui (story, environments, combat & additional systems).',
      zh: '5 人团队分工：钱佳豪（组长、攀爬改造与校准、任务架构与岛屿连接、HUD/面板/区域音效/Boss 特效、Unity 编辑器工具及项目整合）；Fan Yinjie、Dai Xiaofei、Tang Feilian、Sun Yunhui（剧情、场景、战斗及其他系统）。',
    },
    assetsAndTools: {
      en: 'Built in Unity (C#). Initial climbing baseline used FS Parkour and Climbing System alongside sourced character, environment, animation, and VFX assets. Project-specific climbing/quest scripts were developed with Claude/ChatGPT assistance, with full Unity configuration, calibration, and integration performed personally.',
      zh: '基于 Unity (C#) 开发，初始攀爬参考 FS Parkour and Climbing System，角色/场景/动画/特效使用第三方素材。项目定制攀爬与任务脚本采用 Claude/ChatGPT 辅助生成，所有 Unity 配置、锚点校准与系统整合均由本人亲自完成。',
    },
    labTab: 'climb',
  },
  {
    id: 'silent-fang',
    index: '04',
    title: 'Silent Fang',
    category: 'games',
    genre: { en: 'Three-Level FPS Adventure', zh: '三关卡第一人称射击冒险' },
    tagline: {
      en: 'Modular weapon & movement systems, custom sniper-scope optics alignment, and cross-scene HUD state continuity.',
      zh: '模块化移动与武器交互、自定义狙击镜开镜弹道对齐，以及跨三关卡 HUD 与弹药状态延续排错。',
    },
    accent: '#00e5ff',
    cover: './assets/silent-fang/cover.webp',
    year: 'Apr. 2025',
    duration: { en: '2–4 Weeks', zh: '约 2–4 周' },
    teamSize: { en: '5 Members (Team Lead)', zh: '5 人团队（组长）' },
    role: {
      en: 'Team Leader · Player Controller, Weapons & Codebase Integration',
      zh: '团队负责人 · 玩家与武器系统开发 · 整体代码整合',
    },
    platform: { en: 'Windows PC', zh: 'Windows PC' },
    techStack: ['Unity', 'C#', 'Low Poly Shooter Pack', 'Realistic Sniper Scope', 'Scene Persistence'],
    cmuHighlight: {
      en: 'Classic gameplay-engineering debugging win: personally read source code to isolate a scene-transition bug and restore HUD + weapon/ammo continuity across 3 levels.',
      zh: '典型游戏工程排错案例：亲自阅读源码定位场景切换语句，恢复三关卡 HUD 与武器弹药状态延续。',
    },
    ntuHighlight: {
      en: 'Integrates modular FPS feel (walking/sprinting/crouching, melee, grenades, sniper magnification) into a cyberpunk 3-act narrative mission.',
      zh: '将模块化 FPS 交互手感（移动/近战/手雷/狙击开镜对齐）无缝融入三幕赛博朋克叙事关卡。',
    },
    overview: {
      en: 'A cyberpunk mercenary infiltration FPS spanning three connected levels: receiving the mission underground, crossing a neon-lit city to gather intel and unlock access, and confronting Ilya Novak with an ending choice. My work anchored the player’s tactile combat feel and state continuity across the entire mission.',
      zh: '一款包含三个相连关卡的赛博朋克佣兵潜入 FPS：在地下据点接取任务，穿越霓虹都市收集情报并突破防线，最终与 Ilya Novak 正面对决并迎来结局抉择。我主导了贯穿全流程的玩家操作手感与跨关卡状态延续。',
    },
    myContribution: [
      {
        en: 'Led the 5-person team and integrated the complete codebase, uniting player mechanics with teammates’ environments, enemies, minimap, and dialogue.',
        zh: '担任 5 人团队组长并负责整体代码整合，将玩家核心系统与队友的场景、敌人、小地图和剧情对话无缝衔接。',
      },
      {
        en: 'Developed and configured modular player locomotion (walk, run, sprint, jump, crouch) and combat interactions (weapon switching, ADS aiming, shooting, reload, melee, grenades, ammo/med/energy pickups).',
        zh: '开发并配置模块化玩家移动（走、跑、冲刺、跳、蹲）与武器战斗系统（切枪、瞄准、射击、换弹、近战、手雷及多类物资拾取）。',
      },
      {
        en: 'Integrated a third-party Realistic Sniper Scope asset into a complete sniper interaction—synchronizing aim animation, magnified scope transition, and shot trajectory alignment to the reticle.',
        zh: '导入独立第三方狙击镜素材并完成完整狙击体验改造：匹配开镜动画与画面切换、配置放大倍率并校准弹道命中准星。',
      },
      {
        en: 'Contributed health/energy bars, firing/grenade/impact VFX, bullet holes, and shared HUD, pickup UI, and player animation work with Fan Yinjie.',
        zh: '负责血量/能量条、开火/手雷/命中特效与弹孔，并与 Fan Yinjie 共同完成 HUD、拾取界面与玩家动画。',
      },
    ],
    engineeringCases: [
      {
        title: {
          en: 'Restoring Cross-Level HUD & Equipment Continuity (L1 → L2 → L3)',
          zh: '修复跨关卡切换 UI 消失并验证装备延续',
        },
        problem: {
          en: 'Transitioning from Level 1 (underground) to Level 2 (city) caused the player HUD to vanish completely, breaking feedback on carried weapons and remaining ammo.',
          zh: '从第 1 关地下据点切换至第 2 关城市时，玩家 UI 完全消失，且无法追踪上一关获得的武器与剩余弹药。',
        },
        solution: {
          en: 'After several failed automated fixes, I read through the scene-transition scripts personally, isolated a UI lifetime statement executed on scene change, removed it, and verified that both the HUD and carried weapon/ammo states persisted cleanly into Levels 2 and 3.',
          zh: '多次常规修改失败后，我亲自通读相关代码，精准定位到一条干扰场景切换时 UI 行为的语句；将其删除并复测后，HUD 与武器弹药状态稳定延续至第 2、3 关。',
        },
        reflection: {
          en: 'Even a single-line root cause requires direct code comprehension and verifying actual player state—not merely checking whether a canvas renders.',
          zh: '即便最终只改动一行代码，突破口也来自亲自读懂代码并核对真实玩家状态，而不仅是看界面是否出现。',
        },
      },
      {
        title: {
          en: 'Aligning Sniper Magnification, Aim Animation & Shot Trajectory',
          zh: '狙击镜开镜动画、放大视图与弹道落点一致性',
        },
        problem: {
          en: 'The base rifle had no functional optical scope, and simply dropping in a scope asset caused view transitions and bullet impacts to disagree with the reticle.',
          zh: '原始步枪缺少可用瞄准镜，直接拼装第三方素材会导致开镜动画、放大视野与实际弹着点脱节。',
        },
        solution: {
          en: 'Synchronized the rifle aim animation with the scope-view transition, configured magnification optics, and calibrated bullet trajectory so shots land reliably on the reticle.',
          zh: '将举枪瞄准动画与开镜切换时序对齐，配置放大倍率并微调射击弹道，让视野、动作与命中反馈完全一致。',
        },
        reflection: {
          en: 'Good gunplay depends on synchronizing animation timing, camera presentation, and hit feedback until the player feels zero seam between them.',
          zh: '扎实的手感需要将动画时序、镜头切换与弹着反馈校准为一体，让玩家感受不到系统拼合的缝隙。',
        },
      },
    ],
    gallery: [
      {
        src: './assets/silent-fang/cover.webp',
        title: { en: 'Silent Fang Title Screen', zh: 'Silent Fang 主界面' },
        caption: {
          en: 'Neon cyberpunk atmosphere introducing the three-level mercenary infiltration mission.',
          zh: '赛博朋克霓虹风格主界面，引出三关卡佣兵潜入任务。',
        },
        tag: { en: 'Cover', zh: '封面' },
      },
      {
        src: './assets/silent-fang/fig-2.webp',
        title: { en: 'Sniper Rifle Pre-Aim Stance', zh: '狙击枪开镜前持枪视角' },
        caption: {
          en: 'Hip-fire / ready view immediately preceding the synchronized scope transition.',
          zh: '进入开镜切换前的狙击枪持枪姿态，与下一帧瞄准视图形成完整过渡。',
        },
        tag: { en: 'Weapons', zh: '武器交互' },
      },
      {
        src: './assets/silent-fang/fig-3.webp',
        title: { en: 'Magnified Sniper Scope & Reticle Alignment', zh: '狙击镜放大视野与准星对齐' },
        caption: {
          en: 'Integrated Realistic Sniper Scope showing optical magnification aligned with adjusted bullet trajectory.',
          zh: '集成后的狙击镜放大视角，画面倍率、准星与弹道命中点精确对应。',
        },
        tag: { en: 'Optics', zh: '开镜对齐' },
      },
      {
        src: './assets/silent-fang/fig-4.webp',
        title: { en: 'Level 1 Underground HUD & Weapon State', zh: '第 1 关地下据点 HUD 状态' },
        caption: {
          en: 'Active weapon, ammunition reserve, objective tracker, and minimap prior to transitioning to Level 2.',
          zh: '第 1 关中的持枪界面、弹药余量与任务提示，作为跨关连续性核对基准。',
        },
        tag: { en: 'Level 1', zh: '第 1 关' },
      },
      {
        src: './assets/silent-fang/fig-5.webp',
        title: { en: 'Level 2 City HUD Continuity Verified', zh: '第 2 关都市关卡 HUD 延续验证' },
        caption: {
          en: 'Restored HUD and weapon interface persisting smoothly into the neon city level after fixing the scene-transition bug.',
          zh: '修复场景切换语句后，进入霓虹都市关卡时 HUD 与装备界面正常延续。',
        },
        tag: { en: 'Level 2', zh: '第 2 关' },
      },
      {
        src: './assets/silent-fang/fig-6.webp',
        title: { en: 'Underground Mission Briefing & NPC', zh: '地下据点 NPC 任务交互' },
        caption: {
          en: 'First-person exploration and mission briefing launching the infiltration narrative.',
          zh: '第一人称视角下的地下据点探索与 NPC 任务接取。',
        },
        tag: { en: 'Narrative', zh: '任务开篇' },
      },
      {
        src: './assets/silent-fang/fig-7.webp',
        title: { en: 'Level 3 Final Confrontation (Ilya Novak)', zh: '第 3 关最终对决（Ilya Novak）' },
        caption: {
          en: 'Mission finale completing the three-level progression (narrative, enemy AI, and environments credited to teammates).',
          zh: '三关卡流程的最终决战场景（剧情、敌人与场景由团队成员协作完成）。',
        },
        tag: { en: 'Finale', zh: '最终关卡' },
      },
    ],
    links: [
      {
        label: { en: 'Watch Recorded Demo', zh: '观看实机录像' },
        url: 'https://drive.google.com/file/d/1yqSVTVVMbHiGC2QLrsxPkU3CV43LAjlT/view?usp=sharing',
        kind: 'video',
      },
      {
        label: { en: 'Playable Build Folder', zh: '获取可玩构建包' },
        url: 'https://drive.google.com/drive/folders/1TUhxXYl6KafVsv1IB2WUPDP5MBhTf6BA?usp=sharing',
        kind: 'build',
      },
    ],
    teamCredits: {
      en: '5-member team: Qian Jiahao (Team Lead, player movement/weapons/sniper scope, VFX, codebase integration, shared HUD/pickup/animation); Fan Yinjie (dialogue, story events, endings & shared UI); Dai Xiaofei (environments & interactions); Liu Shenyan (enemies & animation); Liu Fengning (initial Level 2 environment, tuning & minimap). Note: minor text-display and ending-playback issues visible in the earlier demo recording were subsequently fixed in the playable build.',
      zh: '5 人团队分工：钱佳豪（组长、玩家移动/武器/狙击镜、特效、代码整合及共享 HUD/拾取/动画）；Fan Yinjie（对话、剧情事件、结局与共享界面）；Dai Xiaofei（场景与交互）；Liu Shenyan（敌人与动画）；Liu Fengning（第 2 关初始场景、调优与小地图）。注：录像中出现的文字显示与结局播放小问题已在最新构建包中修复。',
    },
    assetsAndTools: {
      en: 'Built in Unity (C#) extending Low Poly Shooter Pack v4.3, Realistic Sniper Scope, and sourced art/effects. Feature code was AI-assisted; Unity setup, scope alignment, direct source-code debugging of the scene-change bug, and team integration were completed personally.',
      zh: '基于 Unity (C#)、Low Poly Shooter Pack v4.3、Realistic Sniper Scope 及第三方素材扩展开发。功能脚本借助 AI 辅助生成，Unity 配置、狙击镜对齐、跨关 UI 源码定位排错与整体代码整合均由本人独立完成。',
    },
  },
  {
    id: 'duneshard',
    index: '05',
    title: 'DUNESHARD',
    category: 'games',
    genre: { en: 'Co-op PvE Roguelike FPS', zh: '双人合作 Roguelike FPS' },
    tagline: {
      en: 'Solo 1-week Photon PUN 2 cooperative desert expedition showcasing a repeatable Codex-assisted engineering loop.',
      zh: '约 1 周独立完成的 Photon PUN 2 双人沙漠合作探险原型，展现可复用的 Codex 协作开发闭环。',
    },
    accent: '#e69f42',
    cover: './assets/duneshard/cover.webp',
    year: '2026',
    duration: { en: '~1 Week Sprint', zh: '约 1 周极速原型' },
    teamSize: { en: 'Solo Developer (1)', zh: '独立完成（个人作品）' },
    role: {
      en: 'Individual Developer · Co-op Rules, Encounter Design & Codex-Assisted Implementation',
      zh: '独立开发者 · 合作规则设计 · 场景刷怪布置 · Codex 协作迭代与双端测试',
    },
    platform: { en: 'Windows PC (2-Player Online Co-op)', zh: 'Windows PC（双人在线联机）' },
    techStack: ['Unity', 'C#', 'Photon PUN 2', 'MFPS 2.0', 'Object Pooling', 'Codex Workflow'],
    cmuHighlight: {
      en: 'Rapid 1-week solo vertical slice (BVW-style sprint): 2-client networked encounter gating, object pooling, boss finale, and disciplined scope cutting.',
      zh: '贴合 CMU BVW 节奏的 1 周独立原型冲刺：双客户端联机锁房、对象池优化、Boss 终战与克制的范围取舍。',
    },
    ntuHighlight: {
      en: 'Exemplifies NTU GDAT’s ideal AI transparency: explicitly documents the Requirements → Codex → Unity Test → Mismatch Feedback → Code Inspection loop.',
      zh: '完美契合 NTU GDAT 对生成式 AI 透明度的要求：清晰拆解“需求定义 → Codex 实现 → 双端实测 → 缺陷反馈 → 源码核查”方法论。',
    },
    overview: {
      en: 'DUNESHARD is an individual ~1-week cooperative PvE prototype built over Photon PUN 2 and MFPS. Two players create or join an online room and push through five desert temple encounter areas—featuring dual-entry barrier locks, a statue holdout, random shrine blessings (such as infinite magazine ammo), a final desert boss, and a completion portal leading to a next-stage placeholder.',
      zh: 'DUNESHARD 是我在约 1 周内基于 Photon PUN 2 与 MFPS 独立完成的双人合作 PvE 原型。两名玩家在线组队进入沙漠神殿，依次经历五个遭遇区域——包含双人齐入封门战斗、雕像防守、神龛随机祝福（如无限弹匣）、沙漠 Boss 决战及通往下一阶段占位的沙漩涡传送门。',
    },
    myContribution: [
      {
        en: 'Owned full individual scope and gameplay rules: dual-player room-lock triggers, barrier reopening on clear, disabled friendly fire, full-team-down reset, shrine blessings, and 5-area progression.',
        zh: '独立决策可玩范围与合作规则：双人齐入封门、清怪开路、关闭友伤、全员倒地重置、随机神龛祝福及五区域节奏。',
      },
      {
        en: 'Personally designed the temple route and placed player spawns, enemy spawn points, doors, and shrine triggers across all five areas in Unity.',
        zh: '亲自规划神殿遭遇路线，在 Unity 中完成全部五个区域的玩家出生点、怪物刷新点、屏障门与神龛配置。',
      },
      {
        en: 'Executed structured two-client testing (Unity Editor + standalone Windows build simultaneously) to expose network synchronization and collider flaws.',
        zh: '使用 Unity Editor 与独立构建包同步开展双客户端联机实测，定位网络门控与碰撞体缺陷。',
      },
      {
        en: 'Established a repeatable AI-assisted engineering loop with Codex, stepping into direct C# code inspection whenever iterative prompts plateaued.',
        zh: '建立可复用的 Codex 协作闭环，在多次 AI 修正未能根治问题时直接切入 C# 代码研读与修正。',
      },
    ],
    engineeringCases: [
      {
        title: {
          en: 'Making Combat Room Entry a True Dual-Client Synchronized Event',
          zh: '将遭遇战封门改造为真正的双客户端同步事件',
        },
        problem: {
          en: 'During two-client testing (Editor + Build), the first player crossing a threshold sealed the room barrier immediately—locking the teammate outside the fight.',
          zh: '在编辑器与构建包双端联机测试中，一名玩家先踏入房间即会立刻关闭屏障，将仍在室外的队友锁在战区之外。',
        },
        solution: {
          en: 'Formulated strict two-player occupancy rules and directed Codex to refactor local-ownership filtering and entry checks, then verified across both clients that barriers only seal once both players stand inside and reopen together on clear.',
          zh: '明确双人全部进入才触发封锁的规则，指导 Codex 重构本地归属过滤与入室检测，并在双客户端上连续验证“双入封门 → 清怪开路”的同步一致性。',
        },
        reflection: {
          en: 'Multiplayer rules cannot be trusted from single-editor tests; verifying asymmetrical host/client perspectives exposed edge cases immediately.',
          zh: '联机规则绝不能仅凭单端测试验收，双视角同步验证能第一时间暴露所有边界漏洞。',
        },
      },
      {
        title: {
          en: 'Hitbox Separation & Object Pooling for Encounter Stability',
          zh: '受击盒分离与对象池缓解刷怪负荷',
        },
        problem: {
          en: 'Monsters suffered unreliable hit registration while oversized colliders shoved players awkwardly; simultaneously spawning many animated NavMeshAgent enemies slowed builds down.',
          zh: '早期怪物存在命中判定不稳定、过大碰撞体推挤玩家的问题，且多波次同时生成大量带动画与 NavMeshAgent 的敌人会导致构建版本掉帧卡顿。',
        },
        solution: {
          en: 'Separated blocking colliders from dedicated damage hitboxes, bounded active enemy waves, and adopted object pooling so defeated monsters return to the pool for later waves—preserving encounter variety without cutting enemy locations.',
          zh: '将阻挡碰撞体与受击区分离，合理限制并发波次，并引入对象池机制让阵亡怪物回收复用，在不牺牲遭遇战丰富度的前提下缓解运行负荷。',
        },
        reflection: {
          en: 'Scope discipline mattered most in a 1-week sprint: delivering a connected 2-player 5-room loop with a boss beat chasing the originally proposed 4-player endless hub.',
          zh: '在一周冲刺中，范围取舍比堆砌功能更关键：交付连贯可测的双人五房间 + Boss 闭环，远胜于留下残缺的四人大厅方案。',
        },
      },
    ],
    gallery: [
      {
        src: './assets/duneshard/cover.webp',
        title: { en: 'DUNESHARD Title Screen', zh: 'DUNESHARD 主界面' },
        caption: {
          en: 'Buried Sun Expedition — two-player desert roguelike prototype built in ~1 week.',
          zh: '沙漠神殿双人合作 Roguelike 原型主界面，约一周独立冲刺完成。',
        },
        tag: { en: 'Cover', zh: '封面' },
      },
      {
        src: './assets/duneshard/fig-2.webp',
        title: { en: 'Dual-Client Sync: Sealed Encounter Room', zh: '双客户端实测：遭遇战封门同步' },
        caption: {
          en: 'Synchronized dual-client view confirming barriers close only after both players enter the combat room.',
          zh: '双客户端同框视图，验证两名玩家全部进入后战斗屏障才同步封锁。',
        },
        tag: { en: 'Photon PUN 2', zh: '联机同步' },
      },
      {
        src: './assets/duneshard/fig-3.webp',
        title: { en: 'Dual-Client Sync: Route Reopened', zh: '双客户端实测：清怪后路线重开' },
        caption: {
          en: 'Both clients observe the barrier drop and the path forward unlock upon clearing the encounter objective.',
          zh: '完成房间战斗目标后，双端同步解除屏障并开放通往下一区域的路线。',
        },
        tag: { en: 'Co-op Loop', zh: '合作流程' },
      },
      {
        src: './assets/duneshard/fig-4.webp',
        title: { en: 'Random Shrine Blessing Confirmation', zh: '神龛随机祝福奖励确认' },
        caption: {
          en: 'Interacting with the desert shrine grants a random run modifier (shown: infinite magazine ammunition).',
          zh: '神殿神龛提供随机肉鸽祝福并展示已激活效果（图示为无限弹匣祝福）。',
        },
        tag: { en: 'Roguelike', zh: '祝福系统' },
      },
      {
        src: './assets/duneshard/fig-5.webp',
        title: { en: 'Final Desert Boss Encounter', zh: '最终区域沙漠 Boss 战' },
        caption: {
          en: 'Final encounter room pairing cooperative fire with separated damage hitboxes and wave pacing.',
          zh: '最终区域的 Boss 遭遇战，检验双人火力协作与独立受击盒判定。',
        },
        tag: { en: 'Boss Fight', zh: 'Boss 战' },
      },
      {
        src: './assets/duneshard/fig-6.webp',
        title: { en: 'Completion Portal & Stage Countdown', zh: '通关沙漩涡传送门与倒计时' },
        caption: {
          en: 'Defeating the boss activates the sand-vortex portal and countdown leading to a next-stage placeholder.',
          zh: '击败 Boss 后解锁沙漩涡传送门与倒计时，通往下一层占位场景。',
        },
        tag: { en: 'Finale', zh: '通关节点' },
      },
    ],
    links: [
      {
        label: { en: 'Watch Gameplay on YouTube', zh: '在 YouTube 观看实机' },
        url: 'https://youtu.be/nJfBb88dZYE',
        kind: 'video',
      },
      {
        label: { en: 'Download Windows Build', zh: '下载 Windows 构建包' },
        url: 'https://drive.google.com/file/d/1j9vCOzf0NsKhPF44AQvF35VWImL7FLrz/view?usp=sharing',
        kind: 'build',
      },
    ],
    teamCredits: {
      en: 'Individual coursework project by Qian Jiahao. Responsible for all playable scope decisions, cooperative encounter rules, spawn placement, two-client verification, and iterative problem diagnosis.',
      zh: '钱佳豪独立完成的个人课程项目，全面负责玩法范围决策、合作遭遇战规则、出生与刷怪点布置、双客户端联机测试及排错迭代。',
    },
    assetsAndTools: {
      en: 'Built in Unity (C#) over MFPS 2.0 Multiplayer FPS and Photon PUN 2. Visual assets sourced from Unity Asset Store (The Grand Egyptian Temple, MONSTER FULL PACK VOL 2, Realistic ARPG Sand VFX).',
      zh: '基于 Unity (C#)、MFPS 2.0 与 Photon PUN 2 构建。美术素材来自 Unity Asset Store（The Grand Egyptian Temple、MONSTER FULL PACK VOL 2、Realistic ARPG Sand VFX），不列为本人原创模型。',
    },
    aiDisclosure: {
      en: 'Transparent Codex Workflow: Used Codex for gameplay brainstorming, C# script generation, and partial Unity wiring inside a disciplined 5-step loop (Specify Rule → Generate → Configure & Test Across Two Clients → Feed Back Exact Mismatches → Inspect Code Directly When Needed). Reusable test templates and automated checks are planned future work.',
      zh: '透明 AI 协作说明：使用 Codex 辅助玩法提案、C# 代码生成与部分对象连接，并遵循严格的 5 步工程闭环（定义规则 → 生成实现 → Unity 配置与双端实测 → 精准反馈不符项 → 多次失败时亲自研读源码）。可复用测试模板与自动化检查为后续迭代方向。',
    },
    labTab: 'coop',
  },
  {
    id: 'laundry-daydreamer',
    index: '06',
    title: 'The Laundry Daydreamer',
    category: '3d',
    genre: { en: '3D Character Animation (Maya)', zh: 'Maya 3D 角色动画' },
    tagline: {
      en: 'Character garment fitting, facial acting, camera choreography, and Graph Editor polish for Shots 24–27.',
      zh: 'Maya 角色服装适配绑定、镜头 24–27 人物表演与表情、摄影机运动及 Graph Editor 曲线精修。',
    },
    accent: '#a78bfa',
    cover: './assets/laundry/reaction.webp',
    year: '2025',
    duration: { en: 'Coursework Production', zh: '课程团队动画制作' },
    teamSize: { en: 'Team Production (Shots 24–27 Owned)', zh: '团队合作（个人负责镜头 24–27）' },
    role: {
      en: 'Character Preparation & Animator (Shots 24–27)',
      zh: '角色准备与动画师（负责第 24–27 镜头）',
    },
    platform: { en: 'Autodesk Maya (Animated Short)', zh: 'Autodesk Maya 动画短片' },
    techStack: ['Autodesk Maya', 'Rigging & Garment Fit', 'Graph Editor', 'Camera Staging', 'Facial Acting'],
    cmuHighlight: {
      en: 'Demonstrates cross-disciplinary empathy with animators—essential for CMU ETC’s artist-programmer production teams.',
      zh: '展现对 3D 动画与镜头语言的实操理解，契合 CMU ETC 程序员与美术协同生产的跨学科文化。',
    },
    ntuHighlight: {
      en: 'Shows full animation craft process (rigging prep → keyframe blocking → Maya Graph Editor curve polish → final cut) with exact shot attribution.',
      zh: '完整展示从角色准备、关键帧表演到 Maya Graph Editor 曲线精修的制作过程，镜头归属清晰透明。',
    },
    overview: {
      en: 'A whimsical 3D animated short set in a laundromat where everyday chores dissolve into daydreaming. Within the team production, I owned character preparation (garment fitting, rigging adjustments, shoes and wig calibration) and full animation execution for Shots 24–27—choreographing character acting, facial expressions, camera motion, washing-machine rotation, and the cat’s comedic reaction.',
      zh: '一部发生在自助洗衣房的奇幻日常 3D 动画短片。在团队制作中，我负责前期角色准备（服装适配与绑定、鞋子及假发调整），并独立完成第 24–27 镜头的全流程动画：涵盖角色肢体与面部表演、摄影机调度、洗衣机旋转与猫咪反应。',
    },
    myContribution: [
      {
        en: 'Character preparation: fitted garments to the character rig, adjusted shoe and wig alignment to prevent interpenetration during motion.',
        zh: '完成角色动画前准备：服装适配与绑定处理、鞋子与假发贴合调整，避免运动穿模。',
      },
      {
        en: 'Animated Shots 24–27 end-to-end: entrance pacing, character acting and facial expression beats, and matching camera framing.',
        zh: '独立完成第 24–27 镜头动画：入场节奏、人物动作与微表情节拍及配套摄影机运动。',
      },
      {
        en: 'Synchronized secondary props and sidekick beats—including the rotating washing-machine drum and the cat’s reactive turn—refined via Maya Graph Editor tangent curves.',
        zh: '同步制作洗衣机滚筒转动与猫咪反应动作，并通过 Maya Graph Editor 精修动画曲线缓入缓出。',
      },
    ],
    engineeringCases: [
      {
        title: {
          en: 'Refining Acting Timing & Secondary Motion in Maya Graph Editor',
          zh: '借助 Maya Graph Editor 精修表演节奏与次级运动',
        },
        problem: {
          en: 'Initial blocked keyframes produced mechanical linear ease between character expression changes, camera sweeps, and the cat’s reaction beat.',
          zh: '初版关键帧在人物神态变化、镜头推拉与猫咪反应之间存在生硬的机械匀速感。',
        },
        solution: {
          en: 'Cleaned rotation/translation tangents in Maya’s Graph Editor to establish clear anticipation, settle holds, and synchronized timing between the protagonist and cat.',
          zh: '在 Maya Graph Editor 中调整位移与旋转曲线切线，强化预备动作、停顿留白与角色/猫咪之间的节奏呼应。',
        },
        reflection: {
          en: 'Hands-on animation production deepened how I evaluate timing, camera staging, and animation blending when programming gameplay systems in Unity.',
          zh: '亲手打磨动画曲线与镜头的经历，让我回到 Unity 开发游戏状态机与动画融合时对节奏感和镜头语言有了更敏锐的直觉。',
        },
      },
    ],
    gallery: [
      {
        src: './assets/laundry/reaction.webp',
        title: { en: 'Shot 24–27 Final Cut — Character & Cat Beat', zh: '第 24–27 镜头成片 — 角色与猫咪反应' },
        caption: {
          en: 'Final rendered frame from my owned shots capturing character acting, laundromat staging, and cat reaction.',
          zh: '本人负责镜头的最终成片画面，展示人物表演、洗衣房构图与猫咪反应。',
        },
        tag: { en: 'Final Shot', zh: '成片镜头' },
      },
      {
        src: './assets/laundry/reveal.webp',
        title: { en: 'Shot 24–27 — Reveal & Staging', zh: '第 24–27 镜头 — 画面揭示与调度' },
        caption: {
          en: 'Camera staging and washing-machine rotation framing inside the laundromat sequence.',
          zh: '洗衣房内的镜头构图与洗衣机转动配合画面。',
        },
        tag: { en: 'Camera', zh: '镜头调度' },
      },
      {
        src: './assets/laundry/entrance.webp',
        title: { en: 'Shot 24–27 — Entrance Beat', zh: '第 24–27 镜头 — 入场节奏' },
        caption: {
          en: 'Character entrance timing and weight shift established before the main reaction.',
          zh: '主反应镜头前的角色入场步伐与重心过渡。',
        },
        tag: { en: 'Acting', zh: '动作表演' },
      },
      {
        src: './assets/laundry/rigging.webp',
        title: { en: 'Character Prep — Garment, Shoes & Wig Setup', zh: '角色准备 — 服装、鞋子与假发适配' },
        caption: {
          en: 'Maya viewport process showing garment rigging and accessory alignment prior to shot animation.',
          zh: 'Maya 视口中的服装绑定与配饰校准过程。',
        },
        tag: { en: 'Rigging Prep', zh: '绑定准备' },
      },
      {
        src: './assets/laundry/graph-editor.webp',
        title: { en: 'Maya Graph Editor Curve Polish', zh: 'Maya Graph Editor 曲线精修' },
        caption: {
          en: 'Animation curve refinement for smooth easing, anticipation, and timing control across Shots 24–27.',
          zh: '通过 Graph Editor 调整关键帧切线，优化第 24–27 镜头的缓动与表演节奏。',
        },
        tag: { en: 'Process', zh: '曲线过程' },
      },
      {
        src: './assets/laundry/poster.webp',
        title: { en: 'Team Short Poster (Credit: Cao Huayuan)', zh: '团队短片海报（署名：Cao Huayuan）' },
        caption: {
          en: 'Official group poster representing the complete animated short (poster artwork credited to teammate Cao Huayuan).',
          zh: '团队动画短片海报，用于交代完整作品语境（海报绘制署名为队友 Cao Huayuan）。',
        },
        tag: { en: 'Team Context', zh: '团队海报' },
      },
    ],
    links: [
      {
        label: { en: 'Watch Final Animated Film', zh: '观看最终动画成片' },
        url: 'https://drive.google.com/file/d/1FETfntsuQiw2HArW2w31bEqjHENiTvJB/view?usp=sharing',
        kind: 'video',
      },
      {
        label: { en: 'Animation Files Folder', zh: '查看动画资料目录' },
        url: 'https://drive.google.com/drive/folders/1Q7o8MneDxRpJIVDeobTa8W1hhpMbyUPO?usp=sharing',
        kind: 'build',
      },
    ],
    teamCredits: {
      en: 'DMT316 Group 4 team production. Qian Jiahao owned character preparation (garment fitting/rigging, shoes & wig) and Shots 24–27 (character acting, expressions, camera, washing machine rotation, cat reaction). Rain, curtain, proposal, and rigid-body ring shots belong to other team members; poster artwork is credited to Cao Huayuan.',
      zh: 'DMT316 Group 4 团队作品。钱佳豪个人负责角色准备（服装适配绑定、鞋子与假发调整）以及第 24–27 镜头（人物动作表情、摄影机、洗衣机转动、猫咪反应）。雨、窗帘、求婚及刚体戒指动画归属其他队友，海报由 Cao Huayuan 绘制。',
    },
    assetsAndTools: {
      en: 'Animated in Autodesk Maya. Base character mesh, hair, and laundromat environment were external base assets adapted for coursework animation—not claimed as scratch-built models.',
      zh: '使用 Autodesk Maya 制作。基础角色模型、头发与洗衣房场景为课程外部素材，仅声明本人负责的适配绑定与镜头动画工作。',
    },
  },
  {
    id: 'chinese-study',
    index: '07',
    title: 'Chinese Style Study',
    category: '3d',
    genre: { en: '3D Prop Modelling (Maya)', zh: 'Maya 中式书房 3D 建模' },
    tagline: {
      en: 'Three traditional Chinese interior hero props crafted with polygon modelling, UV texturing, and MASH procedural tassels.',
      zh: '三件传统中式书房核心陈设建模：扇形纹样装饰、方形壁灯与宫灯，结合 UV 材质与 MASH 流苏工艺。',
    },
    accent: '#e05a47',
    cover: './assets/chinese-study/cover.webp',
    year: '2025',
    duration: { en: 'Coursework Production', zh: '课程团队场景建模' },
    teamSize: { en: 'Group 11 (3 Hero Props Owned)', zh: 'Group 11 团队（个人负责 3 件核心模型）' },
    role: {
      en: '3D Prop Modeller — Fan Ornament, Wall Lantern & Palace Lantern',
      zh: '3D 道具建模师 — 扇形纹样装饰、方形壁灯与宫灯',
    },
    platform: { en: 'Autodesk Maya (3D Environment Props)', zh: 'Autodesk Maya 3D 场景道具' },
    techStack: ['Autodesk Maya', 'Polygon Modelling', 'Duplicate Special', 'UV Mapping', 'MASH Procedural Tassels'],
    cmuHighlight: {
      en: 'Reflects strong cultural aesthetic grounding—aligning with my long-term goal of crafting Chinese-culture-rooted interactive worlds.',
      zh: '体现扎实的传统美学审美与 3D 管线理解，呼应我长期参与中国文化题材精品游戏的职业愿景。',
    },
    ntuHighlight: {
      en: 'Clearly separates personal 3D hero props and modelling steps (Extrude, Bridge, Curve/MASH) from the group’s panoramic room render.',
      zh: '清晰区分个人独立建模的三件道具及布线/MASH 过程与团队全景渲染，展现真实三维造型功底。',
    },
    overview: {
      en: 'Part of a collaborative traditional Chinese study environment in Maya. While the full panoramic room represents the team’s combined scene render, I individually modelled, UV-unwrapped, and textured three ornate architectural props: a carved fan-shaped wall ornament, a framed square wall lantern, and a suspended palace lantern complete with curved brackets and MASH-generated tassels.',
      zh: '团队合作构建的传统中式书房 Maya 场景项目。全景渲染为团队共同场景成果，我个人独立完成了其中三件精致装饰与灯具的建模、UV 展开与材质赋予：扇形纹样装饰、方形壁灯以及带有曲线流苏结构的宫灯。',
    },
    myContribution: [
      {
        en: 'Modelled the Fan-Shaped Decorative Ornament (扇形纹样装饰) using clean radial Extrude, Bridge, and Duplicate Special symmetry workflows.',
        zh: '使用 Extrude、Bridge 与 Duplicate Special 径向对称流程构建扇形纹样装饰。',
      },
      {
        en: 'Modelled the Square Wall Lantern (方形壁灯) with layered lattice framing, UV layout, and warm translucent paper/wood material contrast.',
        zh: '打造方形壁灯木格框架、UV 展开与温润宣纸/木质材质对比。',
      },
      {
        en: 'Modelled the Palace Lantern (宫灯), combining polygonal hexagonal tiers with Maya Curves and MASH procedural instancing for detailed hanging tassels.',
        zh: '构建宫灯主体多层结构，并结合 Maya 曲线与 MASH 程序化实例化技术制作精致垂坠流苏。',
      },
    ],
    engineeringCases: [
      {
        title: {
          en: 'Combining Radial Symmetry & MASH Procedural Tassels in Maya',
          zh: '径向对称复用与 MASH 程序化流苏建模',
        },
        problem: {
          en: 'Traditional Chinese latticework and dense hanging tassels on palace lanterns are repetitive and error-prone to sculpt manually while keeping uniform spacing and clean topology.',
          zh: '中式宫灯与扇形装饰包含大量重复镂空纹样与细密流苏，纯手工逐根摆放不仅低效且难以保持均匀拓扑。',
        },
        solution: {
          en: 'Leveraged Duplicate Special around pivot axes for radial frame accuracy, and paired NURBS curves with Maya MASH networks to distribute tassel strands cleanly with adjustable density.',
          zh: '利用轴心 Duplicate Special 保证径向对称精度，并结合曲线与 Maya MASH 节点程序化分布流苏，实现结构规整且参数可调的细节表现。',
        },
        reflection: {
          en: 'Procedural instancing in Maya mirrors the same modular thinking I use in Unity Editor tools—automating repetitive geometry so more attention goes to silhouette and proportion.',
          zh: 'Maya 中的程序化实例化与我在 Unity 中编写批处理工具的思路一脉相承：用规则解决重复劳动，把精力留给剪影与比例美感。',
        },
      },
    ],
    gallery: [
      {
        src: './assets/chinese-study/cover.webp',
        title: { en: 'Team Study Panoramic Render (Context)', zh: '团队中式书房全景渲染（场景语境）' },
        caption: {
          en: 'Combined Group 11 scene render showing how my three lighting & wall props integrate into the study (credited as team render).',
          zh: 'Group 11 团队全景渲染图，展示我制作的三件道具在整间中式书房中的灯光与空间融入效果（标明为团队渲染）。',
        },
        tag: { en: 'Team Context', zh: '团队全景' },
      },
      {
        src: './assets/chinese-study/fan.webp',
        title: { en: 'Personal Asset 01 — Fan-Shaped Ornament', zh: '个人成品 01 — 扇形纹样装饰' },
        caption: {
          en: 'Individually modelled carved fan ornament built via Extrude, Bridge, and Duplicate Special symmetry.',
          zh: '个人独立建模的扇形纹样装饰，采用 Extrude、Bridge 与对称复用完成。',
        },
        tag: { en: 'My Asset', zh: '个人模型' },
      },
      {
        src: './assets/chinese-study/wall-lamp.webp',
        title: { en: 'Personal Asset 02 — Square Wall Lantern', zh: '个人成品 02 — 方形壁灯' },
        caption: {
          en: 'Individually modelled square wooden wall lantern with lattice detail and warm material setup.',
          zh: '个人独立建模的方形木格壁灯及暖光材质呈现。',
        },
        tag: { en: 'My Asset', zh: '个人模型' },
      },
      {
        src: './assets/chinese-study/palace-lantern.webp',
        title: { en: 'Personal Asset 03 — Palace Lantern', zh: '个人成品 03 — 宫灯' },
        caption: {
          en: 'Individually modelled suspended palace lantern featuring curved profiles and MASH procedural tassels.',
          zh: '个人独立建模的悬挂宫灯，结合曲线造型与 MASH 程序化流苏。',
        },
        tag: { en: 'My Asset', zh: '个人模型' },
      },
      {
        src: './assets/chinese-study/process-1.webp',
        title: { en: 'Modelling Process — Wireframe & Extrusion', zh: '建模过程 — 线框与挤出构造' },
        caption: {
          en: 'Maya viewport process documenting topology construction and symmetrical edge flow.',
          zh: 'Maya 视口中的拓扑布线与对称结构搭建过程。',
        },
        tag: { en: 'Wireframe', zh: '拓扑过程' },
      },
      {
        src: './assets/chinese-study/process-2.webp',
        title: { en: 'Modelling Process — Lantern Assembly', zh: '建模过程 — 灯具结构拼装' },
        caption: {
          en: 'Component blocking and Bridge/Duplicate Special assembly for the wall lantern.',
          zh: '方形壁灯各部件的 Bridge 桥接与阵列拼装步骤。',
        },
        tag: { en: 'Process', zh: '组装过程' },
      },
      {
        src: './assets/chinese-study/process-3.webp',
        title: { en: 'Modelling Process — Curve & MASH Tassels', zh: '建模过程 — 曲线与 MASH 流苏' },
        caption: {
          en: 'Procedural tassel generation and curve detailing for the palace lantern.',
          zh: '宫灯流苏的曲线塑形与 MASH 程序化生成视图。',
        },
        tag: { en: 'MASH', zh: '流苏工艺' },
      },
      {
        src: './assets/chinese-study/process-4.webp',
        title: { en: 'UV & Shading Setup', zh: 'UV 展开与材质着色设置' },
        caption: {
          en: 'UV unwrapping and texture verification prior to integration into the group study scene.',
          zh: '整合入团队书房场景前的 UV 展开与贴图材质核对。',
        },
        tag: { en: 'UV / Lookdev', zh: 'UV 材质' },
      },
    ],
    links: [],
    teamCredits: {
      en: 'Group 11_WorldMaya coursework. Qian Jiahao personally modelled, UV-mapped, and textured the Fan-Shaped Ornament, Square Wall Lantern, and Palace Lantern. The full study interior and other furniture models belong to teammates.',
      zh: 'Group 11_WorldMaya 课程项目。钱佳豪个人独立完成扇形纹样装饰、方形壁灯与宫灯三件模型；整间书房全景渲染及其他家具模型归属团队其他成员。',
    },
    assetsAndTools: {
      en: 'Built in Autodesk Maya using polygon modelling (Extrude, Bridge, Duplicate Special), UV mapping, Curves, and MASH procedural networks.',
      zh: '使用 Autodesk Maya 完成多边形建模（Extrude、Bridge、Duplicate Special）、UV 展开、曲线与 MASH 程序化流苏。',
    },
  },
]

export interface ExperienceItem {
  period: string
  category: 'research' | 'award' | 'industry' | 'education'
  title: BilingualText
  org: BilingualText
  summary: BilingualText
  bullets: BilingualText[]
  tags: string[]
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    period: 'Apr. 2026 – Present',
    category: 'research',
    title: {
      en: 'Research Assistant — AR-Based Gamified Environmental Learning App',
      zh: '研究助理 — 基于 AR 的游戏化环境意识学习应用',
    },
    org: {
      en: 'Supervised by Dr. Zamratul Asyikin Binti Amran · XMUM',
      zh: '导师：Dr. Zamratul Asyikin Binti Amran · 厦门大学马来西亚分校',
    },
    summary: {
      en: 'Designing and prototyping an augmented-reality educational game for children aged 6–10 that pairs environmental storytelling with task-based progression.',
      zh: '面向 6–10 岁儿童研发结合增强现实与游戏化任务机制的环保教育互动应用。',
    },
    bullets: [
      {
        en: 'Designed interactive virtual-environment gameplay concepts integrating environmental scenarios and child-friendly progression.',
        zh: '设计融合环保情境、任务式进阶与互动反馈的虚拟环境玩法概念。',
      },
      {
        en: 'Supported AR prototype development and user-interaction design, connecting information retrieval timing with engaging play.',
        zh: '协助 AR 原型开发与用户交互设计，探索知识呈现时机与游戏化体验的结合。',
      },
    ],
    tags: ['AR / XR', 'Gamified Learning', 'Child HCI (6–10)', 'Prototyping'],
  },
  {
    period: 'Apr. 2026 – May 2026',
    category: 'industry',
    title: {
      en: 'Project Intern — Technology & Transformation (T&T) SAP ETP',
      zh: '项目实习生 — 技术与转型（T&T）SAP ETP',
    },
    org: { en: 'Deloitte China (Halma Group Project)', zh: '德勤中国（Halma 集团数字化转型项目）' },
    summary: {
      en: 'Supported enterprise-scale ERP digital transformation connecting sales, procurement, production, quality, and finance workflows.',
      zh: '参与 Halma 集团 SAP ERP 数字化转型实施，打通销售、采购、生产、质量与财务业务流。',
    },
    bullets: [
      {
        en: 'Collaborated with business consultants to develop ABAP sales-management reports and operational forms inside SAP ERP.',
        zh: '与业务顾问协作，在 SAP ERP 中使用 ABAP 开发销售库存查询报表、出库交付单与销售订单执行报表。',
      },
    ],
    tags: ['SAP ERP', 'ABAP', 'Enterprise Workflows', 'Cross-Functional'],
  },
  {
    period: 'Jan. 2025',
    category: 'award',
    title: {
      en: 'Meritorious Winner — Mathematical Contest in Modeling (MCM)',
      zh: 'Meritorious Winner（一等奖）— 美国大学生数学建模竞赛（MCM）',
    },
    org: { en: 'Problem C: Olympic Medal Prediction · Team Lead (3 Members)', zh: 'C 题：奥运奖牌预测 · 3 人团队队长' },
    summary: {
      en: 'Led a 3-person research team building hybrid sequence and tree-based machine learning models over historical and economic datasets.',
      zh: '带领 3 人小组融合历史与经济指标构建奥运奖牌机器学习预测模型，开展定量特征影响分析。',
    },
    bullets: [
      {
        en: 'Combined LSTM neural networks and XGBoost gradient boosting with quantitative model performance & feature-importance analysis.',
        zh: '结合 LSTM 神经网络与 XGBoost 模型完成预测与定量性能评估及特征重要性拆解。',
      },
    ],
    tags: ['Python', 'LSTM', 'XGBoost', 'Data Modeling', 'Team Lead'],
  },
  {
    period: 'Sept. 2023 – Aug. 2027',
    category: 'education',
    title: {
      en: 'B.Eng. in Digital Media Technology (Honours) · GPA 3.43 / 4.0',
      zh: '数字媒体技术（荣誉）工学学士 · GPA 3.43 / 4.0',
    },
    org: {
      en: 'Xiamen University Malaysia (XMUM), School of Computing and Data Science',
      zh: '厦门大学马来西亚分校（XMUM）计算机与数据科学学院',
    },
    summary: {
      en: 'Selected Participant, RenDify: DMT Student Showcase 2025. Interdisciplinary foundation across computing, real-time graphics, VR, and 3D media.',
      zh: '入选 RenDify: DMT Student Showcase 2025 优秀学生展。系统修读计算图形学、人机交互、游戏开发与虚拟现实课程。',
    },
    bullets: [
      {
        en: 'Core Coursework: Computer Graphics, Game Development, Human-Computer Interaction, Virtual Reality, 3D Modeling, Computer Animation, Data Structures, Database.',
        zh: '核心课程：计算机图形学、游戏开发、人机交互、虚拟现实、3D 建模、计算机动画、数据结构、数据库。',
      },
    ],
    tags: ['RenDify Showcase 2025', 'Computer Graphics', 'HCI', 'VR & Games'],
  },
]

export const SKILL_GROUPS = [
  {
    title: { en: 'Game Engines & XR Systems', zh: '游戏引擎与 XR 交互系统' },
    accent: '#f5a623',
    items: [
      { name: 'Unity (C# / Editor Tools)', level: 92 },
      { name: 'VR / XR (Auto Hand, XR Toolkit, Quest 3S)', level: 88 },
      { name: 'Gameplay Systems & State Machines', level: 90 },
      { name: 'Multiplayer Networking (Photon PUN 2)', level: 80 },
    ],
  },
  {
    title: { en: 'Programming & Modeling', zh: '编程语言与建模分析' },
    accent: '#00e5ff',
    items: [
      { name: 'C# / C++', level: 86 },
      { name: 'Python (LSTM / XGBoost / Scripting)', level: 84 },
      { name: 'MATLAB / MySQL / ABAP', level: 76 },
      { name: 'AI-Assisted Dev Loops (Codex / Claude)', level: 90 },
    ],
  },
  {
    title: { en: '3D, Animation & Production', zh: '3D 管线、动画与团队制作' },
    accent: '#a78bfa',
    items: [
      { name: 'Autodesk Maya (Modelling, Graph Editor, MASH)', level: 82 },
      { name: 'ProBuilder / Level Flow & Quest Design', level: 85 },
      { name: 'Adobe Animate / Visual Storytelling', level: 75 },
      { name: 'Cross-Disciplinary Team Leadership (4× Lead)', level: 92 },
    ],
  },
]
