// All site content lives here, separated from presentation components.
// Edit this file to update names, interests, topics and projects.

export const profile = {
  chineseName: '陳亦謙',
  englishName: 'Kris Chen',
  identifier: 'Chen1000',
  discord: 'Shanya_7z',
  discordProfileUrl: 'https://discord.com/users/1104030386335531058',
  threadsUrl: 'https://www.threads.com/@shanya_7z',
  threadsHandle: '@shanya_7z',
  discordServerUrl: 'https://discord.gg/XrAFW4d4sa',
  steamUrl: 'https://steamcommunity.com/profiles/76561199862309618/',
  steamHandle: 'Chen1000',
  headline: "I'm Kris.",
  subtitle: 'Exploring technology, systems and ideas.',
  krisLines: [
    ['Keep', 'Replaying', 'Infinite', 'Songs'],
    ['Kernel', 'Root', 'In', 'System'],
  ],
  introZh: '一個持續探索科技、資訊技術與數位世界的人。',
};

export const about = {
  title: 'About Me',
  kicker: '關於我',
  // Segments marked highlight:true get expressive emphasis in the layout.
  segments: [
    { text: '我是一個對' },
    { text: '科技、資訊技術及數位世界', highlight: true },
    { text: '充滿好奇的人。我喜歡研究' },
    { text: '智慧型手機、Android 系統、手機刷機、系統客製化及硬體規格', highlight: true },
    { text: '。除了手機之外，我也對' },
    { text: 'AI 工具、網站開發、自動化流程', highlight: true },
    { text: '及資訊技術有興趣。我習慣' },
    { text: '透過實際操作理解事物', highlight: true },
    { text: '，而不只是停留在理論層面。對我而言，科技不只是日常使用的工具，更是一個' },
    { text: '值得持續探索的領域', highlight: true },
    { text: '。' },
  ],
};

export const names = [
  '林亦霖',
  '陳亦謙',
  '林禹哲',
  '鐘碩安',
  '蘇苡安',
  '林永樂',
  '鎮桓宇',
  '鎮碩安',
  '周溫宇',
];

export const interests = [
  {
    icon: 'Smartphone',
    title: 'Mobile Technology',
    zh: '行動科技',
    description: '智慧型手機的硬體規格、設計取捨與使用體驗，是我最常研究的起點。',
  },
  {
    icon: 'Cpu',
    title: 'Software & Systems',
    zh: '軟體與系統',
    description: '理解作業系統與軟體如何運作，從底層邏輯一路看到使用者介面。',
  },
  {
    icon: 'Wrench',
    title: 'Android Customization',
    zh: 'Android 客製化',
    description: '刷機、ROM 與系統客製化，把手機調整成真正適合自己的樣子。',
  },
  {
    icon: 'Sparkles',
    title: 'Artificial Intelligence',
    zh: '人工智慧',
    description: '探索 AI 工具的實際應用，以及它們如何改變日常的工作方式。',
  },
  {
    icon: 'Code2',
    title: 'Digital Development',
    zh: '數位開發',
    description: '網站與數位產品的開發，從想法、介面到真正能用的成品。',
  },
  {
    icon: 'Search',
    title: 'Technology Research',
    zh: '科技研究',
    description: '追蹤新技術與新產品，把資訊整理成自己的理解，而不是只看標題。',
  },
  {
    icon: 'Workflow',
    title: 'Automation',
    zh: '自動化',
    description: '用自動化流程處理重複的事情，讓工具之間自己互相配合。',
  },
  {
    icon: 'Globe2',
    title: 'Global Affairs',
    zh: '國際事務',
    description: '關注世界正在發生的事，理解科技之外的脈絡與變化。',
  },
];

export const exploring = [
  { title: 'Android system modification', zh: 'Android 系統修改', tag: 'Android' },
  { title: 'HyperOS and system customization', zh: 'HyperOS 與系統客製化', tag: 'HyperOS' },
  { title: 'Android device research', zh: 'Android 裝置研究', tag: 'Devices' },
  { title: 'AI tools and API integration', zh: 'AI 工具與 API 整合', tag: 'AI' },
  { title: 'Discord bot development', zh: 'Discord 機器人開發', tag: 'Bots' },
  { title: 'Website development', zh: '網站開發', tag: 'Web' },
  { title: 'Make.com automation workflows', zh: 'Make.com 自動化流程', tag: 'Automation' },
  { title: 'Mobile hardware and technology research', zh: '行動硬體與科技研究', tag: 'Hardware' },
];

