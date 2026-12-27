// Data for 《隨心所欲的教師》
// - Explicit gender ('male' | 'female') for accurate 3D modeling & gendered speech patterns
// - All refuseReply lines build Campus Anger without spoiling combat
// - No outer 「」 speaking quotes on dialogues
// - Natural 5-stage campus mood labels paired cleanly with 教師血壓

// 6 Distinct Weapons: Starter + 5 Hidden Scene Pickups (strictly stronger each tier!)
export const WEAPONS = {
  pointer: {
    id: 'pointer',
    tier: 0,
    name: '木頭教鞭',
    damage: 18,
    range: 2.35,
    arc: 1.65,
    knockback: 7.0,
    speedMul: 1.0,
    throwKind: 'chalk',
    throwName: '粉筆頭',
    throwDamage: 15,
    throwBounces: 0,
    dualWield: false
  },
  slapHand: {
    id: 'slapHand',
    tier: 1,
    name: '巨型愛的小手',
    arena: 'classroom',
    damage: 28,
    range: 2.85,
    arc: 2.1,
    knockback: 11.2,
    speedMul: 1.0,
    throwKind: 'eraser',
    throwName: '爆灰黑板擦',
    throwDamage: 24,
    throwBounces: 0,
    dualWield: false
  },
  triangle: {
    id: 'triangle',
    tier: 2,
    name: '巨型三角板',
    arena: 'teachersOffice',
    damage: 38,
    range: 3.15,
    arc: 2.25,
    knockback: 12.2,
    speedMul: 0.98,
    throwKind: 'triangle',
    throwName: '迴旋大三角板',
    throwDamage: 32,
    throwBounces: 2,
    dualWield: false
  },
  trafficBatons: {
    id: 'trafficBatons',
    tier: 3,
    name: '雙持發光交通指揮棒',
    arena: 'schoolGate',
    damage: 48,
    range: 2.95,
    arc: 2.45,
    knockback: 10.5,
    speedMul: 1.24, // Fast dual-wield attack rhythm + strictly stronger damage!
    throwKind: 'baton',
    throwName: '飛旋指揮棒',
    throwDamage: 40,
    throwBounces: 2,
    dualWield: true
  },
  crystalAward: {
    id: 'crystalAward',
    tier: 4,
    name: '「十年奉獻」超重水晶獎座',
    arena: 'principalOffice',
    damage: 62,
    range: 3.35,
    arc: 2.25,
    knockback: 15.8,
    speedMul: 0.94,
    throwKind: 'crystal',
    throwName: '飛炫水晶磚',
    throwDamage: 50,
    throwBounces: 1,
    dualWield: false
  },
  stampFolio: {
    id: 'stampFolio',
    tier: 5,
    name: '教師節紀念郵品冊',
    arena: 'bureauOffice',
    damage: 78,
    range: 3.65,
    arc: 2.7,
    knockback: 17.0,
    speedMul: 1.08,
    throwKind: 'stampPack',
    throwName: '紀念首日封',
    throwDamage: 64,
    throwBounces: 3,
    dualWield: false
  }
};

export const ARENA_HIDDEN_WEAPONS = {
  classroom: { weaponId: 'slapHand', pos: [-14.2, 0, 11.6] },
  teachersOffice: { weaponId: 'triangle', pos: [-14.2, 0, -10.8] },
  schoolGate: { weaponId: 'trafficBatons', pos: [0, 0, 11.8] },
  principalOffice: { weaponId: 'crystalAward', pos: [-11.2, 0, -1.6] },
  bureauOffice: { weaponId: 'stampFolio', pos: [13.2, 0, -11.4] }
};

// Gender-aware dynamic random postscripts & extra dossier details
export const RANDOM_TWISTS = {
  student: {
    male: {
      postscripts: [
        '對了，我順便幫全班兄弟點了雞排外送，等等麻煩老師幫忙墊一下錢喔！',
        '拜託啦哥，不然我就跟隔壁班爆料老師會偷吃營養午餐的布丁！',
        '我剛剛已經在班群宣布老師答應了，兄弟們都在刷讚了欸！',
        '老師你這麼爽快，一定不會掃大家興的對吧？'
      ],
      extraNotes: [
        '補充情報：他的書包裡完全沒有課本，只裝了一把鍵盤和三包洋芋片。',
        '補充情報：剛才在走廊還跟死黨打賭「老師絕對拿我沒轍」。',
        '補充情報：上週的學生手冊家長簽名明顯是他用左手模仿的。'
      ]
    },
    female: {
      postscripts: [
        '拜託嘛老師～人家剛剛已經在朋友圈發預告說你超好說話的耶！',
        '對了，等等順便幫我們這排開最冷的冷氣好不好，人家怕妝花掉啦！',
        '老師最好了對不對？如果你答應，我下次手搖飲借你拍照打卡喔～',
        '人家真的超需要老師幫忙的啦，不要那麼嚴肅嘛！'
      ],
      extraNotes: [
        '補充情報：她的鉛筆盒裡沒有原子筆，全都是唇膏跟折疊小鏡子。',
        '補充情報：剛才還在跟閨蜜討論如果被拒絕要怎麼在朋友圈發長文吐槽。',
        '補充情報：抽屜裡貼滿了偶像小卡，課本從開學到現在還是全新未拆膜。'
      ]
    }
  },
  colleague: {
    male: {
      postscripts: [
        '老兄，反正你這週課也沒滿，多累積點實戰經驗對你履歷很有幫助啦！',
        '對了，這件事先別讓主任知道，咱們兄弟之間互相照應嘛！',
        '我已經先跟班長說下節課換你進去上了，謝啦好同事！',
        '下次去茶水間我請你喝免費的濾掛咖啡，夠意思吧？'
      ],
      extraNotes: [
        '補充情報：他手機正開著日本機票比價網跟溫泉飯店預訂頁。',
        '補充情報：這個月已經用類似理由請不同同事代班第四次了。',
        '補充情報：剛才在茶水間還跟別人吹噓「只要裝忙就不會被派工作」。'
      ]
    },
    female: {
      postscripts: [
        '哎呀大家同事一場嘛，你人這麼貼心一定願意幫忙的對不對～',
        '對了，這件事先保密喔，下次團購甜點我優先幫你留一個名額！',
        '我都幫你把名單填好了，只要點個頭就搞定囉，謝謝親愛的同事～',
        '人家真的忙不過來嘛，你年輕體力最好，幫姐姐分擔一下啦！'
      ],
      extraNotes: [
        '補充情報：她剛剛其實在座位上逛了兩小時網拍，購物車已經滿到 99 件。',
        '補充情報：她的辦公桌永遠一塵不染，因為雜務全被溫柔地轉嫁給別人了。',
        '補充情報：她已經在姊妹群組炫耀自己這學期完全沒加班過。'
      ]
    }
  },
  parent: {
    male: {
      postscripts: [
        '我話先說在前頭，我們家可不是好惹的，老師你自己衡量一下！',
        '我認識不少社會人士跟議員辦事處主任，這種小事應該不用我打電話吧？',
        '身為一家之主我工作很忙，沒空陪學校耗，請你現在就給我一個滿意的答覆！',
        '繳了這麼多學費跟家長會費，這點基本服務都做不到像話嗎？'
      ],
      extraNotes: [
        '補充情報：他手機快速撥號第一名是「某議員辦事處」。',
        '補充情報：剛才在校門口為了停車位跟警衛伯伯大聲理論了十分鐘。',
        '補充情報：他其實已經連續三年沒參加過班親會，今天第一次走進這間教室。'
      ]
    },
    female: {
      postscripts: [
        '哎呀老師，我已經把剛剛的對話都截圖錄音了，請你慎重考慮一下喔！',
        '我等等還要跟家長會的姐妹們喝下午茶，希望我可以誇獎老師很配合呢～',
        '人家也是為了小孩好嘛，如果老師不配合，三個 WeChat 家長群可是會炸鍋的喔！',
        '我們家寶貝可是很敏感的，老師你不會忍心讓我失望吧？'
      ],
      extraNotes: [
        '補充情報：她的手機桌布寫著「客訴就是力量」。',
        '補充情報：她包包裡備有三支滿電行動電源，隨時準備在群組發三千字長文。',
        '補充情報：她其實剛才走錯教室，對著掃地機器人抱怨了兩分鐘。'
      ]
    }
  },
  director: {
    male: {
      postscripts: [
        '這件事校長非常重視，做得好年底給你記一支口頭嘉獎！',
        '記得下班前先回報進度，晚上九點我會在群組再點名追蹤一次！',
        '年輕老師不要怕操，這些全部都是你未來升遷的珍貴資歷！',
        '格式要是跑掉半公分，明天早上七點重印五十份放我桌上！'
      ],
      extraNotes: [
        '補充情報：主任自己的行事曆上今天下午寫著「高爾夫球聯誼」。',
        '補充情報：這份表格去年其實已經被宣告廢止，但主任忘記看公文。',
        '補充情報：他桌上已經寫好「特優心得報告」，但作者欄只填了他自己。'
      ]
    },
    female: {
      postscripts: [
        '老師啊，行政跟教學是一體的，你就幫主任這個忙好不好？',
        '記得排版要精緻一點喔，明天早上八點前我一定要在桌上看到！'
      ],
      extraNotes: [
        '補充情報：這份資料其實下個月才需要交，但主任想提早拿去炫耀進度。'
      ]
    }
  }
};

