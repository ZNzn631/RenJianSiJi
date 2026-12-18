(function () {
  window.confirm = function () { return true; };
  // v3.16.1：模拟开关——render / 属性飘字 / 音效全部空转，只跑数值。
  // 放在最前面，保证任何一次 doAction 之前就已生效。
  window.IS_SIMULATION = true;
  if (typeof performance === 'object' && performance.now) { /* 计时用，保持原样 */ }

  /* ---------- 渲染打桩：让 doAction 的 DOM 开销归零（不改任何游戏逻辑） ---------- */
  function fakeEl() {
    return {
      hidden: false, textContent: '', innerHTML: '', value: '',
      style: {}, dataset: {}, children: [], scrollTop: 0, scrollHeight: 0, clientHeight: 0,
      classList: { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } },
      setAttribute: function () {}, removeAttribute: function () {}, getAttribute: function () { return null; },
      appendChild: function () {}, removeChild: function () {}, addEventListener: function () {},
      querySelectorAll: function () { return []; }, querySelector: function () { return null; },
      getBoundingClientRect: function () { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; },
      firstChild: null, lastChild: null
    };
  }
  var SHARED = fakeEl();
  var REAL_RESET = document.getElementById('btnReset');
  document.getElementById = function () { return SHARED; };

  var S = function () { return RJS.state; };
  var ACTS = RJS.actions.map(function (a) { return a.id; });
  var OUT = { random: [], smart: [], parent: [], parentLow: [] };

  var MOVE_CITY_ORDER = ['beijing', 'chengdu', 'changsha', 'hegang', 'county', 'normal'];   // 与 E_MOVE_DEST 选项顺序一致
  function cityMeta(id) {
    var arr = window.citiesData || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return { id: id, salaryFactor: 1, livingFactor: 1, houseFactor: 1, moodBonus: 0 };
  }
  // T-04：婚姻策略 —— 走真实「恋爱→求婚→结婚」事件链，绝不直接写 state.married。
  //   WANTS_MARRY=true 时选推进选项；false 时选拒绝选项。
  function marriagePick(ev, free) {
    // 要不要孩子：躺平者丁克（养不起娃，防婚后债务→离婚），其余备孕（冲幸福一生）
    if (ev.id === 'E_FAMILY_KID') {
      if (PERSONA === 'layabout') {
        if (free.indexOf(2) > -1) { RJS.simChoose(2); return true; }   // 丁克
      } else if (free.indexOf(0) > -1) { RJS.simChoose(0); return true; }   // 备孕
      return false;
    }
    // 婚姻危机：优先「再试一次」止损（love+25，coldMonths 清零），避免离婚
    if (ev.id === 'E_MARRIED_DIVORCE') {
      if (free.indexOf(1) > -1) { RJS.simChoose(1); return true; }
      return false;
    }
    if ((S().divorceCount || 0) > 0) return false;   // 离过婚不再主动追求，断掉 marry→divorce→remarry 死循环
    var m = {
      E_MARRY_URGE:    { y: [0],       n: [1] },   // 催婚：去见一面 / 推掉
      E_MARRY_SEEK:    { y: [0, 1],    n: [2] },   // 相亲：认真打扮(需2000)/穿平时的衣服 → 第二次见面
      E_MARRY_SECOND:  { y: [0, 1],    n: [2] },   // 第二次见面：继续联系(cha/eq≥35)/坦白 → startDating
      E_MARRY_WED:     { y: [1, 0],    n: [2] },   // 领证：两家人吃顿饭(3万)/风风光光(12万) → marryTo；再等等=不结
      LV_PROPOSE:      { y: [0, 1],    n: [2] },   // 求婚：单膝跪下/戒指(需8000) → E_LOVE_MARRY；没说出口=不结
      E_LOVE_MARRY:    { y: [2, 1, 0] },           // 修成正果：先领证(免费)/旅行(1.5万)/体面(4万) → marryTo
      E_LOVE_GROWN:    { y: [0],       n: [1] },   // 旧情复燃 → startDating
      E_LOVE_DATE_2:   { y: [0],       n: [1] },   // 深夜散步：牵 TA 的手 → startDating
      E_FIRST_LOVE:    { y: [0],       n: [1] },   // 初恋：表白 → E_LOVE_YES
      E_LOVE_YES:      { y: [0] },                 // 在一起了：认真对待
      E_U_LOVE:        { y: [0],       n: [1] },   // 大学恋爱：主动搭话 → E_U_LOVE_RESULT
      E_U_LOVE_RESULT: { y: [0] },                 // 后来：看看结果（可能 startDating）
      E_LOVE_MEET_WORK:   { y: [0], n: [1] },
      E_LOVE_MEET_PARTY:  { y: [0], n: [1] },
      E_LOVE_MEET_COFFEE: { y: [0], n: [1] },
      E_LOVE_MEET_APP:    { y: [0], n: [2] },
      E_LOVE_MEET_EX:     { y: [0], n: [1] },
      E_LOVE_DATE_1:      { y: [0], n: [1] },
      E_LOVE_ONLINE:      { y: [0], n: [2] },
      E_LOVE_OK:          { y: [0] },
      E_CAMPUS_LOVE:      { y: [0], n: [2] },
      E_LOVE_BETROTHAL:   { y: [0], n: [2] },   // 彩礼：自己掏钱补齐 → E_LOVE_MARRY
      E_LOVE_HOUSE:       { y: [0, 1], n: [2] }, // 买房：付首付/父母垫 → E_LOVE_BETROTHAL
      E_FAMILY_AFFAIR:    { y: [2, 1], n: [2, 1] } // 裂痕：冷静问清楚(eq≥60)/装作没看见，避免「摊牌」直接离婚
    }[ev.id];
    if (!m) return false;
    var order = WANTS_MARRY ? m.y : m.n;
    if (!order) return false;
    for (var i = 0; i < order.length; i++) {
      if (free.indexOf(order[i]) > -1) { RJS.simChoose(order[i]); return true; }
    }
    return false;
  }
  function chooseRandom() {
    var ev = RJS.simPendingEvent();
    if (!ev) return;
    var free = [];
    for (var i = 0; i < ev.options.length; i++) if (RJS.checkRequires(ev.options[i]).length === 0) free.push(i);
    if (!free.length) { RJS.simChoose(0); return; }
    var s = S();
    // v3.46：E_DIVORCE 的「离吧」是已知坏选项（扣 36 万却不真正离婚），Agent 永不选；避免 10% 作死把它当"最伤"
    if (ev.id === 'E_DIVORCE') {
      free = free.filter(function (i) { return ev.options[i].label.indexOf('离吧') === -1; });
      if (!free.length) free = [0];
    }
    if (marriagePick(ev, free)) return;   // T-04：婚姻策略优先，不受 10% 作死干扰
    // v3.31.1：搬家选城市 —— 按人设与状态理性选择，避免「永远选第一个=北京」的虹吸
    if (ev.id === 'E_MOVE_DEST') {
      var cBest = free[0], cBestScore = -Infinity;
      for (var ci = 0; ci < free.length; ci++) {
        var cityId = MOVE_CITY_ORDER[free[ci]] || 'normal';
        var meta = cityMeta(cityId);
        var lf = meta.livingFactor || 1, sf = meta.salaryFactor || 1, mb = meta.moodBonus || 0;
        var score = 0;
        if (PERSONA === 'layabout') {
          score = (1 - lf) * 100 + mb * 4 + Math.random() * 30;   // 躺平：去最低成本（鹤岗/县城），随机分散
        } else if (PERSONA === 'worker' && (s.sta < 40 || s.mood < 30)) {
          score = sf * 40 - lf * 15 + mb + Math.random() * 10;   // 打工人撑不住：逃离到工资不暴跌+成本降的城市（长沙/成都）
        } else {
          score = sf * 12 + mb;   // striver 与状态好的 worker 追工资
        }
        if (score > cBestScore) { cBestScore = score; cBest = free[ci]; }
      }
      RJS.simChoose(cBest);
      return;
    }
    // v3.42：专业绑定 —— 按人设选专业，避免「专业不对口」卡死职业路径
    if (ev.id === 'E_APPLY_MAJOR') {
      if (PERSONA === 'striver') {
        // 做题家：计算机（目标大厂程序员）优先，其次金融
        RJS.simChoose(free.indexOf(0) > -1 ? 0 : (free.indexOf(3) > -1 ? 3 : free[0]));
      } else if (PERSONA === 'worker') {
        // 打工人：师范（稳定）优先，其次计算机
        RJS.simChoose(free.indexOf(5) > -1 ? 5 : (free.indexOf(0) > -1 ? 0 : free[0]));
      } else {
        RJS.simChoose(free[Math.floor(Math.random() * free.length)]);
      }
      return;
    }
    // 10% 作死：偏要挑最「伤」的（硬扛疾病、冲动花大钱）
    if (Math.random() < 0.10) {
      var worst = free[0], worstScore = Infinity;
      for (var w = 0; w < free.length; w++) {
        var wfx = ev.options[free[w]].effects || {};
        var wSta = (typeof wfx.stamina === 'number') ? wfx.stamina : 0;
        var wHealth = (typeof wfx.health === 'number') ? wfx.health : 0;   // T-07：health 纳入打分
        var wMoney = (typeof wfx.money === 'number') ? wfx.money : 0;
        var wScore = (wSta + wHealth) * 1000 + Math.max(-500, wMoney);
        if (wScore < worstScore) { worstScore = wScore; worst = free[w]; }
      }
      RJS.simChoose(worst);
      return;
    }
    // 理性选择：① 优先回血；② 避开「单次扣款 > 现有现金一半」的冲动消费
    var best = free[0], bestScore = -Infinity;
    for (var j = 0; j < free.length; j++) {
      var fx = ev.options[free[j]].effects || {};
      var dSta = (typeof fx.stamina === 'number') ? fx.stamina : 0;
      var dHealth = (typeof fx.health === 'number') ? fx.health : 0;   // T-07：health 纳入打分（否则永远硬扛疾病）
      var dMoney = (typeof fx.money === 'number') ? fx.money : 0;
      if (dMoney < 0 && Math.abs(dMoney) > s.money * 0.5 && PERSONA !== 'striver') continue;   // 打工人/躺平不买掏空自己的大件；做题家敢买房
      var score = (dSta + dHealth) * 1000 + Math.max(-500, dMoney);
      if (score > bestScore) { bestScore = score; best = free[j]; }
    }
    RJS.simChoose(best);
  }
  function randomAction(sabotage) {
    var EXCLUDE = sabotage ? { moveCity: 1, skipMonth: 1 } : { resign: 1, buyStock: 1, moveCity: 1, skipMonth: 1 };
    for (var k = 0; k < 40; k++) {
      var id = ACTS[Math.floor(Math.random() * ACTS.length)];
      if (EXCLUDE[id]) continue;
      var act = RJS.actions.filter(function (a) { return a.id === id; })[0];
      if (act && RJS.checkRequires(act).length === 0) return id;
    }
    return 'rest';
  }
  function firstOk(order) {
    for (var i = 0; i < order.length; i++) {
      var a = RJS.actions.filter(function (x) { return x.id === order[i]; })[0];
      if (a && RJS.checkRequires(a).length === 0) return order[i];
    }
    return null;
  }
  // v3.39：找第一个达标的职位（求职中心统一入职，返回 '@职位名' 供 life() 识别）
  function firstJobOk(order) {
    for (var i = 0; i < order.length; i++) {
      if (RJS.jobOpeningOk && RJS.jobOpeningOk(order[i])) return '@' + order[i];
    }
    return null;
  }
  // v3.27：分层 Agent —— 模拟「社会的参差」。
  //   35% 内卷做题家：读书考大学 → 程序员 → 晋升 → 高收入
  //   35% 普通打工人：不卷学历 → 文员/骑手 → 精打细算
  //   30% 随性躺平者：长期零工 → 心情高但抗风险差
  // 之上叠加 10% 的随机「作死」（硬扛疾病 / 冲动投资 / 裸辞）。
  var PERSONA = 'worker';
  var WANTS_MARRY = true;   // T-04：本局是否有结婚意向（生活目标，非硬造已婚）
  function assignPersona() {
    var r = Math.random();
    if (r < 0.35) return 'striver';
    if (r < 0.70) return 'worker';
    return 'layabout';
  }
  function shouldMove(s) {
    if (s.age < 22 || s.money < 6000) return false;
    if (PERSONA === 'striver') return s.city !== 'beijing';                          // 做题家：追北京
    if (PERSONA === 'worker') {
      if (s.city === 'beijing') return (s.sta < 30 || s.mood < 20);   // 北京极端撑不住才逃（先休息恢复，别轻易逃离）
      return s.age < 30 && s.sta >= 60 && s.mood >= 50;   // 年轻时状态好 → 进京打工追工资
    }
    if (PERSONA === 'layabout') return (s.city === 'beijing' || s.city === 'normal') && (s.sta < 40 || s.mood < 30);   // 躺平者：大城市撑不住才逃
    return false;
  }
  function smartAction() {
    var s = S();
    if (Math.random() < 0.10) return randomAction(true);   // 随机作死：跳过理性决策
    if (shouldMove(s)) return 'moveCity';                   // v3.31.1：状态驱动的搬家决策（逃离北上广）

    if (s.mood < 12) return 'rest';

    // T-04：婚姻策略（真实路径：social 请客加好感 → propose 求婚；不直接写 s.married）
    if (WANTS_MARRY) {
      if (s.married) {
        // 维持感情：低频 + 有钱才请客（避免躺平者被 social 成本拖到破产→离婚）
        // 维持感情：做题家/打工人请客频繁（有工资），躺平者低频（防破产）
        if ((s.love || 0) < 40 && Math.random() < (PERSONA === 'layabout' ? 0.05 : 0.5) && firstOk(['social'])) return 'social';
      } else if ((s.divorceCount || 0) === 0) {
        if (s.loveState === 'dating') {
          if ((s.datingLove || 0) > 85 && s.money >= 10000 && firstOk(['propose'])) return 'propose';   // 好感够了就求婚
          if (Math.random() < 0.5 && firstOk(['social'])) return 'social';   // 请客，datingLove +5
        } else if (s.loveState === 'single' && s.age >= 22 && s.age <= 40) {
          if (Math.random() < 0.15 && firstOk(['social'])) return 'social';  // 偶尔社交，等相识/催婚事件
        }
      }
    }

    // v3.43：在校期间考证（先过四级；做题家再冲六级）
    var certs = s.certificates || [];
    var isStd = (s.edu === '本科' || s.edu === '专科') && s.age < 22;   // v3.44：恢复 edu+age 判定（与 isStudentNow 等价，但避开 grade 0 边界）
    if (isStd && certs.indexOf('cet4') === -1 && s.int >= 80) return '@cert:cet4';
    if (isStd && certs.indexOf('cet4') > -1 && certs.indexOf('cet6') === -1 && s.int >= 150 && PERSONA === 'striver') return '@cert:cet6';

    if (PERSONA === 'striver') {
      if (!s.salary) {
        if (s.age < 18 || ((s.edu === '本科' || s.edu === '专科') && s.age < 22)) return 'study';
        if (s.sta < 50) return 'rest';
        if (s.age >= 22) {
          var j = firstJobOk(['大厂程序员', '医生', '金融分析师', '律师', '普通程序员', '设计师']);
          if (j) return j;
        }
        return firstOk(['oddjob']) || 'rest';
      }
      if (s.sta < 40) return 'rest';
      if (firstOk(['promote'])) return 'promote';
      if (s.int < 280) return 'study';
      if (s.sta < 70) return 'train';
      return randomAction();
    }

    if (PERSONA === 'worker') {
      if (!s.salary) {
        if (s.age < 18) return 'rest';                        // 不卷学历
        if (s.sta < 50) return 'rest';
        if (s.age >= 22) {
          var j = firstJobOk(['普通文员', '外卖骑手', '厨师', '销售', '普通程序员']);
          if (j) return j;
        }
        return firstOk(['oddjob']) || 'rest';
      }
      if (s.sta < 40) return 'rest';
      if (s.money < 30000) return 'rest';                     // v3.45：work 已改为无业专属，在职改为休息（原 'work' 会永久置灰卡死）
      if (s.sta < 70) return 'train';
      return randomAction();
    }

    // layabout：心情优先，长期零工，偶尔接骑手活
    if (s.mood < 25) return 'rest';
    if (s.sta < 20) return 'rest';
    if (s.age >= 20 && s.sta >= 50 && Math.random() < 0.2) {
      var j = firstJobOk(['外卖骑手', '厨师']);
      if (j) return j;
    }
    return firstOk(['oddjob']) || 'rest';
  }

  var MARK_AGES = [16, 18, 22, 25, 30, 35, 40, 45, 50, 60, 70, 80];

  // v3.24：城市系统 —— 每局从 citiesData 均匀抽一个出生城市，供平衡模拟按城市分组
  var CITY_IDS = (window.citiesData || []).map(function (c) { return c.id; });
  if (!CITY_IDS.length) CITY_IDS = ['normal'];
  function pickCity() { return CITY_IDS[Math.floor(Math.random() * CITY_IDS.length)]; }

  // T-05：收入来源记账（22–30 岁窗口）。只记录，不改任何游戏逻辑。
  //   口径：salary 复用引擎自带发薪计量 window.__salaryGained（逐局清零，精确）；
  //   bonus 在跨年瞬间按「工资 × 工龄月数(1~3) × 城市工资系数」复算（与 yearlySettle 同式）；
  //   其余按行动/事件 ID 归类，core = 本步金钱变化 − 发薪 − 年终奖，保证各桶之和 = 窗口金钱净变化。
  var LEDGER = null;
  function ledgerReset() {
    LEDGER = {
      salary: 0, bonus: 0, overtime: 0, side: 0, stock: 0,
      eventIncome: 0, eventExpense: 0, other: 0,
      promoCount: 0, raiseSum: 0, entrySalary: 0
    };
    window.__salaryGained = 0;
  }
  function snapMoney() {
    var s = S();
    return {
      money: s.money, salary: s.salary, stockValue: s.stockValue || 0,
      y: s.y, m: s.m, age: s.age, totalWorkYears: s.totalWorkYears || 0,
      city: s.city || 'normal', sal: window.__salaryGained || 0
    };
  }
  function step(fn, id) {
    var before = snapMoney();
    fn();
    var after = snapMoney();
    var dmoney = after.money - before.money;
    var dsal = after.sal - before.sal;
    var win = before.age >= 22 && before.age < 31;   // 22–30 岁窗口（含 30，不含 31）

    // 入职月薪：全龄段取第一份工作（不受窗口限制）
    if (!LEDGER.entrySalary && after.salary > 0) LEDGER.entrySalary = after.salary;

    if (!win) return;

    // 晋升（窗口内，且月薪实际上升才算成功；promote 失败/跨月被裁不计数）
    if (id === 'promote' && after.salary > before.salary) {
      LEDGER.promoCount++;
      LEDGER.raiseSum += (after.salary - before.salary);
    }

    var bonus = 0;
    if (after.y !== before.y && before.salary > 0) {
      var mons = Math.max(1, Math.min(3, 1 + (after.totalWorkYears || 0) * 0.2));
      bonus = Math.round(after.salary * mons * cityMeta(after.city).salaryFactor);
    }
    var core = dmoney - dsal - bonus;
    LEDGER.salary += dsal;
    LEDGER.bonus += bonus;

    var isEv = id.indexOf('ev:') === 0;
    var p = isEv ? id.slice(3) : id;
    var fixed = null;
    if (p === 'buyStock') fixed = -10150;                                   // 本金 -10000 + 手续费 -150
    else if (p === 'sellStock') { var v = before.stockValue; fixed = v - Math.max(1, Math.round(v * 0.015)); }
    else if (p === 'freelanceCode') fixed = 500;
    else if (p === 'oddjob') fixed = 100;

    if (fixed !== null) {
      if (p === 'buyStock' || p === 'sellStock') LEDGER.stock += fixed; else LEDGER.side += fixed;
      LEDGER.other += (core - fixed);      // 残余 = 跨月生活费/房租等
    } else if (p === 'work') {
      LEDGER.overtime += core;             // 加班费随机（core 即行动自身收益，含偶发跨月污染）
    } else if (p === 'writeNovel') {
      LEDGER.side += core;                 // 稿费 200~1200
    } else if (isEv) {
      if (core >= 0) LEDGER.eventIncome += core; else LEDGER.eventExpense += core;
    } else {
      LEDGER.other += core;                // 生活费/房租/家庭/求职/考证等净变化（多为负）
    }
  }

  function life(opts) {
    opts = opts || {};
    REAL_RESET.click();
    var s = S();
    ledgerReset();
    s.city = pickCity();                     // v3.24：本局出生城市（在结算前指定，系数随之生效）
    PERSONA = assignPersona();               // v3.27：本局社会阶层人设
    WANTS_MARRY = Math.random() < (PERSONA === 'striver' ? 0.58 : PERSONA === 'worker' ? 0.78 : 0.38);   // T-04：结婚意向（striver 50-60 / worker 70-80 / layabout 30-40）
    if (opts.setup) opts.setup(s);
    var steps = 0, negMonths = 0, lastMonth = -1, marks = {}, salaryMarks = {}, healthMarks = {};
    while (!s.ended && s.age < 85 && steps < 60000) {
      var ev = RJS.simPendingEvent();
      if (ev) { step(function () { chooseRandom(); }, 'ev:' + (ev.id || '?')); steps++; continue; }
      if (s.pendingExam) { step(function () { RJS.simSettleExam(); }, 'exam'); steps++; continue; }
      var id = smartAction();                 // v3.25：所有平衡模拟统一用理性 Agent
      if (!id) { steps++; continue; }
      s.logs.length = 0;
      if (id.indexOf('@cert:') === 0) {
        step(function () { RJS.applyCert(id.slice(6)); }, 'cert');            // v3.43：@cert:cet4 → 考四级
      } else if (id.charAt(0) === '@') {
        step(function () { RJS.applyJobByName(id.slice(1)); }, 'job');        // v3.39：@职位名 → 直接入职
      } else {
        step(function () { RJS.doAction(id); }, id);
      }
      steps++;
      var mk = s.y * 12 + s.m;
      if (mk !== lastMonth) {
        lastMonth = mk;
        if (s.money < 0) negMonths++;
        for (var i = 0; i < MARK_AGES.length; i++) {
          if (s.age === MARK_AGES[i] && marks[MARK_AGES[i]] === undefined) {
            marks[MARK_AGES[i]] = Math.round(s.money);
            salaryMarks[MARK_AGES[i]] = s.salary || 0;
            healthMarks[MARK_AGES[i]] = Math.round(s.health);
          }
        }
      }
    }
    s.logs.length = 0;                       // 每局结束清一次日志，防止文本内存跨局累积
    window.IS_SIMULATION = true;             // 兜底：万一 reset 之后被人改过
    return {
      ending: s.endingId || 'ALIVE80+', age: s.age, money: Math.round(s.money),
      endingId: s.endingId || '',        // 真实结局（空 = 结算缺口）
      truncated: !s.ended,               // true = 撞步数上限，没跑完
      negMonths: negMonths, married: s.married, kids: s.kids, divorceCount: (s.divorceCount || 0), edu: s.edu, tier: s.schoolTier, school: s.school,
      city: s.city || 'normal',          // v3.24：记录本局城市，供按城市分组
      persona: PERSONA,                   // v3.27：记录本局阶层，供按阶层分组
      marks: marks, salaryMarks: salaryMarks, healthMarks: healthMarks, ledger: LEDGER, steps: steps
    };
  }

  // 局数可由外部注入（check_balance.js 用 --quick 跑 150 局做快速预检）
  var N_RANDOM = (typeof window.__SIM_N_RANDOM__ === 'number') ? window.__SIM_N_RANDOM__ : 500;
  var N_SMART = (typeof window.__SIM_N_SMART__ === 'number') ? window.__SIM_N_SMART__ : 60;
  var N_PARENT = (typeof window.__SIM_N_PARENT__ === 'number') ? window.__SIM_N_PARENT__ : 40;
  var N_PARENT_LOW = (typeof window.__SIM_N_PARENT_LOW__ === 'number') ? window.__SIM_N_PARENT_LOW__ : 30;
  var t0 = performance.now();
  for (var i = 0; i < N_RANDOM; i++) OUT.random.push(life({}));
  for (var j = 0; j < N_SMART; j++) OUT.smart.push(life({ smart: true }));
  for (var k = 0; k < N_PARENT; k++) OUT.parent.push(life({
    setup: function (s) {
      var now = s.y * 12 + s.m;
      s.age = 30; s.edu = '本科'; s.job = '部门主管'; s.salary = 8000;
      s.money = 50000; s.int = 110; s.sta = 70; s.mood = 70;
      s.married = true; s.spouse = '林晓'; s.love = 65; s.moodMax = 115;
      s.children = [
        { id: 'a', name: '大宝', sex: '女', bornAt: now - 36, birth: '顺产', int: 60, sta: 65, cha: 55, luck: 50, edu: '幼儿园', invest: '普通', relation: 60, alive: true, support: 0, supportDone: false, hasChild: false, lastGrow: now },
        { id: 'b', name: '二宝', sex: '男', bornAt: now - 6, birth: '顺产', int: 55, sta: 65, cha: 50, luck: 45, edu: '婴幼儿', invest: '普通', relation: 60, alive: true, support: 0, supportDone: false, hasChild: false, lastGrow: now }
      ];
      s.kids = 2; s.logs = [];
    }
  }));
  for (var m = 0; m < N_PARENT_LOW; m++) OUT.parentLow.push(life({
    setup: function (s) {
      var now = s.y * 12 + s.m;
      s.age = 30; s.edu = '本科'; s.job = '普通文员'; s.salary = 3000;
      s.money = 30000; s.int = 90; s.sta = 70; s.mood = 70;
      s.married = true; s.spouse = '林晓'; s.love = 65; s.moodMax = 115;
      s.children = [
        { id: 'a', name: '大宝', sex: '女', bornAt: now - 36, birth: '顺产', int: 60, sta: 65, cha: 55, luck: 50, edu: '幼儿园', invest: '普通', relation: 60, alive: true, support: 0, supportDone: false, hasChild: false, lastGrow: now },
        { id: 'b', name: '二宝', sex: '男', bornAt: now - 6, birth: '顺产', int: 55, sta: 65, cha: 50, luck: 45, edu: '婴幼儿', invest: '普通', relation: 60, alive: true, support: 0, supportDone: false, hasChild: false, lastGrow: now }
      ];
      s.kids = 2; s.logs = [];
    }
  }));

  var pre = document.createElement('pre');
  pre.textContent = '##SIM##' + JSON.stringify({ ms: Math.round(performance.now() - t0), data: OUT }) + '##END##';
  document.body.appendChild(pre);
})();