export const projects = [
  {
    icon: 'Smartphone',
    title: 'Android Device Research',
    zh: 'Android 裝置研究',
    summary: '研究不同 Android 裝置的硬體規格、系統版本與實際使用體驗。',
    detail:
      '從處理器、螢幕到系統更新政策，逐項比較裝置之間的差異，並透過實際操作驗證規格表之外的體驗。重點不是跑分數字，而是理解每一項取捨背後的原因。',
    points: ['硬體規格比較', '系統版本與更新', '實際操作驗證'],
  },
  {
    icon: 'Layers',
    title: 'HyperOS Exploration',
    zh: 'HyperOS 探索',
    summary: '探索 HyperOS 的功能、限制與客製化空間，包括刷機與地區版本差異。',
    detail:
      '實際刷入不同地區版本的 ROM，觀察功能、預載應用與系統行為的差異，並研究在不破壞穩定性的前提下，能把系統調整到什麼程度。',
    points: ['ROM 版本差異', '系統客製化', '刷機實作'],
  },
  {
    icon: 'Bot',
    title: 'Discord Automation',
    zh: 'Discord 自動化',
    summary: '開發 Discord 機器人，讓社群的日常事務能自動運作。',
    detail:
      '從指令設計、資料儲存到部署上線，完整走過一個機器人從本機到雲端的流程，並在實際運行中處理權限、穩定性與資料同步的問題。',
    points: ['機器人指令設計', '雲端部署', '資料同步'],
  },
  {
    icon: 'MonitorSmartphone',
    title: 'Website Development',
    zh: '網站開發',
    summary: '設計與開發個人網站，練習把想法做成真正能用的介面。',
    detail:
      '這個網站本身就是其中一個成果：從設計系統、動態效果到響應式版面，全部親手實作，並部署到 GitHub Pages。',
    points: ['介面設計', '響應式版面', 'GitHub Pages 部署'],
  },
  {
    icon: 'Workflow',
    title: 'Workflow Automation',
    zh: '流程自動化',
    summary: '用 Make.com 等工具串接服務，讓重複流程自動完成。',
    detail:
      '把不同服務之間的資料傳遞與通知做成自動化流程，減少手動操作，也練習思考流程在出錯時該如何被發現與修復。',
    points: ['服務串接', '自動通知', '錯誤處理'],
  },
];

export const works = [
  {
    title: '《夜歸》',
    zh: '手機介面恐怖遊戲',
    summary: '深夜下樓買宵夜，聊天、電話與 GPS 地圖都藏著線索——躲開連環殺人犯，或把他送進警局。',
    url: 'https://zhangiskris.github.io/Night-come/',
    tags: ['恐怖遊戲', '互動劇情', '六種結局'],
  },
  {
    title: 'AVIATION EMPIRE v1',
    zh: '航空公司經營模擬',
    summary: '創立航空公司、購買飛機、建立航線與排程航班，在世界地圖上經營自己的航空帝國。',
    url: 'https://zhangiskris.github.io/Aviation-Empire/',
    tags: ['經營模擬', '沙盒', 'v1'],
  },
  {
    title: 'Old Chrome',
    zh: '2012 Chrome Beta 懷舊頁',
    summary: '回到第一版 Chrome for Android：舊 Google logo、Most visited、HTC 四大天王鍵，連 Back 都能退回首頁。',
    url: 'https://zhangiskris.github.io/Old-chrome/',
    tags: ['懷舊', '介面模擬', '2012'],
  },
  {
    title: '電信帝國',
    zh: '電信商經營模擬',
    summary: '蓋基地台、升級 5G、訂方案搶用戶，在真實台灣地圖上跟三大電信廝殺，成為市占第一。',
    url: 'https://zhangiskris.github.io/Telecom-Empire/',
    tags: ['經營模擬', '真實地圖', '沙盒'],
  },
];

export const philosophy = {
  headline: 'Curiosity drives everything.',
  text: '我喜歡理解事物如何運作，也喜歡親自嘗試那些原本不熟悉的技術。對我而言，學習不應該只停留在理論，而是透過探索、實作與不斷嘗試，逐漸建立自己的理解。',
};

export const navItems = [
  { id: 'about', label: 'About' },
  { id: 'names', label: 'Names' },
  { id: 'interests', label: 'Interests' },
  { id: 'music', label: 'Music' },
  { id: 'discord', label: 'Discord' },
  { id: 'phones', label: 'Phones' },
  { id: 'exploring', label: 'Exploring' },
  { id: 'projects', label: 'Projects' },
  { id: 'works', label: 'Works' },
  { id: 'contact', label: 'Contact' },
];

export const accents = [
  { id: 'iris', label: 'Iris 紫', swatch: '#a78bfa' },
  { id: 'teal', label: 'Teal 青', swatch: '#2dd4bf' },
  { id: 'coral', label: 'Coral 珊瑚', swatch: '#fb923c' },
  { id: 'lime', label: 'Lime 萊姆', swatch: '#a3e635' },
];