// Hidden absurdity (1..5) -> Dual-gauge buildup tuned so players reliably meet Directors & Principal in Phase 1!
export function calcAcceptBP(absurdity) {
  const base = [0, 8, 10, 12, 14, 16][absurdity] ?? 13;
  return base + Math.floor(Math.random() * 3) - 1;
}

export function calcRefuseBP(absurdity) {
  const base = [0, 2, 3, 4, 4, 5][absurdity] ?? 4;
  return base + Math.floor(Math.random() * 2);
}

export function calcRefuseAnger(absurdity) {
  const base = [0, 8, 10, 12, 14, 16][absurdity] ?? 13;
  return base + Math.floor(Math.random() * 3) - 1;
}

// Map each visitor category to its matching 3D arena during Phase 1!
export const CATEGORY_ARENA = {
  student: 'classroom',
  colleague: 'teachersOffice',
  parent: 'schoolGate',
  director: 'teachersOffice',
  principal: 'principalOffice',
  bureauChief: 'bureauOffice'
};

// Natural 5-stage campus mood labels paired cleanly beside 🔥 教師血壓
export const ANGER_STAGES = [
  { min: 0, label: '💢 平靜校園', level: 0 },
  { min: 20, label: '💢 議論紛紛', level: 1 },
  { min: 45, label: '💢 民怨四起', level: 2 },
  { min: 70, label: '💢 連署抗議', level: 3 },
  { min: 100, label: '💢 全校暴動', level: 4 }
];

export function getAngerStage(anger) {
  let cur = ANGER_STAGES[0];
  for (const s of ANGER_STAGES) {
    if (anger >= s.min) cur = s;
  }
  return cur;
}

export const DESK_WHISPERS = {
  2: [
    '欸，班群已經吵翻天了…',
    '聽說剛才有人被氣到摔門！',
    '茶水間大家都在討論老師欸',
    '辦公室氣氛好像越來越僵了…'
  ],
  3: [
    '大家已經在群組號召連署了！',
    '走廊外面好像聚了很多人…',
    '完蛋，全校都在抱怨老師了！',
    '等一下會不會出大事啊？！'
  ]
};

// Principal's desk visit (end of desk sequence)
export const PRINCIPAL_DESK_EVENT = {
  id: 'prin_metaverse',
  category: 'principal',
  gender: 'male',
  role: '校長',
  roleColor: '#d97706',
  name: '王校長（畫大餅宗師）',
  modelType: 'principal',
  voicePitch: 200,
  absurdity: 5,
  dialogue:
    '老師，我們要打造全城第一的 AI 雙語元宇宙特色名校！請你這學期無償開設夜間程式營、拍 10 支招生短片，還要在朝會領跳熱舞，這對你的履歷很有幫助喔！',
  dossier:
    '【機密調查】今年度教學設備預算已全數用於整修校長室的紅木泡茶桌與錦鯉生態池。口頭禪是「共體時艱」與「用愛發電」。',
  acceptReply: '太有格局了！等一下順便幫我剪一支招生短片，明天朝會首播喔！',
  refuseReply: '荒唐！你一路拒絕學生、同事、家長跟主任，現在連校長都敢回絕？全校上下都對你意見很大了！',
  news: {
    accept: {
      stamp: '元宇宙特聘',
      headline: '【校訊】熱血師接下 AI 雙語營兼熱舞領隊 校長盛讚共體時艱',
      body: '校長宣布本校正式邁向元宇宙元年，全校業務正式壓垮當事教師最後一根稻草。'
    },
    refuse: {
      stamp: '全校震怒',
      headline: '【大事】教師連校長都敢當場拒絕！累積多時的怨氣全面引爆',
      body: '校內各處室與家長群組瞬間炸鍋，走廊傳來陣陣腳步聲——一場史無前例的校園風暴即將展開！'
    }
  }
};

// Desk progression: Students -> Parents -> Directors -> Principal, with Teachers interspersed
// Tuned to 8 visits so Directors & Principal reliably appear in Phase 1 before 100% triggers!
export const DESK_CATEGORY_ORDER = [
  'student',
  'colleague',
  'parent',
  'director',
  'colleague',
  'parent',
  'director',
  'principal'
];

