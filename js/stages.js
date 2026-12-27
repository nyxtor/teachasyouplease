// Data for 《隨心所欲的教師》
// 1) Pure Random Daily Visitors (Student, Colleague, Parent, Director) with rich absurd stories & slower BP buildup
// 2) Main Storyline (triggered when Blood Pressure >= 100%):
//    Wave 1: 6 Students -> Wave 2: 4 Colleagues -> Wave 3: 2 Strong Directors -> Wave 4: 6 Parents -> Wave 5: Boss Principal -> Wave 6: Hidden Boss Education Bureau Chief

export const WEAPON_TIERS = [
  {
    level: 1,
    name: '木頭教鞭',
    damage: 20,
    range: 2.35,
    arc: 1.65,
    knockback: 7.2,
    throwName: '粉筆頭',
    throwDamage: 16,
    unlockText: ''
  },
  {
    level: 2,
    name: '巨型愛的小手',
    damage: 28,
    range: 2.8,
    arc: 2.05,
    knockback: 10.0,
    throwName: '爆灰黑板擦',
    throwDamage: 24,
    unlockText: '武器覺醒！解鎖【巨型愛的小手】＆【爆灰黑板擦】！'
  },
  {
    level: 3,
    name: '黃金紅筆＆巨型三角板',
    damage: 38,
    range: 3.35,
    arc: 2.45,
    knockback: 13.0,
    throwName: '迴旋大三角板',
    throwDamage: 32,
    unlockText: '終極覺醒！解鎖【黃金紅筆＆巨型三角板】！'
  }
];