// =========================================================================
// RANDOM DAILY VISITORS POOL (24 absurd cases with accurate gender & non-combat refusals!)
// =========================================================================
export const RANDOM_EVENTS = [
  // ---------- 學生 (5 男 + 2 女) ----------
  {
    id: 'stu_dog',
    category: 'student',
    gender: 'male',
    role: '學生',
    roleColor: '#2563eb',
    name: '阿豪（3年2班 睡神）',
    modelType: 'student',
    voicePitch: 395,
    absurdity: 2,
    dialogue:
      '老師～我學生手冊被家裡的狗吃掉了，而且今天陽光這麼好，乾脆提早三節課放學，順便幫我把整本都蓋滿好棒棒滿分章吧！',
    dossier:
      '【機密調查】阿豪家裡根本沒養狗，只有一隻八年前沒電的電子雞。昨天凌晨 2:40 還在朋友圈發文「通宵衝排位，明天早堂直接睡爆」。',
    acceptReply: '耶～老師超夠意思！那我先帶兄弟們去小賣部買飲品囉！',
    refuseReply: '蛤？這麼小氣喔！氣死了，我回班上叫全班明天都不要交手冊，哼！',
    enemy: { hp: 170, speed: 4.7, damage: 12, scale: 0.72, ai: 'student', backup: { count: 2, type: 'studentMinion', gender: 'male', name: '起鬨死黨', hp: 105 } },
    news: {
      accept: {
        stamp: '放水簽核',
        headline: '【速報】睡神學生手冊「被狗吃」獲准免寫 全班歡呼提早放學',
        body: '三年二班竟提前三節下課，阿豪更炫耀整本手冊都是滿分章。當事教師默默多喝了一罐黑咖啡。'
      },
      refuse: {
        stamp: '物理輔導',
        headline: '【震撼】睡神裝病逃功課慘遭當場輔導 現場補寫三週手冊',
        body: '面對荒謬請假要求，教師果斷進行近距離機會教育，阿豪表示「突然手也不酸了」。'
      }
    }
  },
  {
    id: 'stu_hotpot',
    category: 'student',
    gender: 'male',
    role: '學生',
    roleColor: '#2563eb',
    name: '小胖（教室美食家）',
    modelType: 'student',
    voicePitch: 365,
    absurdity: 3,
    dialogue:
      '老師！數學課冷死了，我們幾個哥們在最後一排用延長線插了兩台電磁爐煮麻辣鍋，可以借一下你桌上的延長線跟保溫杯裝高湯嗎？',
    dossier:
      '【機密調查】教室已經跳電三次，總務處正在查是誰害整棟教學大樓投影機燒毀。湯底已經加了半瓶辣椒油，香味飄到校長室了。',
    acceptReply: '太讚啦！老師等等記得來夾一塊鴨血喔！對了順便借我五百塊買肉片～',
    refuseReply: '連延長線都不借？！太不近人情了吧，我回去把你的名字寫在黑板角落畫圈圈！',
    enemy: { hp: 195, speed: 4.3, damage: 13, scale: 0.78, ai: 'student', backup: { count: 2, type: 'studentMinion', gender: 'male', name: '麻辣鍋社社員', hp: 110 } },
    news: {
      accept: {
        stamp: '全棟跳電',
        headline: '【奇聞】教室最後一排飄出麻辣香 整棟教學樓因火鍋集體跳電',
        body: '教師含淚借出延長線後不到五分鐘，全校消防警鈴大響，總務處正全力追查湯底來源。'
      },
      refuse: {
        stamp: '沒收湯底',
        headline: '【快訊】教室非法麻辣鍋慘遭抄家 學生痛哭流涕收電磁爐',
        body: '教師果斷終止非法供電計畫並順手沒收兩盒雪花牛，成功保住教學大樓配電箱。'
      }
    }
  },
  {
    id: 'stu_chatgpt',
    category: 'student',
    gender: 'male',
    role: '學生',
    roleColor: '#2563eb',
    name: '凱文（科技先驅）',
    modelType: 'student',
    voicePitch: 410,
    absurdity: 3,
    dialogue:
      '老師，我的作文開頭寫著「好的，以下是一篇關於我的暑假的 500 字範文」——那是我故意致敬 AI 的後現代寫作手法！請給我 100 分加免寫週記！',
    dossier:
      '【機密調查】作文最後一行甚至還留著「如果您需要調整語氣或字數，請隨時告訴我！」。連名字欄位都填成「[在此輸入學生姓名]」。',
    acceptReply: '老師果然懂藝術！下週的讀書心得我也會請模型幫您生成更感動的版本！',
    refuseReply: '切，根本不懂後現代主義！落伍死了，我要回班群發長文吐槽你！',
    enemy: { hp: 175, speed: 4.9, damage: 12, scale: 0.72, ai: 'student', backup: { count: 1, type: 'studentMinion', gender: 'male', name: '複製貼上共犯', hp: 115 } },
    news: {
      accept: {
        stamp: '後現代滿分',
        headline: '【文壇奇蹟】「好的，以下為您生成」奪作文滿分 教師眼神已死',
        body: '該篇保留完整提示詞的奇文竟獲得滿分肯定，全班同學隨即集體購入進階訂閱方案。'
      },
      refuse: {
        stamp: '現場重寫',
        headline: '【教育現場】AI 作文遭老師除錯 學生含淚手寫兩千字檢討',
        body: '教師當場拆穿後現代藉口，凱文表示下次一定記得刪掉第一行。'
      }
    }
  },
  {
    id: 'stu_tiktok',
    category: 'student',
    gender: 'female',
    role: '學生',
    roleColor: '#2563eb',
    name: '妮妮（流量小網紅）',
    modelType: 'student',
    voicePitch: 515,
    absurdity: 3,
    dialogue:
      '老師～人家剛把你的黑板擦掉畫成直播背景了！等一下期中考請你假裝生氣拍桌大罵，幫人家衝十萬瀏覽量，順便把測驗延期到我剪完片好不好嘛？',
    dossier:
      '【機密調查】講台前已經偷偷架了三支補光燈，標題甚至先打好了：「震驚！老師在教室情緒失控全紀錄（最後有反轉）」。',
    acceptReply: '耶～老師最棒了！記得鏡頭在左邊，等一下表情再浮誇一點喔啾咪！',
    refuseReply: '蛤～好無聊喔！人家跟閨蜜準備好久欸，我要發限動跟粉絲說老師超難搞，氣死我了！',
    enemy: { hp: 172, speed: 4.8, damage: 12, scale: 0.7, ai: 'student', backup: { count: 2, type: 'studentMinion', gender: 'female', name: '燈光攝影閨蜜', hp: 100 } },
    news: {
      accept: {
        stamp: '被迫出道',
        headline: '【爆紅】教師無奈配合演戲拍短片 意外成為校園迷因素材',
        body: '影片上線三小時突破百萬觀看，留言區全在問老師為什麼黑眼圈那麼重。'
      },
      refuse: {
        stamp: '直播中斷',
        headline: '【熱搜】教室直播衝點閱踢鐵板！網紅學生緊急下播',
        body: '本想拍假生氣片段的網紅學生遭教師果斷制止，直播間瞬間關閉。'
      }
    }
  },
  {
    id: 'stu_pet',
    category: 'student',
    gender: 'male',
    role: '學生',
    roleColor: '#2563eb',
    name: '阿哲（生物課狂熱者）',
    modelType: 'student',
    voicePitch: 390,
    absurdity: 3,
    dialogue:
      '老師！我抽屜裡養的三隻大閘蟹跟一隻變色龍跑出來了，現在好像爬進你的公事包裡面，你可以不要生氣順便幫牠們出個飼料費嗎？',
    dossier:
      '【機密調查】你的保溫杯旁剛才確實有一隻螃蟹橫著走過去。阿哲還打算下週把家裡的鴨子也帶來上音樂課。',
    acceptReply: '謝啦老師！牠們叫大寶二寶三寶，記得下午要幫牠們換水喔！',
    refuseReply: '你居然嫌棄我的寶貝寵物？！太沒愛心了，我要去動物保護社告狀！',
    enemy: { hp: 185, speed: 4.6, damage: 13, scale: 0.73, ai: 'student', backup: { count: 2, type: 'studentMinion', gender: 'male', name: '生物研究同夥', hp: 105 } },
    news: {
      accept: {
        stamp: '公事包水族箱',
        headline: '【生態奇觀】教師公事包驚見大閘蟹橫行 竟還自掏腰包買飼料',
        body: '教室正式升格為野生動物園，自然科老師表示高度讚賞但拒絕接班。'
      },
      refuse: {
        stamp: '全員遣返',
        headline: '【快訊】非法校園水族箱遭抄除 學生抱著螃蟹狂奔回家',
        body: '三隻大閘蟹與一隻變色龍皆已安全裝箱帶離校園。'
      }
    }
  },
  {
    id: 'stu_gacha',
    category: 'student',
    gender: 'male',
    role: '學生',
    roleColor: '#2563eb',
    name: '小翔（課金抽卡少年）',
    modelType: 'student',
    voicePitch: 420,
    absurdity: 2,
    dialogue:
      '老師！我剛偷用教室投影機抽十連抽全保底，心態大崩，可以借你的信用卡幫我補抽到 SSR，再順便給我請三天心靈療傷假嗎？',
    dossier:
      '【機密調查】他剛才為了祈福，已經把全班的板擦擺成召喚陣，還拿你的紅筆在黑板畫了三顆五星。',
    acceptReply: '哇靠！老師的卡果然歐氣滿滿！我先去走廊刷下一池喔！',
    refuseReply: '不借卡也不給放假？！你這個非酋老師太冷血了，我這禮拜上課都要趴著抗議！',
    enemy: { hp: 168, speed: 4.8, damage: 12, scale: 0.71, ai: 'student', backup: { count: 2, type: 'studentMinion', gender: 'male', name: '抽卡見證團', hp: 100 } },
    news: {
      accept: {
        stamp: '刷卡療傷',
        headline: '【震驚】教師含淚借卡助學生抽卡 隔日帳單驚現六單紀錄',
        body: '學生開心抽到限定角色並順利休假三天，當事教師則開始研究泡麵的十種吃法。'
      },
      refuse: {
        stamp: '戒斷成功',
        headline: '【快訊】教室抽卡召喚陣慘遭粉碎 學生當場領悟機率論',
        body: '小翔含淚刪掉了遊戲並乖乖翻開數學課本。'
      }
    }
  },
  {
    id: 'stu_ktv',
    category: 'student',
    gender: 'female',
    role: '學生',
    roleColor: '#2563eb',
    name: '美美（自習課歌后）',
    modelType: 'student',
    voicePitch: 530,
    absurdity: 2,
    dialogue:
      '老師～自習課安靜到讓人家好焦慮喔！姐妹們已經把藍牙大音響跟霓虹燈裝在講台上了，你可以幫人家切歌順便當伴舞嗎？',
    dossier:
      '【機密調查】歌單已經點滿 47 首高音情歌，連隔壁兩棟大樓的數學老師都在探頭看是哪裡在辦演唱會。',
    acceptReply: '太好了啦！第一首是死了都要愛，老師記得幫人家揮螢光棒喔～',
    refuseReply: '哼！打壓校園音樂才女！人家跟姐妹們都不想上你的課了，走著瞧！',
    enemy: { hp: 170, speed: 4.7, damage: 12, scale: 0.7, ai: 'student', backup: { count: 2, type: 'studentMinion', gender: 'female', name: '合音姐妹團', hp: 105 } },
    news: {
      accept: {
        stamp: '自習包廂',
        headline: '【熱鬧】自習課變身行動 KTV 教師無奈在台前揮板擦伴舞',
        body: '全班歌聲響徹雲霄，隔壁班段考聽力測驗全面被迫重考。'
      },
      refuse: {
        stamp: '強制切歌',
        headline: '【快訊】自習課演唱會遭拔插頭 歌后含淚改背唐詩三百首',
        body: '教師果斷沒收藍牙音響，教室重歸寧靜。'
      }
    }
  },

  // ---------- 同事教師 (5 男 + 1 女) ----------
  {
    id: 'col_tokyo',
    category: 'colleague',
    gender: 'male',
    role: '同事教師',
    roleColor: '#0d9488',
    name: '陳老師（資深甩鍋王）',
    modelType: 'colleague',
    voicePitch: 290,
    absurdity: 4,
    dialogue:
      '欸老兄不好意思啦～我明天突然要帶老婆去東京五天，這週 12 節課、午休看班跟放學門口當值都幫你排好了喔！代課費就不算了，回來請你喝便利店咖啡，謝啦！',
    dossier:
      '【機密調查】機票早在半年前就訂好，而且已經在教師 WeChat 群公告「已與您愉快協調完成」。所謂的便利店咖啡其實是即期優惠券。',
    acceptReply: '我就知道你最挺兄弟了！明早 7:30 校門口當值別遲到喔～掰！',
    refuseReply: '嘖，現在年輕老師怎麼這麼計較？一點同事愛都沒有，以後別指望我幫你說話！',
    enemy: { hp: 260, speed: 4.4, damage: 15, scale: 0.76, ai: 'colleague', backup: { count: 1, type: 'colleague', gender: 'male', name: '附和甩鍋同事', hp: 175 } },
    news: {
      accept: {
        stamp: '血汗代課',
        headline: '【辦公室奇譚】熱血教師獨扛 12 節無償代課 同事開心打卡淺草寺',
        body: '陳老師在限動狂曬和牛燒肉照，而校內目擊者表示當事教師眼白已開始泛紅。'
      },
      refuse: {
        stamp: '退回代課單',
        headline: '【快訊】甩鍋代課踢鐵板！陳老師含淚取消機票乖乖上課',
        body: '教師當場回絕無償代課，辦公室氣氛瞬間降到冰點。'
      }
    }
  },
  {
    id: 'col_groupbuy',
    category: 'colleague',
    gender: 'female',
    role: '同事教師',
    roleColor: '#0d9488',
    name: '王老師（團購主揪）',
    modelType: 'colleague',
    voicePitch: 475,
    absurdity: 3,
    dialogue:
      '哎呀親愛的同事，我們辦公室團購還差 18 盒冷凍大蒜麵包才免運，姐姐直接先幫你填了 +18 喔！總共 4,500 元，順便下節課幫我顧一下班，我去校門口領貨！',
    dossier:
      '【機密調查】王老師自己其實只買了半盒，免運贈品的那套陶瓷餐具已經寫好要寄到她自己家了。',
    acceptReply: '太棒了啦！記得冰箱借我冰一下，然後五分鐘內轉帳給姐姐喔～',
    refuseReply: '天啊你居然害全辦公室流團？！好沒團隊精神喔，我去跟大家說都是你害我們要付運費！',
    enemy: { hp: 245, speed: 4.5, damage: 14, scale: 0.75, ai: 'colleague', backup: { count: 1, type: 'colleague', gender: 'female', name: '團購姐妹同事', hp: 165 } },
    news: {
      accept: {
        stamp: '強迫免運',
        headline: '【辦公室經濟學】教師被迫吃下 18 盒蒜味麵包 全班上課瀰漫大蒜味',
        body: '靠著當事教師一人犧牲，辦公室順利省下 120 元運費，氣氛溫馨感人。'
      },
      refuse: {
        stamp: '團購流局',
        headline: '【頭條】強迫湊免運引爆口角！冷凍麵包團宣布流團',
        body: '教師果斷拒絕 4,500 元強制消費，辦公室財布得以保全。'
      }
    }
  },
  {
    id: 'col_grading',
    category: 'colleague',
    gender: 'male',
    role: '同事教師',
    roleColor: '#0d9488',
    name: '林老師（手腕永遠扭到）',
    modelType: 'colleague',
    voicePitch: 280,
    absurdity: 4,
    dialogue:
      '唉呦兄弟，我剛拿粉筆手腕好像又閃到了～這 240 張手寫申論題考卷明天要交成績，你批改速度最快了，順便幫我改完再輸入系統好不好？',
    dossier:
      '【機密調查】昨天傍晚才被學生目擊在羽球場猛力殺球連打三小時。而且這批考卷裡面有 40 張連題目都還沒印好。',
    acceptReply: '太感謝了老弟！對了分數別打太低不然家長會煩我，我先回家冰敷囉！',
    refuseReply: '同事一場見死不救喔？真冷漠！改天大家在茶水間聊起來我一定好好提你這件事！',
    enemy: { hp: 270, speed: 4.5, damage: 15, scale: 0.76, ai: 'colleague', backup: { count: 1, type: 'colleague', gender: 'male', name: '羽球球友同事', hp: 170 } },
    news: {
      accept: {
        stamp: '紅筆燃燒',
        headline: '【血淚】教師通宵代改 240 份申論題 隔日見同事生龍活虎打羽球',
        body: '當事教師耗盡三支紅筆水完成成績輸入，右手食指微微發抖。'
      },
      refuse: {
        stamp: '奇蹟痊癒',
        headline: '【醫學奇蹟】遭拒代改後扭傷同事氣到拍桌 手腕瞬間痊癒',
        body: '林老師憤憤抱回考卷，力道之大令全辦公室驚嘆復原速度。'
      }
    }
  },
  {
    id: 'col_ppt',
    category: 'colleague',
    gender: 'male',
    role: '同事教師',
    roleColor: '#0d9488',
    name: '黃老師（電腦永遠壞掉）',
    modelType: 'colleague',
    voicePitch: 305,
    absurdity: 3,
    dialogue:
      '那個～我這老男人對電腦真的有障礙啦！下週全市公開觀課的 60 頁動畫簡報、學習單跟剪輯影片，可以請你下班幫我全包嗎？反正你年輕嘛！',
    dossier:
      '【機密調查】黃老師其實每天在辦公室熟練地用雙螢幕看盤下單、搶演唱會門票，唯獨遇到要做簡報就突然忘記滑鼠左鍵是哪一顆。',
    acceptReply: '年輕人就是效率高！記得字體要炫一點、每頁都要有飛入動畫喔！',
    refuseReply: '哼，現在新人一點都不敬老尊賢！好啊，等開科會你就知道難堪！',
    enemy: { hp: 255, speed: 4.3, damage: 15, scale: 0.76, ai: 'colleague', backup: { count: 1, type: 'colleague', gender: 'male', name: '看盤搭檔同事', hp: 170 } },
    news: {
      accept: {
        stamp: '免費工具人',
        headline: '【公開觀課】資深師完美演示 60 頁炫酷簡報 全場不知幕後槍手已倒下',
        body: '觀課大獲好評，黃老師受訪時表示「這都是我熬夜心血結晶」。'
      },
      refuse: {
        stamp: '自學成才',
        headline: '【勵志】拒絕當免費美編！資深師氣呼呼自學 PowerPoint',
        body: '黃老師臉色鐵青地走回電腦前，五分鐘後奇蹟似地想起 Ctrl+C 的按法。'
      }
    }
  },
  {
    id: 'col_duty',
    category: 'colleague',
    gender: 'male',
    role: '同事教師',
    roleColor: '#0d9488',
    name: '周老師（神隱大師）',
    modelType: 'colleague',
    voicePitch: 295,
    absurdity: 4,
    dialogue:
      '欸哥們，我等等要帶家裡的貓去做 SPA，這學期的校外教學領隊、畢業旅行跟車還有班親會簡報就全部交給你兼任囉！大恩大德沒齒難忘！',
    dossier:
      '【機密調查】周老師這個月已經用「貓咪剪指甲」、「家裡盆栽心情不好」為由請同事代班了七次。',
    acceptReply: '夠義氣！回來傳我們家橘貓的 SPA 照給你療癒一下喔！',
    refuseReply: '居然拒絕得這麼乾脆？你這個人怎麼這麼難相處，我們這圈子會記住你的！',
    enemy: { hp: 265, speed: 4.6, damage: 15, scale: 0.76, ai: 'colleague', backup: { count: 1, type: 'colleague', gender: 'male', name: '早退戰友同事', hp: 175 } },
    news: {
      accept: {
        stamp: '全能代理',
        headline: '【奇談】一人身兼三班畢旅領隊 另一師安心陪愛貓做 SPA',
        body: '當事教師同時清點 90 名學生人數，差點把自己也點丟了。'
      },
      refuse: {
        stamp: '拒絕神隱',
        headline: '【快訊】貓咪 SPA 藉口破功！神隱同事氣沖沖離開辦公室',
        body: '周老師被迫收回行程，臨走前在教師群組留下三個意味深長的句點。'
      }
    }
  },
  {
    id: 'col_thesis',
    category: 'colleague',
    gender: 'male',
    role: '同事教師',
    roleColor: '#0d9488',
    name: '徐老師（在職碩士生）',
    modelType: 'colleague',
    voicePitch: 315,
    absurdity: 4,
    dialogue:
      '欸老弟，我碩士論文下禮拜口試，還差四萬字跟三百份問卷統計！你文筆最好了，順便幫我把第三到第五章寫完，之後謝辭我會寫上感謝某同事喔！',
    dossier:
      '【機密調查】他目前論文進度只有封面頁和目錄，而且連指導教授的名字都拼錯了。',
    acceptReply: '太義氣了！記得 APA 格式要最新版、圖表全彩，這週五給我初稿喔！',
    refuseReply: '連四萬字都不肯幫寫？算什麼同袍情誼！氣死我了，以後辦公室別想我幫你簽收包裹！',
    enemy: { hp: 270, speed: 4.4, damage: 16, scale: 0.77, ai: 'colleague', backup: { count: 1, type: 'colleague', gender: 'male', name: '同門師弟同事', hp: 175 } },
    news: {
      accept: {
        stamp: '幽靈槍手',
        headline: '【學界奇聞】某師七天狂趕四萬字論文 只換來謝辭裡四個字「某位同事」',
        body: '徐老師順利拿到碩士學位並立刻調薪，當事教師則在辦公桌前靈魂出竅。'
      },
      refuse: {
        stamp: '延畢確定',
        headline: '【快訊】論文代寫遭嚴正拒絕！徐老師憤而摔門離去',
        body: '徐老師邊罵邊默默點開了延畢申請書下載連結。'
      }
    }
  },

  // ---------- 家長 (4 女 + 2 男，男女分開建模與語氣！) ----------
  {
    id: 'par_line',
    category: 'parent',
    gender: 'female',
    role: '家長',
    roleColor: '#db2777',
    name: '林媽媽（家長會副會長）',
    modelType: 'parent',
    voicePitch: 500,
    absurdity: 4,
    dialogue:
      '老師！現在晚上 11 點 48 分，你居然整整 3 分鐘沒回我 WeChat！還有我家寶貝期中考 58 分一定是題目出太爛，立刻改成 95 分並幫他換到冷氣正下方！',
    dossier:
      '【機密調查】手機已經開好網上論壇投訴草稿，快速撥號第一名是「某議員辦事處」。其實她自己也記錯兒子是 3 年 2 班還是 3 年 5 班。',
    acceptReply: '這還差不多嘛～記得每天早上六點也要拍照在 WeChat 家長群回報我家寶貝有沒有喝水喔！',
    refuseReply: '你竟然敢拒絕我？！好啊，我現在立刻在三個 WeChat 家長群發五千字長文，讓大家評評理！',
    enemy: { hp: 325, speed: 4.3, damage: 17, scale: 0.78, ai: 'parent', backup: { count: 2, type: 'parent', gender: 'female', name: '家長會姐妹媽', hp: 165 } },
    news: {
      accept: {
        stamp: '深夜客服',
        headline: '【24H 客服】教師凌晨秒回獲頒好人卡 隔日立刻被追加七項要求',
        body: '林媽媽在群組高度肯定配合度，教師桌上的提神飲料空瓶已堆成小塔。'
      },
      refuse: {
        stamp: '群組熱議',
        headline: '【爆紅】拒絕深夜改分數！林媽媽氣炸揚言發動家長會連署',
        body: '林媽媽摔門離去後，班級群組瞬間跳出 287 則未讀訊息。'
      }
    }
  },
  {
    id: 'par_lunch',
    category: 'parent',
    gender: 'male',
    role: '家長',
    roleColor: '#db2777',
    name: '蔡爸爸（極致挑嘴爸）',
    modelType: 'parent',
    voicePitch: 245,
    absurdity: 4,
    dialogue:
      '老師，我身為一個父親必須講句公道話！營養午餐怎麼有青椒跟紅蘿蔔？我兒子只吃去骨鮭魚跟有機嫩葉！以後每天中午麻煩你親自幫他把蔬菜一粒一粒挑乾淨！',
    dossier:
      '【機密調查】他兒子昨天放學才在校門口一口氣吞了兩份大辣炸雞排加手搖飲，而且其實已經初中三年級了。',
    acceptReply: '算你識相！記得魚刺要檢查三次，便當溫度維持在 42 度剛好，我先回公司開會了！',
    refuseReply: '什麼態度？！我堂堂一個家長跟你好好商量你竟然推託？等著收我寄到校長室的存證信函吧！',
    enemy: { hp: 335, speed: 4.2, damage: 17, scale: 0.8, ai: 'parent', backup: { count: 2, type: 'parent', gender: 'male', name: '挑食聯盟爸爸', hp: 165 } },
    news: {
      accept: {
        stamp: '五星挑菜員',
        headline: '【溫馨？】教師午休化身米其林挑菜師 自己只能餓肚子吞胃藥',
        body: '當事教師耗時 35 分鐘用夾子清除所有青椒碎屑，精準度堪比顯微手術。'
      },
      refuse: {
        stamp: '怒氣衝天',
        headline: '【快訊】拒當專屬挑菜僕人！蔡爸爸臉色鐵青揚言投訴媒體',
        body: '蔡爸爸憤然提著公事包離去，並表示一定會在家長大會上提出臨時動議。'
      }
    }
  },
  {
    id: 'par_seat',
    category: 'parent',
    gender: 'female',
    role: '家長',
    roleColor: '#db2777',
    name: '謝太太（風水座次專家）',
    modelType: 'parent',
    voicePitch: 485,
    absurdity: 5,
    dialogue:
      '哎呀老師，我請算命師算過，我家女兒今年文昌位在講台正中央！請你把全班桌子旋轉 37 度朝東南，然後把你的講台搬到走廊上課好不好？',
    dossier:
      '【機密調查】她名牌包裡甚至已經帶好羅盤跟三張紅紙，打算順便把黑板漆成招財金色。',
    acceptReply: '哎呀老師真開明！那講台我現在就叫搬家公司幫你抬去廁所門口喔～',
    refuseReply: '擋我家女兒文昌運？！氣死人了，我要去跟家長會的姐妹們說你一點都不尊重專業風水！',
    enemy: { hp: 330, speed: 4.3, damage: 18, scale: 0.78, ai: 'parent', backup: { count: 2, type: 'parent', gender: 'female', name: '風水助陣太太', hp: 165 } },
    news: {
      accept: {
        stamp: '走廊授課',
        headline: '【奇觀】配合家長改風水 全班斜坐 37 度、老師慘遭流放走廊上課',
        body: '由於角度過於奇特，半數學生看著窗外上課，教師則在走廊對著空氣講解微積分。'
      },
      refuse: {
        stamp: '煞氣沖天',
        headline: '【爭議】走廊上課提案遭拒！謝太太氣呼呼拿羅盤記錄投訴',
        body: '謝太太離去前宣稱辦公室磁場極差，決定立刻發動連署。'
      }
    }
  },
  {
    id: 'par_angel',
    category: 'parent',
    gender: 'female',
    role: '家長',
    roleColor: '#db2777',
    name: '吳媽媽（我家小孩很乖）',
    modelType: 'parent',
    voicePitch: 510,
    absurdity: 5,
    dialogue:
      '我們家寶貝在家連螞蟻都不敢踩，他在教室放沖天炮一定是被其他 30 個同學集體逼迫的！請你處罰全班其他同學，然後頒發勇氣獎狀給我家寶貝！',
    dossier:
      '【機密調查】監視器清楚拍到她兒子自己拿打火機點燃整排沖天炮，旁邊 30 個同學全躲在桌子底下發抖。',
    acceptReply: '這才公平嘛！全班都該寫悔過書向我家寶貝道歉，獎狀記得要裱金框喔！',
    refuseReply: '監視器一定是造假的！你分明就是針對我家寶貝！我要在網上論壇和 WeChat 家長群把你的名字公諸於世！',
    enemy: { hp: 345, speed: 4.4, damage: 18, scale: 0.79, ai: 'parent', backup: { count: 2, type: 'parent', gender: 'female', name: '護航姐妹媽', hp: 170 } },
    news: {
      accept: {
        stamp: '黑白顛倒',
        headline: '【傻眼】放炮學生獲頒「勇氣獎狀」 全班 30 名受害者被迫寫悔過書',
        body: '教師雙眼失去高光地頒發獎狀，班上同學集體申請轉班。'
      },
      refuse: {
        stamp: '爆料預告',
        headline: '【熱議】「我家小孩很乖」說法遭打臉 吳媽媽氣憤離場揚言爆料',
        body: '吳媽媽一邊拍桌一邊瘋狂打字，家長群組瞬間湧入大量語音訊息。'
      }
    }
  },
  {
    id: 'par_tutor',
    category: 'parent',
    gender: 'male',
    role: '家長',
    roleColor: '#db2777',
    name: '趙先生（免費家教獵人）',
    modelType: 'parent',
    voicePitch: 235,
    absurdity: 5,
    dialogue:
      '老師，我算過了，外面補習班太坑錢，我決定退掉補習班！以後每週一到五晚上七點到十點，煩請你免費到我豪宅一對一輔導，順便幫我接送小孩上下學！',
    dossier:
      '【機密調查】趙先生開著全新進口休旅車停在校門口，剛剛還在電話裡討論要買第三間投資套房。',
    acceptReply: '有魄力！記得油錢自理，我們社區訪客車位要收費，你停兩條街外走過來就好！',
    refuseReply: '當老師還計較什麼下班時間？！真讓我失望，看來我得親自打電話給教育局反映貴校師資態度了！',
    enemy: { hp: 340, speed: 4.3, damage: 18, scale: 0.8, ai: 'parent', backup: { count: 2, type: 'parent', gender: 'male', name: '順路搭便車爸', hp: 165 } },
    news: {
      accept: {
        stamp: '免費司機',
        headline: '【奴性天花板】教師兼職免費家教與司機 連油錢都自掏腰包',
        body: '趙先生盛讚老師極具奉獻精神，並詢問週末是否能順便幫忙洗車。'
      },
      refuse: {
        stamp: '怒打專線',
        headline: '【爭議】拒絕免費夜間家教！趙先生震怒直呼要檢舉學校',
        body: '趙先生冷笑離場並立刻撥通教育局投訴熱線。'
      }
    }
  },
  {
    id: 'par_mbti',
    category: 'parent',
    gender: 'female',
    role: '家長',
    roleColor: '#db2777',
    name: '孫媽媽（星座 MBTI 專家）',
    modelType: 'parent',
    voicePitch: 495,
    absurdity: 4,
    dialogue:
      '老師～我家小孩是高敏感雙魚座 ENFP，紅筆批改會傷害他的能量場！以後他的考卷請全部用薰衣草紫螢光筆畫愛心，錯題也不准打叉只能寫很有創意喔！',
    dossier:
      '【機密調查】他兒子上次數學考卷連填空題都畫了一隻恐龍，孫媽媽堅稱那是「右腦爆發的藝術天賦」。',
    acceptReply: '太貼心了啦！這盒兩千元的能量水晶筆麻煩老師自己去文具店補貨喔～',
    refuseReply: '你這是不懂能量場的老古板！害我家小孩氣場受損，我要在媽媽群組幫你好好宣傳！',
    enemy: { hp: 330, speed: 4.3, damage: 17, scale: 0.78, ai: 'parent', backup: { count: 2, type: 'parent', gender: 'female', name: '能量群組媽', hp: 160 } },
    news: {
      accept: {
        stamp: '紫色愛心',
        headline: '【魔幻】數學考卷畫恐龍獲評「很有創意」 教師自費購入薰衣草筆',
        body: '孫媽媽開心分享「能量教育大勝利」，自然與數學老師集體陷入沉默。'
      },
      refuse: {
        stamp: '能量失調',
        headline: '【快訊】拒用薰衣草筆改考卷 孫媽媽氣憤表示要發起連署',
        body: '孫媽媽緊握水晶墜飾怒氣沖沖走出教室。'
      }
    }
  },

  // ---------- 主任 (4 男 + 1 女) ----------
  {
    id: 'dir_eval',
    category: 'director',
    gender: 'male',
    role: '教務主任',
    roleColor: '#7c3aed',
    name: '張主任（評鑑狂魔）',
    modelType: 'director',
    voicePitch: 240,
    absurdity: 5,
    dialogue:
      '為了下週學校綜合評鑑，請你今晚生出 50 頁全彩佐證報告，順便支援週六校慶預演和週日開放日——都沒有補假和津貼，這都是為了教育愛！',
    dossier:
      '【機密調查】張主任本人連評鑑手冊封面都沒翻開過，卻已經在校長面前拍胸脯保證「今年拿特優，全靠前線老師相挺」。',
    acceptReply: '太棒了！記得字體格式不要跑掉、照片要笑得自然喔，明早七點半放我桌上！',
    refuseReply: '沒有教育愛！嚴重不配合行政！好，我把你的名字直接畫紅線送進校長室，你自己看著辦！',
    enemy: { hp: 430, speed: 4.1, damage: 21, scale: 0.87, ai: 'director', backup: { count: 2, type: 'adminMinion', gender: 'male', name: '行政工讀生', hp: 145 } },
    news: {
      accept: {
        stamp: '用愛發電',
        headline: '【感人】某師週末全勤無償支援評鑑 主任盛讚楷模',
        body: '張主任在週會特別表揚該名教師無私奉獻，並順便宣布下個月加辦三場研習。'
      },
      refuse: {
        stamp: '處室震怒',
        headline: '【大事】50 頁無償報告遭拒！評鑑主任鐵青著臉召開緊急會議',
        body: '張主任怒摔資料夾離開教室，行政處室瀰漫著山雨欲來的壓迫感。'
      }
    }
  },
  {
    id: 'dir_photo',
    category: 'director',
    gender: 'male',
    role: '學務主任',
    roleColor: '#7c3aed',
    name: '劉主任（擺拍大師）',
    modelType: 'director',
    voicePitch: 225,
    absurdity: 4,
    dialogue:
      '大太陽 38 度剛好光線最好！立刻帶全班去操場排隊擺出快樂學習愛心字樣讓我用空拍機拍兩小時，誰中暑倒下就扣你班級秩序分數！',
    dossier:
      '【機密調查】劉主任自己坐在有 22 度冷氣的司令台室內吹電風扇遙控空拍機，桌上還放著大杯冰烏龍。',
    acceptReply: '讚啦！記得笑容要露八顆牙齒，空拍機沒電前誰都不准眨眼喔！',
    refuseReply: '公然抗命不配合學校宣導？！簡直無法無天，明天行政會報我就把你列為頭號檢討對象！',
    enemy: { hp: 440, speed: 4.0, damage: 22, scale: 0.88, ai: 'director', backup: { count: 2, type: 'adminMinion', gender: 'male', name: '學務協助員', hp: 145 } },
    news: {
      accept: {
        stamp: '烈日擺拍',
        headline: '【校刊頭版】師生 38 度高溫排出巨型愛心 照片笑容極度僵硬',
        body: '劉主任滿意上傳官網，保健室當日下午因中暑人數過多宣告客滿。'
      },
      refuse: {
        stamp: '抗命記點',
        headline: '【快訊】拒絕酷暑操場擺拍！劉主任氣急敗壞離去',
        body: '全班留在冷氣教室愉快自習，學務處則緊急將該教師列入重點關注名單。'
      }
    }
  },
  {
    id: 'dir_form',
    category: 'director',
    gender: 'male',
    role: '總務主任',
    roleColor: '#7c3aed',
    name: '郭主任（報帳守門員）',
    modelType: 'director',
    voicePitch: 255,
    absurdity: 5,
    dialogue:
      '你上個月自掏腰包買的 38 元粉筆收據退件！因為發票上沒寫清楚每一支粉筆的單獨重量與產地履歷，另外教室冷氣壞了請你自己募款修理！',
    dossier:
      '【機密調查】總務處昨天剛火速核銷了主任辦公室那台六萬元全自動義式咖啡機，理由是「提升行政效能必需品」。',
    acceptReply: '規矩就是規矩嘛！對了教室電風扇如果燒掉也要麻煩你自己帶一台來喔！',
    refuseReply: '竟敢質疑總務採購流程？！氣死我了，以後你班上的所有報修單一律排到明年底！',
    enemy: { hp: 445, speed: 4.0, damage: 22, scale: 0.87, ai: 'director', backup: { count: 2, type: 'adminMinion', gender: 'male', name: '核銷助理', hp: 145 } },
    news: {
      accept: {
        stamp: '自費教學',
        headline: '【奇聞】38 元粉筆遭退件七次 教師被迫含淚自費修教室冷氣',
        body: '總務處宣布今年度省下巨額開支，並獲得行政效率紅花一枚。'
      },
      refuse: {
        stamp: '全面凍結',
        headline: '【紛爭】報帳爭議引爆口角 總務主任怒嗆凍結班級經費',
        body: '郭主任氣沖沖抱走一疊退件單，總務處群組瞬間炸鍋。'
      }
    }
  },
  {
    id: 'dir_meeting',
    category: 'director',
    gender: 'female',
    role: '輔導主任',
    roleColor: '#7c3aed',
    name: '孫主任（開會成癮症）',
    modelType: 'director',
    voicePitch: 465,
    absurdity: 5,
    dialogue:
      '老師啊，為了討論如何減少無意義會議來減輕大家負擔，我們決定每天放學後加開兩小時檢討會議，請你負責做逐字稿跟準備會議茶點好不好？',
    dossier:
      '【機密調查】這已經是本週第六場「減量會議」，上次開了三小時唯一的結論是「下次會議提前半小時開始」。',
    acceptReply: '太好了！今天預計開到晚上八點半，茶點記得要有手工餅乾喔～',
    refuseReply: '居然不願意參加減量會議？！真是太讓主任心寒了，我看我們得加開一場專案會議來檢討你的態度！',
    enemy: { hp: 455, speed: 4.1, damage: 22, scale: 0.86, ai: 'director', backup: { count: 2, type: 'adminMinion', gender: 'female', name: '會議紀錄員', hp: 150 } },
    news: {
      accept: {
        stamp: '無盡會議',
        headline: '【諷刺】「減少會議討論會」連開三小時 教師累到在逐字稿上睡著',
        body: '會議最後通過決議：成立「會議減量籌備委員會」，每週再加開兩次會。'
      },
      refuse: {
        stamp: '專案約談',
        headline: '【快訊】拒接會議逐字稿！輔導主任氣呼呼宣布加開檢討會',
        body: '孫主任臉色鐵青離去，並立刻在群組發出三張開會通知單。'
      }
    }
  },
  {
    id: 'dir_happy',
    category: 'director',
    gender: 'male',
    role: '人事主任',
    roleColor: '#7c3aed',
    name: '高主任（幸福指數推手）',
    modelType: 'director',
    voicePitch: 250,
    absurdity: 5,
    dialogue:
      '上面要調查教師職場幸福感！請你今晚加班寫一份 30 頁心得報告證明本校老師完全不累、超愛加班，沒在午夜前上傳的話明天早八個別約談！',
    dossier:
      '【機密調查】問卷系統的「不滿意」選項按鈕其實被刻意設成無法點擊，只有「非常幸福」跟「感動落淚」可以按。',
    acceptReply: '很好！記得每一頁都要附上你微笑舉大拇指的自拍照喔！',
    refuseReply: '竟然敢說自己不幸福？！太不給人事室面子了，我現在就去跟各處室主任開會討論你的考績！',
    enemy: { hp: 450, speed: 4.1, damage: 22, scale: 0.88, ai: 'director', backup: { count: 2, type: 'adminMinion', gender: 'male', name: '問卷催收員', hp: 150 } },
    news: {
      accept: {
        stamp: '強制幸福',
        headline: '【奇蹟】教師凌晨三點含淚交出 30 頁「超幸福報告」 奪全區第一',
        body: '校方宣布本校教師幸福指數高達 100%，並決定擴大推廣深夜寫報告制度。'
      },
      refuse: {
        stamp: '考績預警',
        headline: '【頭條】「強制幸福報告」遭拒 人事主任震怒離席',
        body: '高主任氣到連公文夾都拿反，行政大樓氣氛緊繃到極點。'
      }
    }
  }
];

// =========================================================================
// ESCALATION FINALE (All spawns carry accurate male/female gender!)
// =========================================================================
export const ESCALATION_WAVES = [
  {
    waveIndex: 0,
    category: 'student',
    arena: 'classroom',
    gender: 'male',
    stageLabel: '🏫 校園緊急事件｜學生全面起義',
    role: '學生大軍',
    roleColor: '#2563eb',
    speakerName: '睡神阿豪 ＆ 叛逆學生軍團',
    modelType: 'student',
    voicePitch: 395,
    cutinSub: '全校秩序崩壞！！',
    cutinMain: '叛逆學生軍團湧入教室！！',
    storyDialogue:
      '哇哈哈！全班趁現在一起上——免寫作業、提早放學、全校煮麻辣鍋！人多就是正義，衝啊！！',
    guiltyDialogue:
      '等、等一下老師！上次提早放學跟煮麻辣鍋不是你自己答應的嗎？！怎麼突然抄著教鞭衝進來了——同學們快一起攔住失控的老師啊！！',
    furiousDialogue:
      '老師你之前居然連番拒絕我們！大家怨氣早就爆表了，全班加倍人馬衝進來討公道啦！！',
    defeatQuote: '你被學生軍團用紙飛機與聯絡簿徹底淹沒，整間教室變成了網咖……',
    isHeavy: false,
    spawns: [
      { type: 'student', gender: 'male', name: '阿豪（帶頭睡神）', hp: 190, speed: 4.7, damage: 12, scale: 0.75, ai: 'student', isMain: true },
      { type: 'studentMinion', gender: 'male', name: '麻辣鍋小胖', hp: 150, speed: 4.3, damage: 11, scale: 0.72, ai: 'student' },
      { type: 'studentMinion', gender: 'male', name: 'AI 作文凱文', hp: 135, speed: 4.8, damage: 11, scale: 0.69, ai: 'student' },
      { type: 'studentMinion', gender: 'female', name: '直播網紅妮妮', hp: 135, speed: 4.7, damage: 11, scale: 0.68, ai: 'student' },
      { type: 'studentMinion', gender: 'male', name: '大閘蟹阿哲', hp: 145, speed: 4.5, damage: 11, scale: 0.7, ai: 'minion' },
      { type: 'studentMinion', gender: 'male', name: '抽卡少年小翔', hp: 130, speed: 4.7, damage: 10, scale: 0.69, ai: 'minion' },
      { type: 'studentMinion', gender: 'female', name: 'KTV 歌后美美', hp: 130, speed: 4.6, damage: 10, scale: 0.68, ai: 'student' },
      { type: 'studentMinion', gender: 'male', name: '起鬨班長', hp: 140, speed: 4.5, damage: 11, scale: 0.7, ai: 'minion' },
      { type: 'studentMinion', gender: 'female', name: '八卦小記者', hp: 125, speed: 4.8, damage: 10, scale: 0.68, ai: 'minion' },
      { type: 'studentMinion', gender: 'male', name: '午休戰神', hp: 125, speed: 4.6, damage: 10, scale: 0.68, ai: 'minion' }
    ],
    news: {
      stamp: '全班鎮壓',
      headline: '【校園特報】暴走教師橫掃叛逆學生團 教室躺滿睡神',
      body: '帶頭起鬨的學生全數橫躺地板。然而走廊遠方卻傳來咖啡杯與代課單的聲響——辦公室甩鍋同事聯盟正浩浩蕩蕩殺過來！',
      pollRefusePct: 94
    }
  },
  {
    waveIndex: 1,
    category: 'colleague',
    arena: 'teachersOffice',
    gender: 'male',
    stageLabel: '🏢 教師辦公室｜甩鍋教師總動員',
    role: '教師聯盟',
    roleColor: '#0d9488',
    speakerName: '陳老師 ＆ 甩鍋教師聯盟',
    modelType: 'colleague',
    voicePitch: 290,
    cutinSub: '辦公室集結完畢！',
    cutinMain: '甩鍋教師聯盟全面包圍！！',
    storyDialogue:
      '喂喂喂！你把學生都打趴了，以後誰幫我們代課、湊團購免運、寫論文啊？！各位同事別裝手扭到了，聯手把他壓回辦公桌！！',
    guiltyDialogue:
      '喂喂喂老兄冷靜點！！代課、團購跟改 240 張考卷當初都是你自己點頭答應的欸！別拿教鞭衝過來啊，各位同事快聯手按住暴走的老師！！',
    furiousDialogue:
      '你之前害我們流團又拒接代課，全辦公室早就記恨在心了！今天加倍奉還考卷雨！！',
    defeatQuote: '同事聯盟將整年份的代課單貼滿你全身，隨後訂了飛往東京的團體機票……',
    isHeavy: false,
    spawns: [
      { type: 'colleague', gender: 'male', name: '甩鍋王・陳老師', hp: 195, speed: 4.15, damage: 13, scale: 0.77, ai: 'colleague', isMain: true },
      { type: 'colleague', gender: 'female', name: '團購主揪・王老師', hp: 165, speed: 4.1, damage: 12, scale: 0.74, ai: 'colleague' },
      { type: 'colleague', gender: 'male', name: '扭傷王・林老師', hp: 175, speed: 4.1, damage: 12, scale: 0.75, ai: 'colleague' },
      { type: 'colleague', gender: 'male', name: '簡報黑洞・黃老師', hp: 165, speed: 4.0, damage: 12, scale: 0.74, ai: 'colleague' },
      { type: 'colleague', gender: 'male', name: '碩論槍手・徐老師', hp: 175, speed: 4.1, damage: 13, scale: 0.76, ai: 'colleague' }
    ],
    news: {
      stamp: '退件連殺',
      headline: '【校園特報】代課考卷漫天反彈！辦公室甩鍋聯盟全數倒地',
      body: '試圖聯手推託業務的同事全數橫躺考卷堆中。此時校內廣播刺耳響起——最強行政處室主任們正提著評鑑巨夾大步逼近！',
      pollRefusePct: 96
    }
  },
  {
    waveIndex: 2,
    category: 'director',
    arena: 'teachersOffice',
    gender: 'male',
    stageLabel: '🏢 教師辦公室｜行政處室突襲',
    role: '行政處室',
    roleColor: '#7c3aed',
    speakerName: '教務・學務・輔導處主任',
    modelType: 'director',
    voicePitch: 235,
    cutinSub: '行政高層震怒！',
    cutinMain: '評鑑主任群親自壓境！！',
    storyDialogue:
      '大膽！！連同事都敢反抗，眼裡還有沒有行政倫理？！我們雖然人數少，但每一份評鑑公文都有千斤重——立刻跪下寫一百頁檢討報告！！',
    guiltyDialogue:
      '老師你冷靜一點！！50 頁評鑑報告跟週末支援當初你都配合得很好啊，怎麼突然翻臉了？！處室同仁快出來壓制過勞失控的老師！！',
    furiousDialogue:
      '多次公然抗命、拒寫評鑑報告還敢對主任摔門？！處室全員出動，今天用雙倍公文山把你活埋！！',
    defeatQuote: '你在各位主任的公文隕石雨與擴音器轟炸下失去意識……',
    isHeavy: true,
    spawns: [
      { type: 'director', gender: 'male', name: '評鑑狂魔・張主任', hp: 470, speed: 4.2, damage: 25, scale: 0.89, ai: 'director', isMain: true },
      { type: 'director', gender: 'male', name: '擺拍鐵腕・劉主任', hp: 445, speed: 4.25, damage: 24, scale: 0.88, ai: 'director' },
      { type: 'director', gender: 'female', name: '開會狂魔・孫主任', hp: 445, speed: 4.15, damage: 24, scale: 0.86, ai: 'director' }
    ],
    news: {
      stamp: '行政瓦解',
      headline: '【校園特報】三重公文山遭正面擊碎！各大處室主任聯手落敗',
      body: '戰力爆表的行政主任們竟仍倒地不起。然而現場畫面已被同步直播到家長群組——校門口瞬間湧進大批怒氣沖沖的家長！',
      pollRefusePct: 97
    }
  },
  {
    waveIndex: 3,
    category: 'parent',
    arena: 'schoolGate',
    gender: 'female',
    stageLabel: '🏟️ 校門接送操場｜家長會全面包圍',
    role: '家長會大軍',
    roleColor: '#db2777',
    speakerName: '林媽媽 ＆ 家長會炎上軍團',
    modelType: 'parent',
    voicePitch: 500,
    cutinSub: '群組 999+ 未讀警報！',
    cutinMain: '家長會大軍堵滿校門操場！！',
    storyDialogue:
      '姐妹們爸爸們衝啊！！就是這個不改 95 分、不挑青椒、不當免費司機還敢已讀不回 WeChat 的老師！包圍他，手機錄影開最大、投訴音波全開！！',
    guiltyDialogue:
      '老師你怎麼突然變臉衝過來了？！平常不是凌晨都秒回 WeChat 家長群、還幫我們挑菜跟改分數的嗎？！家長們快把手機跟名牌包舉起來擋住他啊！！',
    furiousDialogue:
      '三個 WeChat 家長群已經為你炸鍋到 9999+ 則了！！全區家長會加派人手支援，今天非把你轟出校園不可！！',
    defeatQuote: '滿場手機同時開啟直播與 999 則 60 秒語音訊息，你的理智徹底當機……',
    isHeavy: false,
    spawns: [
      { type: 'parent', gender: 'female', name: '副會長・林媽媽', hp: 245, speed: 4.4, damage: 17, scale: 0.8, ai: 'parent', isMain: true },
      { type: 'parent', gender: 'male', name: '挑菜達人・蔡爸爸', hp: 205, speed: 4.2, damage: 16, scale: 0.8, ai: 'parent' },
      { type: 'parent', gender: 'female', name: '風水大師・謝太太', hp: 195, speed: 4.3, damage: 16, scale: 0.76, ai: 'parent' },
      { type: 'parent', gender: 'female', name: '很乖理論・吳媽媽', hp: 210, speed: 4.3, damage: 16, scale: 0.77, ai: 'parent' },
      { type: 'parent', gender: 'male', name: '免費家教・趙先生', hp: 210, speed: 4.2, damage: 16, scale: 0.8, ai: 'parent' },
      { type: 'parent', gender: 'female', name: '能量專家・孫媽媽', hp: 195, speed: 4.3, damage: 15, scale: 0.76, ai: 'parent' },
      { type: 'parent', gender: 'female', name: '論壇發帖媽', hp: 185, speed: 4.5, damage: 15, scale: 0.75, ai: 'parent' },
      { type: 'parent', gender: 'male', name: '辦事處親友爸', hp: 195, speed: 4.2, damage: 16, scale: 0.79, ai: 'parent' },
      { type: 'parent', gender: 'female', name: 'WeChat 群主媽', hp: 185, speed: 4.4, damage: 15, scale: 0.75, ai: 'parent' }
    ],
    news: {
      stamp: '群組靜音',
      headline: '【校園特報】一人單挑家長會大軍！名牌包與公事包全數退散',
      body: '面對鋪天蓋地的深夜 WeChat 語音音波與重重包圍，教師殺出重圍！此時場地大燈驟暗，一道耀眼的金色聚光燈打在前方——',
      pollRefusePct: 98
    }
  },
  {
    waveIndex: 4,
    category: 'principal',
    arena: 'principalOffice',
    gender: 'male',
    stageLabel: '🏛️ 豪華校長室｜王校長親征',
    role: '校長',
    roleColor: '#d97706',
    speakerName: '王校長（AI 元宇宙標竿名校總舵主）',
    modelType: 'principal',
    voicePitch: 200,
    cutinSub: '踹開紅木大門！殺進校長室！',
    cutinMain: '王校長・親自出馬感化！！',
    storyDialogue:
      '哼哼哼……從學生、同事、主任到家長全都倒在地板上了？居然一路殺進我的錦鯉池校長室！接招吧——三小時朝會致詞與黃金標竿獎盃！！',
    defeatQuote: '你在長達五小時的共體時艱朝會演講中昏迷，醒來時已簽下元宇宙熱舞合約……',
    isHeavy: true,
    spawns: [
      {
        type: 'principal',
        gender: 'male',
        name: '王校長（畫大餅宗師）',
        hp: 780,
        speed: 4.15,
        damage: 18,
        scale: 0.98,
        ai: 'principal',
        isMain: true,
        summonPhases: [
          { threshold: 0.72, count: 2, maxAlive: 2, type: 'colleague', gender: 'male', ai: 'colleague', name: '護駕教師', hp: 150, shout: '各位老師還愣著幹嘛？快出來幫校長護駕！' },
          { threshold: 0.36, count: 2, maxAlive: 2, type: 'colleague', gender: 'female', ai: 'colleague', name: '支援教師', hp: 155, shout: '全體教職員注意！誰幫我擋住他年底就記嘉獎！' }
        ]
      }
    ],
    news: {
      stamp: '大餅破滅',
      headline: '【震撼特報】錦鯉池畔黃金獎盃遭轟回！畫大餅校長正式倒地',
      body: '就在全校以為終於迎來準時下班的和平時刻，窗外突然傳來直升機螺旋槳的轟鳴聲！一紙金色急件直接把你傳喚進最高總部——教育局局長室！！',
      pollRefusePct: 99
    }
  },
  {
    waveIndex: 5,
    category: 'bureauChief',
    arena: 'bureauOffice',
    gender: 'male',
    stageLabel: '⚡ 教育局局長室｜最高視導決戰',
    role: '教育局局長',
    roleColor: '#b91c1c',
    speakerName: '教育局・吳局長（最高視導評鑑長官）',
    modelType: 'bureauChief',
    voicePitch: 155,
    cutinSub: '⚠️ 踏入最高評鑑總部・局長室！',
    cutinMain: '教育局吳局長・親臨視導！！',
    storyDialogue:
      '聽說有位老師連校長室都敢踹門？很好！歡迎來到教育局局長室，現在正式對你啟動全國終極評鑑——接下我最高官印的制裁吧！！',
    defeatQuote: '局長蓋下巨型考績丙等官印，你被漫天金色評鑑公文埋進歷史……',
    isHeavy: true,
    spawns: [
      {
        type: 'bureauChief',
        gender: 'male',
        name: '教育局・吳局長',
        hp: 980,
        speed: 4.25,
        damage: 21,
        scale: 1.08,
        ai: 'bureauChief',
        isMain: true,
        summonPhases: [
          { threshold: 0.72, count: 2, maxAlive: 2, type: 'inspector', gender: 'male', ai: 'director', name: '教育局督學', hp: 160, shout: '【局長令】督學進場！立刻進行突擊稽核！' },
          { threshold: 0.36, count: 2, maxAlive: 2, type: 'inspector', gender: 'male', ai: 'director', name: '特派督學', hp: 165, shout: '【局長令】督學支援出動！啟動最高等級視導！' }
        ]
      }
    ],
    news: {
      stamp: '改寫教育史',
      headline: '【世紀特大號外】隨心所欲的教師擊敗教育局局長！全國教師獲准五點準時下班',
      body: '面對從天而降的教育局局長與特派督學團，教師揮舞黃金三角板打出驚世彈反，一舉將巨型評鑑官印轟回教育局！次日官方宣布廢除 128 項無效表單，禁止家長於晚上八點後傳訊！',
      pollRefusePct: 100
    }
  }
];