// =========================================================================
// RANDOM DAILY EVENTS POOL (Only Student, Colleague, Parent, Director)
// Blood Pressure grows much slower (+12% ~ +22% on Accept, +5% ~ +8% on Refuse)
// =========================================================================
export const RANDOM_EVENTS = [
  // ---------- 學生 (6 cases) ----------
  {
    id: 'stu_dog',
    category: 'student',
    role: '學生',
    roleColor: '#2563eb',
    name: '阿豪（3年2班 睡神）',
    modelType: 'student',
    voicePitch: 430,
    dialogue:
      '「老師～我聯絡簿被家裡的狗吃掉了，而且今天陽光這麼好，乾脆提早三節課放學，順便幫我把整本都蓋滿『好棒棒』滿分章吧！」',
    requestMeta: '離譜指數：★★☆☆☆｜答應血壓 +13%',
    dossier:
      '【機密調查】阿豪家裡根本沒養狗，只有一隻八年前沒電的電子雞。昨天凌晨 2:40 還在 IG 限動打卡「通宵衝排位，明天早八直接睡爆」。',
    dossierTip: '💡 戰鬥情報：阿豪會丟紙飛機，跑得很快。',
    acceptBP: 13,
    refuseBP: 6,
    acceptReply: '「耶～老師人最好了！那我先去福利社買珍奶囉！」',
    refuseReply: '「蛤？！老師你居然不給面子？這節課我宣布改上格鬥課！」',
    enemy: { hp: 85, speed: 4.5, damage: 8, scale: 0.72, ai: 'student' },
    news: {
      accept: {
        stamp: '放水簽核',
        headline: '【速報】睡神聯絡簿「被狗吃」獲准免寫 全班歡呼提早放學',
        body: '三年二班竟提前三節下課，阿豪更炫耀整本聯絡簿都是滿分章。當事教師默默多喝了一罐黑咖啡。'
      },
      refuse: {
        stamp: '物理輔導',
        headline: '【震撼】睡神裝病逃作業慘遭當場物理輔導 現場補寫三週聯絡簿',
        body: '面對荒謬請假要求，教師果斷以教鞭進行近距離機會教育，阿豪表示「突然手也不酸了」。'
      }
    }
  },
  {
    id: 'stu_hotpot',
    category: 'student',
    role: '學生',
    roleColor: '#2563eb',
    name: '小胖（教室美食家）',
    modelType: 'student',
    voicePitch: 390,
    dialogue:
      '「老師！數學課太冷了，我們在最後一排用延長線插了兩台電磁爐煮麻辣鍋，可以借一下你桌上的延長線跟保溫杯裝高湯嗎？」',
    requestMeta: '離譜指數：★★★☆☆｜答應血壓 +15%',
    dossier:
      '【機密調查】教室已經跳電三次，總務處正在查是誰害整棟教學大樓投影機燒毀。湯底已經加了半瓶辣椒油，香味飄到校長室了。',
    dossierTip: '💡 戰鬥情報：小胖血量比一般學生厚一點，衝撞力十足。',
    acceptBP: 15,
    refuseBP: 6,
    acceptReply: '「太讚啦！老師等等記得來夾一塊鴨血喔！對了順便借我五百塊買肉片～」',
    refuseReply: '「不給煮火鍋？！你剝奪學生受教（食）權！看我的滾燙紙飛機！」',
    enemy: { hp: 105, speed: 4.0, damage: 10, scale: 0.78, ai: 'student' },
    news: {
      accept: {
        stamp: '全棟跳電',
        headline: '【奇聞】教室最後一排飄出麻辣香 整棟教學樓因火鍋集體跳電',
        body: '教師含淚借出延長線後不到五分鐘，全校消防警鈴大響，總務處正全力追查湯底來源。'
      },
      refuse: {
        stamp: '沒收湯底',
        headline: '【快訊】教室非法麻辣鍋慘遭教鞭抄家 學生痛哭流涕收電磁爐',
        body: '教師一擊敲斷非法供電計畫並順手沒收兩盒雪花牛，成功保住教學大樓配電箱。'
      }
    }
  },
  {
    id: 'stu_chatgpt',
    category: 'student',
    role: '學生',
    roleColor: '#2563eb',
    name: '凱文（科技先驅）',
    modelType: 'student',
    voicePitch: 455,
    dialogue:
      '「老師，我的作文開頭寫著『好的，以下是一篇關於我的暑假的 500 字範文』——那是我故意致敬 AI 的後現代寫作手法！請給我 100 分加免寫週記！」',
    requestMeta: '離譜指數：★★★☆☆｜答應血壓 +14%',
    dossier:
      '【機密調查】作文最後一行甚至還留著「如果您需要調整語氣或字數，請隨時告訴我！」。連名字欄位都填成「[在此輸入學生姓名]」。',
    dossierTip: '💡 戰鬥情報：凱文移動靈活，喜歡遠遠亂丟紙飛機。',
    acceptBP: 14,
    refuseBP: 6,
    acceptReply: '「老師果然有藝術鑑賞力！下週的讀書心得我也會請模型幫您寫更感動的！」',
    refuseReply: '「老師你不懂後現代主義！落伍！看我用考卷教你重新開機！」',
    enemy: { hp: 90, speed: 4.7, damage: 9, scale: 0.72, ai: 'student' },
    news: {
      accept: {
        stamp: '後現代滿分',
        headline: '【文壇奇蹟】「好的，以下為您生成」奪作文滿分 教師眼神已死',
        body: '該篇保留完整提示詞的奇文竟獲得滿分肯定，全班同學隨即集體購入進階訂閱方案。'
      },
      refuse: {
        stamp: '現場重寫',
        headline: '【教育現場】AI 作文遭老師物理除錯 學生含淚手寫兩千字檢討',
        body: '教師當場拆穿後現代藉口並啟動物理說服模式，凱文表示下次會記得刪掉第一行。'
      }
    }
  },
  {
    id: 'stu_tiktok',
    category: 'student',
    role: '學生',
    roleColor: '#2563eb',
    name: '妮妮（流量小網紅）',
    modelType: 'student',
    voicePitch: 510,
    dialogue:
      '「老師！我們剛把你的黑板擦掉畫成直播背景，等一下期中考請你假裝生氣拍桌大罵，幫我衝十萬點閱率，順便把段考延期到我剪完片好不好？」',
    requestMeta: '離譜指數：★★★☆☆｜答應血壓 +15%',
    dossier:
      '【機密調查】講台前已經偷偷架了三支補光燈，標題甚至先打好了：「震驚！老師在教室情緒失控全紀錄（最後有反轉）」。',
    dossierTip: '💡 戰鬥情報：妮妮動作快、會連發紙飛機干擾。',
    acceptBP: 15,
    refuseBP: 6,
    acceptReply: '「耶！老師記得鏡頭在左邊，等一下表情再浮誇一點喔！」',
    refuseReply: '「不配合拍片？！家人們快看直播，老師要對粉絲動手啦！」',
    enemy: { hp: 88, speed: 4.6, damage: 9, scale: 0.7, ai: 'student' },
    news: {
      accept: {
        stamp: '被迫出道',
        headline: '【爆紅】教師無奈配合演戲拍短片 意外成為校園迷因素材',
        body: '影片上線三小時突破百萬觀看，留言區全在問老師為什麼黑眼圈那麼重。'
      },
      refuse: {
        stamp: '直播中斷',
        headline: '【熱搜】教室直播衝點閱踢鐵板！老師真槍實彈展現物理教學',
        body: '本想拍假生氣片段的網紅學生意外收穫百分百真實教鞭體驗，直播間瞬間關閉。'
      }
    }
  },
  {
    id: 'stu_pet',
    category: 'student',
    role: '學生',
    roleColor: '#2563eb',
    name: '阿哲（生物課狂熱者）',
    modelType: 'student',
    voicePitch: 420,
    dialogue:
      '「老師！我抽屜裡養的三隻大閘蟹跟一隻變色龍跑出來了，現在好像爬進你的公事包裡面，你可以不要生氣順便幫牠們出飼料費嗎？」',
    requestMeta: '離譜指數：★★★☆☆｜答應血壓 +16%',
    dossier:
      '【機密調查】你的保溫杯旁剛才確實有一隻螃蟹橫著走過去。阿哲還打算下週把家裡的鴨子也帶來上音樂課。',
    dossierTip: '💡 戰鬥情報：阿哲會近身猛衝＋丟紙飛機。',
    acceptBP: 16,
    refuseBP: 6,
    acceptReply: '「謝謝老師！牠們叫大寶二寶三寶，記得下午要幫牠們換水喔！」',
    refuseReply: '「你竟然歧視我的寵物？！大寶二寶，跟我一起衝鋒！」',
    enemy: { hp: 96, speed: 4.4, damage: 10, scale: 0.73, ai: 'student' },
    news: {
      accept: {
        stamp: '公事包水族箱',
        headline: '【生態奇觀】教師公事包驚見大閘蟹橫行 竟還自掏腰包買飼料',
        body: '教室正式升格為野生動物園，自然科老師表示高度讚賞但拒絕接班。'
      },
      refuse: {
        stamp: '全員遣返',
        headline: '【快訊】非法校園水族箱遭老師抄除 學生抱著螃蟹狂奔回家',
        body: '經過一番激烈的物理溝通後，三隻大閘蟹與一隻變色龍皆已安全裝箱帶離校園。'
      }
    }
  },

  // ---------- 同事教師 (5 cases) ----------
  {
    id: 'col_tokyo',
    category: 'colleague',
    role: '同事教師',
    roleColor: '#0d9488',
    name: '陳老師（資深甩鍋王）',
    modelType: 'colleague',
    voicePitch: 310,
    dialogue:
      '「欸不好意思啦～我明天突然要去東京五天，這週 12 節課、午休顧班跟早自習導護都幫你排好了喔！鐘點費就不算了，回來請你喝超商美式，謝啦！」',
    requestMeta: '離譜指數：★★★★☆｜答應血壓 +18%',
    dossier:
      '【機密調查】機票早在半年前就訂好，而且已經在教師 LINE 群組公告「已與您愉快協調完成」。所謂的超商美式其實是買一送一即期兌換券。',
    dossierTip: '💡 戰鬥情報：陳老師會邊跑邊丟「代課單與考卷堆」，揮教鞭可以把考卷彈反砸回他臉上！',
    acceptBP: 18,
    refuseBP: 7,
    acceptReply: '「我就知道你最挺同事了！明早 7:15 校門口導護別遲到喔～掰！」',
    refuseReply: '「嘖，現在年輕老師怎麼這麼計較？不代課就吃我的考卷飛鏢吧！」',
    enemy: { hp: 135, speed: 4.2, damage: 12, scale: 0.76, ai: 'colleague' },
    news: {
      accept: {
        stamp: '血汗代課',
        headline: '【辦公室奇譚】熱血教師獨扛 12 節無償代課 同事開心打卡淺草寺',
        body: '陳老師在限動狂曬和牛燒肉照，而校內目擊者表示當事教師眼白已開始泛紅。'
      },
      refuse: {
        stamp: '退回代課單',
        headline: '【快訊】甩鍋代課踢鐵板！考卷滿天飛演變辦公室大亂鬥',
        body: '教師把飛來的代課單反手彈回對方臉上，陳老師最終含淚取消機票乖乖上課。'
      }
    }
  },
  {
    id: 'col_groupbuy',
    category: 'colleague',
    role: '同事教師',
    roleColor: '#0d9488',
    name: '王老師（團購主揪）',
    modelType: 'colleague',
    voicePitch: 360,
    dialogue:
      '「哎呀我們辦公室團購還差 18 盒冷凍大蒜麵包才免運，我直接先幫你填了 +18 喔！總共 4,500 元，順便下節課幫我顧一下班，我去校門口領貨！」',
    requestMeta: '離譜指數：★★★☆☆｜答應血壓 +17%',
    dossier:
      '【機密調查】王老師自己其實只買了半盒，免運贈品的那套陶瓷餐具已經寫好要寄到她自己家了。',
    dossierTip: '💡 戰鬥情報：會拉開距離狂丟「團購明細與考卷」，找機會衝近或彈反！',
    acceptBP: 17,
    refuseBP: 7,
    acceptReply: '「太棒了！記得冰箱借我冰一下，然後五分鐘內轉帳給我喔～」',
    refuseReply: '「居然害全辦公室流團？！沒有團隊精神！接我的免運傳單攻擊！」',
    enemy: { hp: 130, speed: 4.3, damage: 11, scale: 0.75, ai: 'colleague' },
    news: {
      accept: {
        stamp: '強迫免運',
        headline: '【辦公室經濟學】教師被迫吃下 18 盒蒜味麵包 全班上課瀰漫大蒜味',
        body: '靠著當事教師一人犧牲，辦公室順利省下 120 元運費，氣氛溫馨感人。'
      },
      refuse: {
        stamp: '團購流局',
        headline: '【頭條】強迫湊免運引爆衝突！冷凍麵包箱飛出辦公室窗外',
        body: '教師果斷拒絕 4,500 元強制消費並以教鞭終結團購霸權，辦公室財布得以保全。'
      }
    }
  },
  {
    id: 'col_grading',
    category: 'colleague',
    role: '同事教師',
    roleColor: '#0d9488',
    name: '林老師（手腕永遠扭到）',
    modelType: 'colleague',
    voicePitch: 295,
    dialogue:
      '「唉呦我剛拿粉筆的時候手腕好像又閃到了～這 240 張手寫申論題考卷明天要輸入成績，你批改速度最快了，順便幫我改完再輸入系統好不好？」',
    requestMeta: '離譜指數：★★★★☆｜答應血壓 +19%',
    dossier:
      '【機密調查】昨天傍晚才被學生目擊在羽球場猛力殺球連打三小時。而且這批考卷裡面有 40 張連題目都還沒印好。',
    dossierTip: '💡 戰鬥情報：林老師會高速閃躲並丟出成疊考卷，彈反超有效！',
    acceptBP: 19,
    refuseBP: 7,
    acceptReply: '「真的太感謝了！對了分數不要打太低，不然家長會打給我喔～我先回家冰敷！」',
    refuseReply: '「同事一場見死不救？！我手腕突然好了——看我用 240 張考卷淹沒你！」',
    enemy: { hp: 140, speed: 4.3, damage: 13, scale: 0.76, ai: 'colleague' },
    news: {
      accept: {
        stamp: '紅筆燃燒',
        headline: '【血淚】教師通宵代改 240 份申論題 隔日見同事生龍活虎打羽球',
        body: '當事教師耗盡三支紅筆水完成成績輸入，右手食指微微發抖。'
      },
      refuse: {
        stamp: '奇蹟痊癒',
        headline: '【醫學奇蹟】教鞭一揮！扭傷同事瞬間恢復殺球級活動力',
        body: '拒絕代改後雙方展開激烈切磋，林老師揮舞考卷虎虎生風，手腕問題不藥而癒。'
      }
    }
  },
  {
    id: 'col_ppt',
    category: 'colleague',
    role: '同事教師',
    roleColor: '#0d9488',
    name: '黃老師（電腦永遠壞掉）',
    modelType: 'colleague',
    voicePitch: 335,
    dialogue:
      '「那個～我對電腦真的有障礙啦！下週全市公開觀課的 60 頁動畫簡報、學習單跟剪輯影片，可以請你下班幫我全包嗎？反正你很年輕嘛！」',
    requestMeta: '離譜指數：★★★★☆｜答應血壓 +18%',
    dossier:
      '【機密調查】黃老師其實每天在辦公室熟練地用雙螢幕看盤下單、搶演唱會門票，唯獨遇到要做簡報就突然忘記滑鼠左鍵是哪一顆。',
    dossierTip: '💡 戰鬥情報：擅長游擊拉打與投擲考卷疊。',
    acceptBP: 18,
    refuseBP: 7,
    acceptReply: '「年輕人就是效率高！記得字體要炫一點、每頁都要有飛入動畫喔！」',
    refuseReply: '「一點都不敬老尊賢！看我用實體紙本講義砸醒你！」',
    enemy: { hp: 138, speed: 4.1, damage: 12, scale: 0.76, ai: 'colleague' },
    news: {
      accept: {
        stamp: '免費工具人',
        headline: '【公開觀課】資深師完美演示 60 頁炫酷簡報 全場不知幕後槍手已倒下',
        body: '觀課大獲好評，黃老師受訪時表示「這都是我熬夜心血結晶」。'
      },
      refuse: {
        stamp: '自學成才',
        headline: '【勵志】拒絕當工具人！物理溝通後資深師五分鐘學會 PowerPoint',
        body: '經過教鞭現場指導後，黃老師突然想起 Ctrl+C 與 Ctrl+V 的按法。'
      }
    }
  },
  {
    id: 'col_duty',
    category: 'colleague',
    role: '同事教師',
    roleColor: '#0d9488',
    name: '周老師（神隱大師）',
    modelType: 'colleague',
    voicePitch: 300,
    dialogue:
      '「欸我等等要帶我們家貓去做美甲，這學期的校外教學領隊、畢業旅行跟車還有班親會簡報就全部交給你兼任囉！感謝大恩大德！」',
    requestMeta: '離譜指數：★★★★☆｜答應血壓 +19%',
    dossier:
      '【機密調查】周老師這個月已經用「貓咪剪指甲」、「家裡盆栽心情不好」為由請同事代班了七次。',
    dossierTip: '💡 戰鬥情報：周老師跑位風騷，適合用 E 丟粉筆板擦打斷他！',
    acceptBP: 19,
    refuseBP: 7,
    acceptReply: '「太感人了！回來傳我們家橘貓的美甲照給你療癒一下喔！」',
    refuseReply: '「你竟然不愛小動物？！我要用考卷把你轟出教師辦公室！」',
    enemy: { hp: 142, speed: 4.4, damage: 12, scale: 0.76, ai: 'colleague' },
    news: {
      accept: {
        stamp: '全能代理',
        headline: '【奇談】一人身兼三班畢旅領隊 另一師安心陪愛貓做光療',
        body: '當事教師同時清點 90 名學生人數，差點把自己也點丟了。'
      },
      refuse: {
        stamp: '拒絕神隱',
        headline: '【快訊】貓咪美甲藉口破功！神隱同事遭教鞭攔截乖乖上遊覽車',
        body: '經過一場教室大追逐後，周老師終於親自接回班級業務。'
      }
    }
  },

  // ---------- 家長 (5 cases) ----------
  {
    id: 'par_line',
    category: 'parent',
    role: '恐龍家長',
    roleColor: '#db2777',
    name: '林媽媽（家長會副會長）',
    modelType: 'parent',
    voicePitch: 490,
    dialogue:
      '「老師！現在晚上 11 點 48 分，你居然整整 3 分鐘沒回我 LINE！還有我家寶貝段考 58 分一定是題目出太爛，立刻改成 95 分並換到冷氣正下方！」',
    requestMeta: '離譜指數：★★★★★｜答應血壓 +20%',
    dossier:
      '【機密調查】手機已經開好「爆料公社」草稿，快速撥號第一名是「服務處助理」。其實她自己也記錯兒子是 3 年 2 班還是 3 年 5 班。',
    dossierTip: '💡 戰鬥情報：會施放紅圈範圍技「LINE 轟炸音波」（按 Q 閃避！），並發射可彈反的「截圖投訴彈」！',
    acceptBP: 20,
    refuseBP: 8,
    acceptReply: '「這還差不多！記得每天早上六點也要拍照回報我家寶貝有沒有喝水喔！」',
    refuseReply: '「你竟然敢拒絕我？！你知道我老公認識誰嗎？吃我的 LINE 訊息轟炸！」',
    enemy: { hp: 165, speed: 4.1, damage: 14, scale: 0.78, ai: 'parent' },
    news: {
      accept: {
        stamp: '深夜客服',
        headline: '【24H 客服】教師凌晨秒回獲頒好人卡 隔日立刻被追加七項要求',
        body: '林媽媽在群組高度肯定配合度，教師桌上的提神飲料空瓶已堆成小塔。'
      },
      refuse: {
        stamp: '親師物理溝通',
        headline: '【爆紅】拒絕竄改成績！教師神級閃避破解「深夜 LINE 音波」',
        body: '面對投訴威脅，教師以紮實教鞭步法化解危機。林媽媽事後表示「老師教學非常扎實」。'
      }
    }
  },
  {
    id: 'par_lunch',
    category: 'parent',
    role: '恐龍家長',
    roleColor: '#db2777',
    name: '蔡爸爸（極致挑嘴爸）',
    modelType: 'parent',
    voicePitch: 270,
    dialogue:
      '「老師！營養午餐怎麼有青椒跟紅蘿蔔？我家兒子只吃去骨鮭魚跟有機嫩葉！以後每天中午請你親自幫他把便當裡的蔬菜一粒一粒挑乾淨再餵他！」',
    requestMeta: '離譜指數：★★★★☆｜答應血壓 +19%',
    dossier:
      '【機密調查】他兒子昨天放學才在校門口一口氣吞了兩份大辣鹽酥雞加珍奶，而且其實已經國中三年級了。',
    dossierTip: '💡 戰鬥情報：衝撞猛烈且會發射截圖投訴彈＋範圍音波！',
    acceptBP: 19,
    refuseBP: 8,
    acceptReply: '「很好！記得鮭魚刺要檢查三次，溫度維持在 42 度剛好喔！」',
    refuseReply: '「花錢繳午餐費還不幫忙挑菜？！我要打給教育局——先吃我一記名牌包！」',
    enemy: { hp: 170, speed: 4.0, damage: 14, scale: 0.8, ai: 'parent' },
    news: {
      accept: {
        stamp: '五星挑菜員',
        headline: '【溫馨？】教師午休化身米其林挑菜師 自己只能餓肚子吞胃藥',
        body: '當事教師耗時 35 分鐘用夾子清除所有青椒碎屑，精準度堪比顯微手術。'
      },
      refuse: {
        stamp: '均衡飲食',
        headline: '【快訊】拒當專屬挑菜僕人！物理溝通後家長改口支持多吃青菜',
        body: '經過教鞭現場說明營養學，蔡爸爸表示回家也會要求兒子把紅蘿蔔吃光。'
      }
    }
  },
  {
    id: 'par_seat',
    category: 'parent',
    role: '恐龍家長',
    roleColor: '#db2777',
    name: '謝太太（風水座次專家）',
    modelType: 'parent',
    voicePitch: 475,
    dialogue:
      '「老師！我請算命師算過，我家女兒今年文昌位在講台正中央！請你把全班桌子旋轉 37 度朝東南，然後把你的講台搬到走廊上課！」',
    requestMeta: '離譜指數：★★★★★｜答應血壓 +21%',
    dossier:
      '【機密調查】她背包裡甚至已經帶好羅盤跟三張紅紙，打算順便把黑板漆成招財金色。',
    dossierTip: '💡 戰鬥情報：紅圈「風水音波」範圍廣，記得按 Q 極限閃避！',
    acceptBP: 21,
    refuseBP: 8,
    acceptReply: '「哎呀老師真開明！那講台我現在就請搬家公司幫你抬去廁所門口喔！」',
    refuseReply: '「擋我女兒文昌運？！今天我就用名牌包幫你改改風水！」',
    enemy: { hp: 168, speed: 4.1, damage: 15, scale: 0.78, ai: 'parent' },
    news: {
      accept: {
        stamp: '走廊授課',
        headline: '【奇觀】配合家長改風水 全班斜坐 37 度、老師慘遭流放走廊上課',
        body: '由於角度過於奇特，半數學生看著窗外上課，教師則在走廊對著空氣講解微積分。'
      },
      refuse: {
        stamp: '科學至上',
        headline: '【震撼】羅盤對決教鞭！教師一擊粉碎走廊上課荒唐提案',
        body: '教室桌椅雖在激戰中飛得亂七八糟，但成功保住了講台的主權。'
      }
    }
  },
  {
    id: 'par_angel',
    category: 'parent',
    role: '恐龍家長',
    roleColor: '#db2777',
    name: '吳媽媽（我家小孩很乖）',
    modelType: 'parent',
    voicePitch: 505,
    dialogue:
      '「我們家寶貝在家連螞蟻都不敢踩，他在教室放沖天炮一定是被其他 30 個同學集體逼迫的！請你處罰全班其他同學，然後頒發勇氣獎狀給我家寶貝！」',
    requestMeta: '離譜指數：★★★★★｜答應血壓 +22%',
    dossier:
      '【機密調查】監視器清楚拍到她兒子自己拿打火機點燃整排沖天炮，旁邊 30 個同學全躲在桌子底下發抖。',
    dossierTip: '💡 戰鬥情報：攻勢猛烈，善用彈反將截圖投訴彈打回她身上！',
    acceptBP: 22,
    refuseBP: 8,
    acceptReply: '「對嘛！全班都該寫悔過書向我家寶貝道歉！獎狀記得要裱框喔！」',
    refuseReply: '「監視器一定是 AI 合成的！你針對我家小孩！我要在群組炎上你！」',
    enemy: { hp: 175, speed: 4.2, damage: 15, scale: 0.79, ai: 'parent' },
    news: {
      accept: {
        stamp: '黑白顛倒',
        headline: '【傻眼】放炮學生獲頒「勇氣獎狀」 全班 30 名受害者被迫寫悔過書',
        body: '教師雙眼失去高光地頒發獎狀，班上同學集體申請轉班。'
      },
      refuse: {
        stamp: '正義回歸',
        headline: '【快訊】「我家小孩很乖」神話破滅！教師以物理方式播放真相',
        body: '面對無理取鬧，教師以流暢連擊平息家長怒火，全班同學鼓掌叫好。'
      }
    }
  },
  {
    id: 'par_tutor',
    category: 'parent',
    role: '恐龍家長',
    roleColor: '#db2777',
    name: '趙先生（免費家教獵人）',
    modelType: 'parent',
    voicePitch: 255,
    dialogue:
      '「老師，補習班太貴了，我們決定退掉補習班！以後每週一到五晚上七點到十點，煩請老師免費到我家一對一輔導，順便幫我接送小孩上下學喔！」',
    requestMeta: '離譜指數：★★★★★｜答應血壓 +21%',
    dossier:
      '【機密調查】趙先生開著全新進口休旅車停在校門口，剛剛還在電話裡討論要買第三間投資套房。',
    dossierTip: '💡 戰鬥情報：衝撞與投訴音波兼具，注意紅圈閃避。',
    acceptBP: 21,
    refuseBP: 8,
    acceptReply: '「老師真有教育熱忱！記得油錢自理，我們家樓下不好停所以停遠一點走過來喔！」',
    refuseReply: '「當老師還計較下班時間？！看我用家長會的威嚴教訓你！」',
    enemy: { hp: 172, speed: 4.1, damage: 15, scale: 0.8, ai: 'parent' },
    news: {
      accept: {
        stamp: '免費司機',
        headline: '【奴性天花板】教師兼職免費家教與司機 連油錢都自掏腰包',
        body: '趙先生盛讚老師極具奉獻精神，並詢問週末是否能順便幫忙洗車。'
      },
      refuse: {
        stamp: '準時下班',
        headline: '【熱議】拒絕免費夜間家教！教師教鞭揮出勞工尊嚴',
        body: '一場精彩的教室交鋒後，趙先生默默重新撥通了補習班報名專線。'
      }
    }
  },

  // ---------- 主任 (5 cases) ----------
  {
    id: 'dir_eval',
    category: 'director',
    role: '教務主任',
    roleColor: '#7c3aed',
    name: '張主任（評鑑狂魔）',
    modelType: 'director',
    voicePitch: 245,
    dialogue:
      '「為了下週校務評鑑，請你今晚生出 50 頁全彩佐證報告，順便支援週六校慶預演和週日社區掃街——都沒有補休和鐘點費，這都是為了教育愛！」',
    requestMeta: '離譜指數：★★★★★｜答應血壓 +23%',
    dossier:
      '【機密調查】張主任本人連評鑑手冊封面都沒翻開過，卻已經在校長面前拍胸脯保證「今年拿特優，全靠基層老師相挺」。',
    dossierTip: '💡 戰鬥情報：主任攻擊強且會召喚「天降公文山」紅圈砸落！',
    acceptBP: 23,
    refuseBP: 9,
    acceptReply: '「太棒了！記得字體標楷體 12 級、照片要笑得自然喔，明早七點半放我桌上！」',
    refuseReply: '「沒有教育愛！不配合行政！看我用三百份未簽核公文把你活埋！」',
    enemy: { hp: 220, speed: 3.85, damage: 18, scale: 0.86, ai: 'director' },
    news: {
      accept: {
        stamp: '用愛發電',
        headline: '【感人】某師週末全勤無償支援評鑑 主任盛讚「奴性楷模」',
        body: '張主任在週會特別表揚該名教師無私奉獻，並順便宣布下個月加辦三場研習。'
      },
      refuse: {
        stamp: '評鑑延期',
        headline: '【大事】50 頁報告全變廢紙！教師正面痛擊評鑑狂魔主任',
        body: '教師正面拒絕無償加班並於教室內擊潰張主任，全校導師辦公室響起雷鳴掌聲。'
      }
    }
  },
  {
    id: 'dir_photo',
    category: 'director',
    role: '學務主任',
    roleColor: '#7c3aed',
    name: '劉主任（擺拍大師）',
    modelType: 'director',
    voicePitch: 230,
    dialogue:
      '「大太陽 38 度剛好光線最好！立刻帶全班去操場排隊擺出『快樂學習』愛心字樣讓我用空拍機拍兩小時，誰中暑倒下就扣你班級秩序分數！」',
    requestMeta: '離譜指數：★★★★★｜答應血壓 +22%',
    dossier:
      '【機密調查】劉主任自己坐在有 22 度冷氣的司令台室內吹電風扇遙控空拍機，桌上還放著大杯冰烏龍。',
    dossierTip: '💡 戰鬥情報：劉主任近戰傷害高，小心三連紅圈公文砸落！',
    acceptBP: 22,
    refuseBP: 9,
    acceptReply: '「讚啦！記得笑容要露八顆牙齒，空拍機沒電前誰都不准眨眼喔！」',
    refuseReply: '「抗命不配合宣導？！看我的擴音器超音速公文轟炸！」',
    enemy: { hp: 225, speed: 3.8, damage: 19, scale: 0.87, ai: 'director' },
    news: {
      accept: {
        stamp: '烈日擺拍',
        headline: '【校刊頭版】師生 38 度高溫排出巨型愛心 照片笑容極度僵硬',
        body: '劉主任滿意上傳官網，保健室當日下午因中暑人數過多宣告客滿。'
      },
      refuse: {
        stamp: '空拍墜機',
        headline: '【快訊】拒絕酷暑擺拍！教鞭精準擊落擺拍主任的宣傳美夢',
        body: '全班留在冷氣教室愉快自習，劉主任的空拍機慘遭粉筆頭擊中迫降。'
      }
    }
  },
  {
    id: 'dir_form',
    category: 'director',
    role: '總務主任',
    roleColor: '#7c3aed',
    name: '郭主任（報帳守門員）',
    modelType: 'director',
    voicePitch: 260,
    dialogue:
      '「你上個月自掏腰包買的 38 元粉筆收據退件！因為發票上沒寫清楚每一支粉筆的單獨重量與產地履歷，另外教室冷氣壞了請你自己募款修理！」',
    requestMeta: '離譜指數：★★★★★｜答應血壓 +22%',
    dossier:
      '【機密調查】總務處昨天剛火速核銷了主任辦公室那台六萬元全自動義式咖啡機，理由是「提升行政效能必需品」。',
    dossierTip: '💡 戰鬥情報：郭主任會狂砸公文紅圈＋發射退件公文飛鏢！',
    acceptBP: 22,
    refuseBP: 9,
    acceptReply: '「規矩就是規矩嘛！對了教室電風扇如果燒掉也要麻煩你自己帶一台來喔！」',
    refuseReply: '「竟敢質疑採購流程？！全部退件！用退件公文山壓扁你！」',
    enemy: { hp: 230, speed: 3.75, damage: 18, scale: 0.86, ai: 'director' },
    news: {
      accept: {
        stamp: '自費教學',
        headline: '【奇聞】38 元粉筆遭退件七次 教師被迫含淚自費修教室冷氣',
        body: '總務處宣布今年度省下巨額開支，並獲得行政效率紅花一枚。'
      },
      refuse: {
        stamp: '當場核銷',
        headline: '【大快人心】退件守門員遭物理說服 38 元粉筆費三秒內現金結清',
        body: '郭主任在見識教鞭威力後立刻拿出零用金結清，並火速叫冷氣師傅進校維修。'
      }
    }
  },
  {
    id: 'dir_meeting',
    category: 'director',
    role: '輔導主任',
    roleColor: '#7c3aed',
    name: '孫主任（開會成癮症）',
    modelType: 'director',
    voicePitch: 250,
    dialogue:
      '「我們為了討論『如何減少無意義會議以減輕老師負擔』，決定從今天起每天放學後加開兩小時檢討會議，請你負責做逐字稿跟準備會議茶點！」',
    requestMeta: '離譜指數：★★★★★｜答應血壓 +24%',
    dossier:
      '【機密調查】這已經是本週第六場「減量會議」，上次開了三小時唯一的結論是「下次會議提前半小時開始」。',
    dossierTip: '💡 戰鬥情報：血厚攻高，紅圈公文連發不可硬吃！',
    acceptBP: 24,
    refuseBP: 9,
    acceptReply: '「太好了！今天預計開到晚上八點半，茶點記得要有手工餅乾喔！」',
    refuseReply: '「不來開減量會議？那你就永遠留在教室裡聽我的會議簡報轟炸吧！」',
    enemy: { hp: 235, speed: 3.85, damage: 19, scale: 0.88, ai: 'director' },
    news: {
      accept: {
        stamp: '無盡會議',
        headline: '【諷刺】「減少會議討論會」連開三小時 教師累到在逐字稿上睡著',
        body: '會議最後通過決議：成立「會議減量籌備委員會」，每週再加開兩次會。'
      },
      refuse: {
        stamp: '宣布散會',
        headline: '【史詩】教師一棒敲碎會議麥克風 全校首度體驗五點準時散會',
        body: '經過極具建設性的物理討論後，孫主任宣布未來改用三行簡訊通知即可。'
      }
    }
  }
];

// =========================================================================
// MAIN STORY CAMPAIGN (Triggered when Blood Pressure hits 100%!)
// Strict Progression:
//   Wave 1: Swarm of Students (6)
//   Wave 2: Group of Teachers (4 - fewer than students)
//   Wave 3: Few Directors (2 - fewer than teachers, much stronger)
//   Wave 4: Swarm of Parents (6 - similar count to students)
//   Wave 5: Main Boss - Principal
//   Wave 6: Hidden Boss - Education Bureau Chief (教育局局長)
// =========================================================================
export const MAIN_STORY_WAVES = [
  {
    waveIndex: 0,
    stageLabel: '🔥 主線 1 / 6｜學生起義潮',
    role: '主線第 1 戰',
    roleColor: '#2563eb',
    speakerName: '睡神阿豪 ＆ 叛逆學生軍團（共 6 人）',
    modelType: 'student',
    voicePitch: 430,
    cutinSub: '血壓超標！主線全面引爆！',
    cutinMain: '第一戰：橫掃學生起義軍（6人）！',
    storyDialogue:
      '「哇哈哈！老師終於過勞暴走了！同學們趁現在——免寫作業、提早放學、全校煮麻辣鍋！六個人一起上，老師絕對打不贏！！」',
    storyMeta: '主線連戰 1/6｜敵方配置：6 名學生（人數眾多、速度快、紙飛機漫天飛！）',
    defeatQuote: '「你被六名學生用紙飛機與聯絡簿徹底淹沒，整間教室變成了網咖……」',
    isBoss: false,
    spawns: [
      { type: 'student', name: '阿豪（學生頭目）', hp: 95, speed: 4.5, damage: 9, scale: 0.75, ai: 'student', isMain: true },
      { type: 'studentMinion', name: '麻辣鍋小胖', hp: 72, speed: 4.1, damage: 8, scale: 0.72, ai: 'student' },
      { type: 'studentMinion', name: 'AI 作文凱文', hp: 65, speed: 4.6, damage: 8, scale: 0.68, ai: 'minion' },
      { type: 'studentMinion', name: '直播網紅妮妮', hp: 65, speed: 4.5, damage: 8, scale: 0.67, ai: 'student' },
      { type: 'studentMinion', name: '大閘蟹阿哲', hp: 70, speed: 4.3, damage: 8, scale: 0.7, ai: 'minion' },
      { type: 'studentMinion', name: '起鬨值日生', hp: 62, speed: 4.4, damage: 8, scale: 0.68, ai: 'minion' }
    ],
    news: {
      stamp: '鎮壓叛亂',
      headline: '【主線快報 1】暴走教師一打六橫掃叛逆學生團 全校瞬間鴉雀無聲',
      body: '六名帶頭起鬨的學生在寬闊教室內遭教鞭全面壓制，然而走廊遠方卻傳來一陣熟悉的咖啡杯與高跟鞋聲——辦公室甩鍋同事聯盟殺到了！',
      pollRefusePct: 93
    }
  },
  {
    waveIndex: 1,
    stageLabel: '🔥 主線 2 / 6｜甩鍋教師聯盟',
    role: '主線第 2 戰',
    roleColor: '#0d9488',
    speakerName: '陳老師 ＆ 甩鍋同事四人眾（共 4 人）',
    modelType: 'colleague',
    voicePitch: 310,
    cutinSub: '學生團全滅！第二波襲來！',
    cutinMain: '第二戰：擊潰甩鍋教師聯盟（4人）！',
    storyDialogue:
      '「喂喂喂！你把學生都打趴了，誰來幫我們代課、團購湊免運、改 240 張考卷啊？！各位同事別裝手扭到了，四個人聯手把他壓回辦公桌！！」',
    storyMeta: '主線連戰 2/6｜敵方配置：4 名同事教師（人數少於學生，但會遠程拉打狂丟考卷堆！）',
    defeatQuote: '「四名同事將整年份的代課單貼滿你全身，隨後一起訂了飛往東京的團體票……」',
    isBoss: false,
    spawns: [
      { type: 'colleague', name: '甩鍋王・陳老師', hp: 145, speed: 4.3, damage: 12, scale: 0.77, ai: 'colleague', isMain: true },
      { type: 'colleague', name: '團購主揪・王老師', hp: 125, speed: 4.2, damage: 11, scale: 0.74, ai: 'colleague' },
      { type: 'colleague', name: '扭傷王・林老師', hp: 130, speed: 4.2, damage: 12, scale: 0.75, ai: 'colleague' },
      { type: 'colleague', name: '簡報黑洞・黃老師', hp: 125, speed: 4.1, damage: 11, scale: 0.74, ai: 'colleague' }
    ],
    news: {
      stamp: '退件四連殺',
      headline: '【主線快報 2】代課考卷全數反彈！教師大破辦公室甩鍋四人眾',
      body: '四名試圖聯手推託業務的同事全數倒在漫天考卷之中。此時廣播突然刺耳響起——兩位校內最強行政巨頭正提著巨型評鑑公文夾大步逼近！',
      pollRefusePct: 95
    }
  },
  {
    waveIndex: 2,
    stageLabel: '🔥 主線 3 / 6｜行政雙巨頭',
    role: '主線第 3 戰',
    roleColor: '#7c3aed',
    speakerName: '教務張主任 ＆ 學務劉主任（菁英 2 人）',
    modelType: 'director',
    voicePitch: 235,
    cutinSub: '行政高層震怒！菁英壓境！',
    cutinMain: '第三戰：硬撼評鑑雙主任（2人高攻）！',
    storyDialogue:
      '「大膽！！連同事都敢反抗，眼裡還有沒有行政倫理？！我們兩人雖然人少，但每份公文都有五百頁的重量——立刻給我跪下寫 50 頁檢討報告！！」',
    storyMeta: '主線連戰 3/6｜敵方配置：2 名超強主任（人數更少，但血厚攻高＋雙重天降公文山轟炸！）',
    defeatQuote: '「你在雙主任的公文山與擴音器二重奏下失去意識，評鑑表格堆到了天花板……」',
    isBoss: true,
    spawns: [
      { type: 'director', name: '評鑑狂魔・張主任', hp: 280, speed: 4.0, damage: 21, scale: 0.88, ai: 'director', isMain: true },
      { type: 'director', name: '擺拍鐵腕・劉主任', hp: 265, speed: 4.1, damage: 21, scale: 0.88, ai: 'director' }
    ],
    news: {
      stamp: '行政瓦解',
      headline: '【主線快報 3】雙重公文山慘遭擊碎！教務學務雙主任聯手落敗',
      body: '兩位戰力爆表的行政主任竟仍不敵覺醒教鞭的連擊與彈反。然而這場大戰已被直播到班級 LINE 群組——校門口瞬間湧進一群怒氣沖沖的恐龍家長！',
      pollRefusePct: 96
    }
  },
  {
    waveIndex: 3,
    stageLabel: '🔥 主線 4 / 6｜家長群組炎上軍團',
    role: '主線第 4 戰',
    roleColor: '#db2777',
    speakerName: '林媽媽 ＆ 恐龍家長會大軍（共 6 人）',
    modelType: 'parent',
    voicePitch: 495,
    cutinSub: 'LINE 群組 999+ 未讀警報！',
    cutinMain: '第四戰：突圍恐龍家長大軍（6人）！',
    storyDialogue:
      '「姐妹們爸爸們衝啊！！就是這個不改 95 分、不挑青椒、不當免費司機還敢已讀不回的老師！六個人包圍他，手機錄影開最大、投訴音波全開！！」',
    storyMeta: '主線連戰 4/6｜敵方配置：6 名恐龍家長（與學生人數相約！小心滿地 LINE 音波紅圈與截圖彈雨！）',
    defeatQuote: '「六支手機同時開啟直播與 999 則 60 秒語音訊息，你的理智徹底當機……」',
    isBoss: false,
    spawns: [
      { type: 'parent', name: '副會長・林媽媽', hp: 135, speed: 4.2, damage: 14, scale: 0.8, ai: 'parent', isMain: true },
      { type: 'parent', name: '挑菜達人・蔡爸爸', hp: 110, speed: 4.0, damage: 13, scale: 0.78, ai: 'parent' },
      { type: 'parent', name: '風水大師・謝太太', hp: 105, speed: 4.1, damage: 13, scale: 0.76, ai: 'parent' },
      { type: 'parent', name: '很乖理論・吳媽媽', hp: 112, speed: 4.1, damage: 13, scale: 0.77, ai: 'parent' },
      { type: 'parent', name: '免費家教・趙先生', hp: 112, speed: 4.0, damage: 13, scale: 0.78, ai: 'parent' },
      { type: 'parent', name: '爆料公社主編媽', hp: 100, speed: 4.3, damage: 12, scale: 0.75, ai: 'parent' }
    ],
    news: {
      stamp: '群組靜音',
      headline: '【主線快報 4】一人單挑六名恐龍家長！名牌包與截圖彈全數退散',
      body: '面對鋪天蓋地的深夜 LINE 音波與名牌包合圍，教師以神乎其技的閃避與彈反殺出重圍！此時，教室大燈突然全暗，一道耀眼的黃金聚光燈打在門口——',
      pollRefusePct: 98
    }
  },
  {
    waveIndex: 4,
    stageLabel: '👑 主線 BOSS｜畫大餅宗師・王校長',
    role: '主線 BOSS',
    roleColor: '#d97706',
    speakerName: '王校長（AI 元宇宙標竿名校總舵主）',
    modelType: 'principal',
    voicePitch: 200,
    cutinSub: '全校最強戰力降臨！',
    cutinMain: '主線 BOSS：王校長參戰！！',
    storyDialogue:
      '「哼哼哼……從學生、同事、主任到家長都被你打趴了？但你忘了，這間學校是我畫出來的大餅！接招吧——三小時朝會致詞、錦鯉池神力與黃金標竿獎盃！！」',
    storyMeta: '主線 BOSS 戰｜攻略：善用 Q 躲開朝會致詞大紅圈與空頭支票雨，揮教鞭【彈反】黃金獎盃造成巨量破防傷害！',
    defeatQuote: '「你在長達五小時的『共體時艱』朝會演講中昏迷，醒來時已簽下元宇宙熱舞合約……」',
    isBoss: true,
    spawns: [
      {
        type: 'principal',
        name: '👑 主線 BOSS・王校長',
        hp: 460,
        speed: 4.15,
        damage: 22,
        scale: 0.96,
        ai: 'principal',
        isMain: true,
        summonAtHalf: { count: 2, type: 'adminMinion', name: '校長室隨扈', shout: '維護校譽！誰都不准打斷校長致詞！' }
      }
    ],
    news: {
      stamp: '大餅破滅',
      headline: '【震撼號外】黃金標竿獎盃遭一棒轟回！畫大餅校長正式倒台',
      body: '就在全校以為終於迎來準時下班的和平時刻，窗外突然傳來直升機螺旋槳的轟鳴聲！一紙金色急件破窗而入——隱藏最終魔王竟親自降臨校園！！',
      pollRefusePct: 99
    }
  },
  {
    waveIndex: 5,
    stageLabel: '⚡ 主線隱藏 BOSS｜教育局局長降臨',
    role: '隱藏 BOSS',
    roleColor: '#b91c1c',
    speakerName: '教育局・吳局長（最高視導評鑑主宰）',
    modelType: 'bureauChief',
    voicePitch: 155,
    cutinSub: '⚠️ 隱藏 BOSS 突入！最終決戰！',
    cutinMain: '教育局局長・親臨物理視導！！',
    storyDialogue:
      '「聽說這間學校有位老師連校長都敢物理說服？很好！本人身為教育局局長，現在正式對你啟動『全國終極無上限評鑑』——接下我九千九百九十九份紅印公文的制裁吧！！」',
    storyMeta: '隱藏最終決戰｜你的武器已完全覺醒為【黃金紅筆＆巨型三角板】！彈反局長的「最高退件官印」一舉改寫教育史！',
    defeatQuote: '「局長蓋下巨型『考績丙等』官印，你被漫天金色評鑑公文埋進歷史……」',
    isBoss: true,
    spawns: [
      {
        type: 'bureauChief',
        name: '⚡ 隱藏 BOSS・教育局吳局長',
        hp: 620,
        speed: 4.35,
        damage: 25,
        scale: 1.06,
        ai: 'bureauChief',
        isMain: true,
        summonAtHalf: { count: 2, type: 'adminMinion', name: '特派督學', shout: '【局長令】特派督學進場！立刻執行全面稽核！' }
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
