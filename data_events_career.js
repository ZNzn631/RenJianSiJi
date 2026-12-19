  'use strict';

  /* ================= career 事件数据 ================= */
  var careerEvents = [
    {
      id: 'E_WORKPLACE_TRAP',
      title: '职场潜规则',
      description: '部门出了纰漏，主管把你叫进会议室：「这个锅你背一下，年终我给你补回来。」',
      weight: 8,
      priority: true,                             // 关键节点：必发
      requires: { onceEver: true, job: 'not_null', minAge: 18, maxAge: 30 },
      options: [
        {
          label: '配合背锅',
          effects: { mood: -16, money: 2000 },
          result: '「补偿」到账了，但你的名字挂在了通报里。'
        },
        {
          label: '当场拒绝',
          effects: { mood: 8, stamina: -2 },
          result: '会议室安静了三秒，主管笑着说「年轻人有想法」。',
          onChoose: function () {
            if (!(state.salary > 0)) return;
            if (layoffRoll() >= 0.35) return;
            doLayoff('拒绝了主管的锅');
          }
        },
        {
          label: '收集证据举报',
          effects: { mood: -4, stamina: -3, intelligence: 2 },
          result: '你把邮件和聊天记录都存了下来，交上去那天手一直在抖。',
          onChoose: function () {
            if (!(state.salary > 0)) return;
            if (layoffRoll() >= 0.55) return;
            doLayoff('举报后被穿小鞋');
          }
        }
      ]
    },
    {
      id: 'E_FIRST_SALARY',
      title: '第一笔工资',
      description: '工资到账了，短信弹出来的那一下，你在公司楼下的便利店站了很久。',
      weight: 3,
      priority: true,
      requires: { employed: true, minAge: 18, maxAge: 28, onceEver: true },
      options: [
        {
          label: '转一半给家里',
          effects: { mood: 8 },
          result: '妈妈在电话里说「你自己留着花」，声音有点抖。',
          onChoose: function () { var give = Math.max(100, Math.round((state.salary || 0) * 0.5)); state.money -= give; state.firstSalary = true; addLog('event', '你把 ' + give + ' 元转给了家里（月薪 ' + state.salary + ' 的一半）。'); }
        },
        {
          label: '给自己买点东西',
          effects: { mood: 6, stamina: 1 },
          result: '你买了双一直想要的鞋，走路都轻了两斤。',
          onChoose: function () { var spend = Math.max(100, Math.round((state.salary || 0) * 0.3)); state.money -= spend; state.firstSalary = true; addLog('event', '你花了 ' + spend + ' 元犒劳自己（月薪的 3 成）。'); }
        }
      ]
    },
    {
      id: 'E_JOB_FAIR',
      title: '招聘会',
      description: '体育馆里挤满了人，每张桌子后面都写着「本科以上」。',
      weight: 3,
      requires: { isStudent: false, unemployed: true, minAge: 18, maxAge: 26 },   // v3.7：在校生不投全职
      options: [
        { label: '挨个投简历', effects: { stamina: -4, intelligence: 3, mood: -4 }, result: '投出去二十份，收到两个面试电话。' },
        { label: '看了半圈就走了', effects: { mood: -6 }, result: '你在门口的长椅上坐了很久。' }
      ]
    },
    {
      id: 'E_TRAIN_SCAM',
      title: '培训班',
      description: '「包就业，不过退款。」宣传单上印着一排西装革履的学员照片。',
      weight: 2,
      requires: { onceEver: true, minAge: 18, maxAge: 26 },
      options: [
        { label: '交钱报名', requires: { money: { min: 3000 } }, effects: { money: -3000, intelligence: 10, mood: -6 }, result: '课程讲了三天基础，剩下的全是自习。' },
        { label: '去之前先查了查', effects: { intelligence: 2, mood: 2 }, result: '你在投诉平台上翻到四十条差评，转身走了。' }
      ]
    },
    {
      id: 'E_STARTUP',
      title: '创业邀约',
      description: '老同事拉你入伙：「这个项目稳赚，你出十万，占一成。」',
      weight: 3,
      requires: { onceEver: true, minAge: 34, maxAge: 55 },
      options: [
        {
          label: '投钱入伙 30 万',
          requires: { money: { min: 100000 } },
          effects: { money: -100000, mood: 8 },
          result: '你把攒了五年的钱转了过去，那天晚上睡得很香。',
          nextEventId: 'E_STARTUP_RESULT'
        },
        { label: '婉拒，还是老老实实上班', effects: { mood: -3, intelligence: 1 }, result: '你后来听说这个项目确实火过一阵。' }
      ]
    },
    {
      id: 'E_STARTUP_RESULT',
      title: '一年后',
      description: '公司注销了。老同事的电话停机，那十万块像从来没存在过。',
      weight: 1,
      chainOnly: true,
      options: [
        { label: '走法律程序追', effects: { money: 75000, mood: -12, stamina: -3 }, result: '两年后追回一部分，律师费花掉了大半。' },
        { label: '认了，当交学费', effects: { mood: -18, intelligence: 3 }, result: '你再也没参加过任何「稳赚不赔」的饭局。' }
      ]
    },
    {
      id: 'E_LAYOFF_WAVE',
      title: '裁员潮',
      description: '整个部门被叫进大会议室，PPT 上写着「组织架构优化」。',
      weight: 4,
      requires: { job: 'not_null', minAge: 36, maxAge: 58 },
      options: [
        {
          label: '主动申请调去边缘部门',
          effects: { mood: -8, intelligence: 1 },
          result: '你保住了工作，也保住了工资单上那个数字。'
        },
        {
          label: '什么都不做，硬扛',
          effects: { mood: -6 },
          result: '你把简历更新了一遍，然后等着名单公布。',
          onChoose: function () {
            if (!(state.salary > 0)) return;
            if (layoffRoll() >= 0.4) return;
            doLayoff('裁员潮');
          }
        }
      ]
    },
    {
      id: 'E_REEMP',
      title: '重新找工作',
      description: '面试官看了看你的年龄，把简历放到了一边：「我们这个岗位，更希望年轻一点的。」',
      weight: 4,
      requires: { unemployed: true, minAge: 22 },   // v2.9.1：被裁 / 辞职后（无收入）自然出现，不再挂死在链式里
      options: [
        { label: '接受降薪入职', effects: { money: 3000, mood: -10 }, result: '工资打了七折，你签了。' },
        { label: '先歇一阵，陪陪家里人', effects: { money: -1000, mood: 4, stamina: 3 }, result: '你第一次在工作日去了菜市场。' }
      ]
    },
    {
      id: 'E_CAREER_SWITCH',
      title: '转行',
      description: '夜里刷到一条视频：「四十五岁转行做 XX，年入五十万。」你看了三遍。',
      weight: 2,
      requires: { onceEver: true, minAge: 38, maxAge: 55 },
      options: [
        { label: '报班学新技能', requires: { money: { min: 30000 } }, effects: { money: -30000, intelligence: 15, mood: -6, stamina: -2 }, result: '你白天上班晚上上课，学了八个月。' },
        { label: '算了，安稳最要紧', effects: { mood: -4 }, result: '你把那条视频点了「不感兴趣」。' }
      ]
    },
    {
      id: 'B_BOSS_PROMISE',
      title: '老板画大饼',
      description: '老板拍着你的肩：「好好干，明年让你带团队。」去年他也是这么说的。',
      weight: 5,
      requires: { job: 'not_null', minAge: 22, maxAge: 58 },
      options: [
        { label: '信他一次，加把劲', effects: { mood: 3, stamina: -3, will: 2 }, result: '你又熬了三个通宵，饼还是那张饼。' },
        { label: '左耳进右耳出', effects: { mood: 1, eq: 2 }, result: '你笑着点头，心里盘算着简历。' }
      ]
    },
    {
      id: 'B_OVERWORK',
      title: '过劳预警',
      description: '体检单上「心律不齐」四个字，让你盯着看了很久。',
      weight: 4,
      requires: { job: 'not_null', minAge: 25, maxAge: 55 },
      options: [
        { label: '请假休息一周', effects: { money: -500, stamina: 8, mood: 4 }, result: '你在家躺了一周，才觉得自己还活着。' },
        { label: '硬扛，项目要紧', effects: { stamina: -8, mood: -6, money: 2000 }, result: '你靠咖啡撑过去，代价是下个月的胃药。' }
      ]
    },
    {
      id: 'B_COLLEAGUE_BLAME',
      title: '同事甩锅',
      description: '项目出了 bug，同事在会上轻描淡写：「这部分是小王负责的。」',
      weight: 5,
      requires: { job: 'not_null', minAge: 22, maxAge: 55 },
      options: [
        { label: '当场拿出证据', effects: { mood: -4, eq: 2, intelligence: 2 }, result: '你把提交记录一放，会议室安静了。' },
        { label: '忍了，记在心里', effects: { mood: -8, will: 2 }, result: '你学会了保存每一封邮件。' }
      ]
    },
    {
      id: 'B_OT_RACE',
      title: '加班内卷',
      description: '下班时间到了，没有一个人动。大家盯着屏幕，比谁更晚走。',
      weight: 5,
      requires: { job: 'not_null', minAge: 22, maxAge: 55 },
      options: [
        { label: '到点就走', effects: { mood: 4, stamina: 2, will: 1 }, result: '你拎包走人，背后有人小声议论。' },
        { label: '再坐一小时', effects: { mood: -3, stamina: -1 }, result: '你假装很忙，其实在刷手机。' }
      ]
    },
    {
      id: 'B_PERF_REVIEW',
      title: '绩效面谈',
      description: 'HR 把你叫进小房间，摊开一张评分表。',
      weight: 4,
      requires: { job: 'not_null', minAge: 22, maxAge: 55 },
      options: [
        { label: '据理力争', effects: { mood: -5, eq: 2, money: 2000 }, result: '你争取到了加薪，但也得罪了领导。' },
        { label: '点头称是', effects: { mood: -3 }, result: '评分表上的数字，比你想的还低。' }
      ]
    },
    {
      id: 'B_LAYOFF_CHAIN',
      title: '裁员名单',
      description: 'HR 拿着一叠纸走进来，念到你的名字时，你脑子嗡了一下。',
      weight: 4,
      requires: { job: 'not_null', minAge: 30, maxAge: 55, onceEver: true },
      options: [
        { label: '接受降薪留下', effects: { mood: -12 }, result: '你签了降薪协议，保住了工位。', onChoose: function () { state.salary = Math.round(state.salary * 0.7); addLog('sys', '【降薪】月薪降到 ' + state.salary + ' 元。'); } },
        { label: '拿赔偿走人', effects: { money: 60000, mood: -8 }, result: '你拿了 N+1，抱着纸箱走出大楼。', nextEventId: 'B_LAYOFF_CHAINB' }
      ]
    },
    {
      id: 'B_LAYOFF_CHAINB',
      title: '失业之后',
      description: '不用打卡的第一天，你反而在七点自然醒了。',
      weight: 1,
      chainOnly: true,
      options: [
        { label: '马上开始投简历', effects: { mood: -4, intelligence: 2 }, result: '你刷招聘软件刷到凌晨。' },
        { label: '先歇一个月', effects: { mood: 4, stamina: 3, money: -2000 }, result: '你去了趟海边，把手机调成静音。' }
      ]
    },
    {
      id: 'B_HEADHUNTER',
      title: '猎头挖角',
      description: '猎头打来电话：「有个机会，比你现在多 30%，考虑吗？」',
      weight: 3,
      requires: { job: 'not_null', minAge: 25, maxAge: 50, onceEver: true },
      options: [
        { label: '去面试试试', effects: { mood: 4, intelligence: 2 }, result: '三轮面试后，对方给了 offer。' },
        { label: '婉拒，先稳住', effects: { mood: -1 }, result: '你挂了电话，把猎头拉进了通讯录。' }
      ]
    },
    {
      id: 'B_OFFICE_POLITICS',
      title: '站队风波',
      description: '两个领导明争暗斗，都来探你的口风。',
      weight: 3,
      requires: { job: 'not_null', minAge: 25, maxAge: 55 },
      options: [
        { label: '装傻充愣', effects: { eq: 2, mood: -1 }, result: '你学会了「我不知道，我马上去查」。' },
        { label: '站看起来会赢的那边', effects: { mood: -4, will: -2 }, result: '你赌错了，接下来半年都不好过。' }
      ]
    },
    {
      id: 'B_BONUS',
      title: '意外的奖金',
      description: '财务发来消息：这个季度项目超额，给你批了一笔奖金。',
      weight: 3,
      requires: { job: 'not_null', minAge: 22, maxAge: 58, onceEver: true },
      options: [
        { label: '存起来', effects: { money: 15000, mood: 5 }, result: '你看着余额，踏实了不少。' },
        { label: '请同事吃饭', effects: { money: 5000, mood: 8, cha: 3 }, result: '一顿饭，把不少关系都捂热了。' }
      ]
    },
    {
      id: 'D_STOCK_UP',
      title: '股票大涨',
      description: '你随手买的几只股票，今天涨了 8%。',
      weight: 3,
      requires: { minAge: 22, maxAge: 60, money: { min: 10000 } },
      options: [
        { label: '见好就收', effects: { money: 15000, mood: 8 }, result: '你卖了，落袋为安。' },
        { label: '再拿拿看', effects: { mood: 4, will: 1 }, result: '你盯着 K 线，心跳跟着起伏。' }
      ]
    },
    {
      id: 'D_STOCK_DOWN',
      title: '股票大跌',
      description: '今天开盘就是一路绿，你的持仓缩水了两成。',
      weight: 3,
      requires: { minAge: 22, maxAge: 60, money: { min: 10000 } },
      options: [
        { label: '割肉止损', effects: { money: -10000, mood: -10 }, result: '你卖出去了，心像被剜了一块。' },
        { label: '死扛等反弹', effects: { mood: -6 }, result: '你关掉软件，假装什么都没发生。' }
      ]
    },
    {
      id: 'E_LAYOFF_N1',
      title: 'N+1 的诱惑',
      description: 'HR 把你叫进会议室，桌上摊着一份「协商解除协议」：签了，拿 N+1；不签，下个月优化名单上见。',
      weight: 5,
      priority: true,
      requires: { onceEver: true, job: 'not_null', minAge: 35, maxAge: 55 },
      options: [
        {
          label: '签了，拿钱走人',
          effects: { mood: -8, stamina: -2 },
          result: '你签了字，抱着纸箱走出大楼，阳光有点刺眼。',
          onChoose: function () {
            state.money += 60000;
            doLayoff('拿了 N+1 主动离职');
            addLog('event', '【N+1】赔偿金到账，你正式失业，但至少还有一笔钱。');
          }
        },
        {
          label: '降薪苟活',
          effects: { mood: -14, stamina: -3 },
          result: '你签了降薪协议，保住了工位，也保住了房贷。',
          onChoose: function () {
            if (state.salary > 0) state.salary = Math.round(state.salary * 0.7);
            addLog('sys', '【降薪】月薪降到 ' + state.salary + ' 元，但饭碗保住了。');
          }
        }
      ]
    },
    {
      id: 'E_MENTOR_NEWBIE',
      title: '带新人',
      description: '老板把一个刚毕业的年轻人塞到你手里：「你经验足，带带他。」你看着他眼里的光，想起十年前的自己。',
      weight: 4,
      requires: { onceEver: true, job: 'not_null', minAge: 35, maxAge: 55 },
      options: [
        {
          label: '倾囊相授',
          effects: { mood: -4, intelligence: 3, will: 2 },
          result: '你把自己十年的经验都倒给了他，他学得很快。',
          onChoose: function () {
            if (eventRoll() < 0.25 && state.salary > 0) {
              doLayoff('被自己带的徒弟顶替');
              addLog('danger', '【被替代】公司觉得新人更便宜，你被优化了。');
            } else {
              addLog('sys', '【带新人】你多了一个徒弟，也多了一份被替代的风险。');
            }
          }
        },
        {
          label: '留一手，只教皮毛',
          effects: { mood: 3, eq: -2, will: -2 },
          result: '你教了些无关痛痒的东西，他连门都没摸到。',
          onChoose: function () {
            addLog('sys', '【留一手】你保住了位置，但老板对你的评价打了折扣。');
          }
        }
      ]
    },
    {
      id: 'E_JOB_BIGCO_P0',
      title: '半夜的 P0',
      description: '凌晨一点四十，告警电话把你从床上掀起来。核心接口全线超时，老板在群里连发九条消息，每条都 @你。',
      weight: 7,
      requires: { job: '大厂程序员', minAge: 22 },
      options: [
        {
          label: '通宵定位，天亮前把窟窿堵上',
          effects: { intelligence: 5, stamina: -10, money: 2000 },
          result: '四点半恢复。你在工位上眯了两小时，九点照常开会，会上没人提你的名字。',
          onChoose: function () {
            addLog('event', '【P0】值班补贴 2000 已到账（凌晨四点的打车费另报）。');
          }
        },
        {
          label: '甩锅给测试，先在群里把话说清楚',
          effects: { eq: -5, mood: -10 },
          result: '你在群里列了三条时间线，字字都对。第二天测试组没人跟你说话。'
        }
      ]
    },
    {
      id: 'E_JOB_BIGCO_NODULE',
      title: '体检报告的结节',
      description: '公司体检加了两项。报告上甲状腺那栏写着「结节，建议复查」，而镜子里那撮头发已经盖不住头顶。',
      weight: 6,
      requires: { job: '大厂程序员', minAge: 22 },
      options: [
        {
          label: '花钱做手术和理疗',
          effects: { money: -20000, stamina: 10 },
          result: '微创，三天出院。病理是良性。你把报告拍照发给了家里，说「没事，就是切了个包」。',
          onChoose: function () {
            state.sta = Math.min(100, state.sta + 5);
            clampStats();
            addLog('event', '【健康】手术后你请了两周假，这是三年来第一次连续休息这么久。');
          }
        },
        {
          label: '顺其自然，先买顶假发',
          effects: { money: -1000, mood: -5 },
          result: '假发很自然，同事说「你最近气色不错」。只有你知道那是三十七块钱一顶的护理液在撑着。'
        }
      ]
    },
    {
      id: 'E_JOB_BIGCO_35',
      title: '35 岁的毕业通知',
      description: 'HR 把你叫进小会议室，桌上放着一份 N+1 协议，纸角压得很平。她说「不是你的问题」。窗外是这栋楼最好的景色。',
      weight: 8,
      requires: { job: '大厂程序员', minAge: 35, onceEver: true },
      options: [
        {
          label: '拿钱走人，去大理住两个月',
          effects: { mood: 20 },
          result: '签字那天你走得很慢。第二天买了张单程票，在大理住下，第一次在早上七点自然醒。',
          onChoose: function () {
            var pack = Math.max(0, Math.round((state.salary || 0) * 1.5)) + 50000;
            state.money += pack;
            doLayoff('N+1 协议');
            state.mood = Math.min(moodMaxOf(), state.mood + 10);
            clampStats();
            addLog('event', '【离职】N+1 到手 ' + pack + ' 元（含补偿与年假折算），你正式失业了。');
          }
        },
        {
          label: '接受降薪 30%，留下来',
          effects: { mood: -20, will: 3 },
          result: '协议换成了另一份。工位从窗边挪到过道，你的名字从项目群里消失了。',
          onChoose: function () {
            var prevJob = (CAREER[state.job] || {}).prev;
            state.salary = Math.max(3000, Math.round((state.salary || 0) * 0.7));
            if (prevJob) state.job = prevJob;
            state.currentPositionYears = 0;
            markJobChange();
            addLog('danger', '【降薪】月薪降到 ' + state.salary + ' 元，职级退回「'
              + (state.job === '大厂程序员' ? '原岗（无处可退）' : state.job) + '」。');
          },
          nextEventId: 'E_JOB_BIGCO_EDGE'
        }
      ]
    },
    {
      id: 'E_JOB_BIGCO_HEART',
      title: '猝死边缘',
      description: '连续两周凌晨两点下班。这天你刚坐下，胸口像被一只手攥住，眼前一阵一阵发白，右手还搭在键盘上。',
      weight: 6,
      requires: { job: '大厂程序员', minAge: 22 },
      options: [
        {
          label: '立刻叫车去医院',
          effects: { money: -5000, stamina: 5 },
          result: '急诊做了心电图，医生说「再晚来一点就不好说」。你躺在观察室的床上，第一次觉得天花板很白。',
          nextEventId: 'E_JOB_BIGCO_STENT'
        },
        {
          label: '含两颗救心丸，先把这段敲完',
          effects: { mood: -10 },
          result: '你把药压在舌下，盯着屏幕上滚动的日志。手在抖，代码还在跑。',
          onChoose: function () {
            if (rnd(100) < 70) {
              addLog('danger', '【猝死】这口气没能缓过来。');
              endLife('health');
            } else {
              state.sta = Math.max(0, state.sta - 12);
              state.mood = Math.max(0, state.mood - 10);
              clampStats();
              addLog('danger', '【警告】你熬过了这一夜，但身体已经记账了（体质 −12）。');
            }
          }
        }
      ]
    },
    {
      id: 'E_JOB_BIGCO_EDGE',
      title: '边缘化',
      description: '留下来的第一个月，你被移出了三个项目群。新来的组长比你小六岁，安排你「把历史文档整理一下」。周报要写，会要开，活儿没有了。',
      weight: 1,
      chainOnly: true,
      requires: { job: '大厂程序员', minAge: 22 },
      options: [
        {
          label: '一边整理文档，一边偷偷面试',
          effects: { mood: -6, intelligence: 3, eq: 3 },
          result: '午休时间你在消防通道里接了三场电话面试，信号不好，但对方说「下周聊」。'
        },
        {
          label: '把冷板凳坐穿，等一个机会',
          effects: { mood: -18, will: 4 },
          result: '你每天准时到，准时走，工位很干净。第三个月，连周报都没人找你要了。'
        },
        {
          label: '主动提离职，把话说得体面',
          effects: { mood: -8, will: 3 },
          result: '你说「想换个环境」。组长点点头，说「理解」，然后签了字。',
          onChoose: function () {
            doLayoff('主动离职');
            addLog('event', '【离职】你自己走的，没有补偿，但也没有再等。');
          }
        }
      ]
    },
    {
      id: 'E_JOB_BIGCO_STENT',
      title: '一根支架',
      description: '造影做完了，医生说血管堵了七成，建议放支架。你问了价格，又问了「能不能先吃药看看」。',
      weight: 1,
      chainOnly: true,
      requires: { job: '大厂程序员', minAge: 22 },
      options: [
        {
          label: '放，钱可以再挣',
          effects: { money: -60000, stamina: 12, mood: 4 },
          result: '手术四十分钟。醒来时你第一件事是摸手机，看见 47 条未读，一条也没回。',
          onChoose: function () {
            state.sta = Math.min(100, state.sta + 8);
            clampStats();
            addLog('event', '【手术】医保报完自付 6 万。医生说以后别熬夜了，你答应了。');
          }
        },
        {
          label: '先吃药控制，回去继续上班',
          effects: { stamina: -6, mood: -8, money: -3000 },
          result: '药盒一天三次，你常常在下午那顿忘记。加班的时候，胸口还是会紧一下。'
        }
      ]
    },
    {
      id: 'E_JOB_TEACHER_PARENT',
      title: '熊家长',
      description: '学生在走廊自己跑摔了，膝盖蹭破。第二天家长堵在办公室门口，说你推了孩子，要求学校给个说法。',
      weight: 7,
      requires: { job: '人民教师', minAge: 22 },
      options: [
        {
          label: '硬刚到底，调监控',
          effects: { will: 5, mood: -15 },
          result: '监控放了三遍，家长没道歉，走的时候摔了门。校长在会上说「以后注意方式方法」。'
        },
        {
          label: '赔礼道歉，息事宁人',
          effects: { money: -2000, mood: -10 },
          result: '你买了水果上门，说了七次对不起。走出小区时天已经黑了，你在路边站了一会儿。'
        }
      ]
    },
    {
      id: 'E_JOB_TEACHER_GIFT',
      title: '教师节的购物卡',
      description: '放学后，一个家长把你拉到楼梯拐角，往你手里塞了张卡，说「一点心意，孩子还得靠您多照顾」。卡面是五千。',
      weight: 6,
      requires: { job: '人民教师', minAge: 22 },
      options: [
        {
          label: '严词拒绝，把卡塞回去',
          effects: { will: 10, cha: 5 },
          result: '你说「这个我不能收」，说得很大声。第二天那孩子在班里被调到了第一排——不是你的意思。'
        },
        {
          label: '收下，反正没人知道',
          effects: { money: 5000, will: -10 },
          result: '卡进了抽屉最里层。之后再看见那个家长，你总是先笑。'
        }
      ]
    },
    {
      id: 'E_JOB_TEACHER_TITLE',
      title: '职称评定',
      description: '高级职称的名额只有一个，材料要装订成册。你连着一个月熬到十二点，教案摞起来比教案本还高。',
      weight: 6,
      requires: { job: '人民教师', minAge: 22, onceEver: true },
      options: [
        {
          label: '找人打点一下关系',
          effects: { money: -15000, mood: -4 },
          result: '饭局上你敬了七杯酒，说了一晚上「以后还要多请教」。',
          onChoose: function () {
            state.salary = (state.salary || 0) + 2000;
            addLog('event', '【职称】材料送审通过，月薪上调 2000（现行 ' + state.salary + ' 元）。');
          },
          nextEventId: 'E_JOB_TEACHER_TITLE_B'
        },
        {
          label: '凭实力硬卷，材料自己写到天亮',
          effects: { intelligence: -5, stamina: -10 },
          result: '你交上去的册子最厚。公示那天，名字不在上面。'
        }
      ]
    },
    {
      id: 'E_JOB_TEACHER_TITLE_B',
      title: '公示期',
      description: '职称名单公示七天，你的名字在第三个。第五天，教育局收到一封匿名举报信，说你「材料造假」。',
      weight: 1,
      chainOnly: true,
      requires: { job: '人民教师', minAge: 22 },
      options: [
        {
          label: '把每一页原件都翻出来对',
          effects: { will: 5, mood: -8, intelligence: 2 },
          result: '查了三天，全部对得上。举报信没有署名，事情就这么过去了，但你知道是谁。'
        },
        {
          label: '主动撤回，明年再报',
          effects: { mood: -12, money: -3000 },
          result: '撤回申请那张表，你填得比教案还工整。'
        }
      ]
    },
    {
      id: 'E_JOB_TEACHER_STUDENT',
      title: '叛逆期的课代表',
      description: '你带了三年的课代表，这周逃了两节课，作业本上是别人的字。走廊尽头，你看见 TA 和一个高年级的学生站在一起。',
      weight: 6,
      requires: { job: '人民教师', minAge: 22 },
      options: [
        {
          label: '叫家长，当着办公室批评',
          effects: { eq: -5, mood: -4 },
          result: '孩子站在办公室中间，一句话没说。第二天，课代表的职务被撤了，作业本再也没交过。'
        },
        {
          label: '放学后单独聊聊，像朋友那样',
          effects: { eq: 10, mood: 10 },
          result: '你们在操场边坐了一小时。TA 说了很多，你大多时候只是听着。'
        }
      ]
    },
    {
      id: 'E_JOB_RIDER_RAIN',
      title: '暴雨天的超时',
      description: '雨大到看不清路。前面路口的红灯还有 90 秒，手机上的订单只剩 2 分钟，超时罚 20，差评扣 100。',
      weight: 7,
      requires: { job: '外卖骑手', minAge: 22 },
      options: [
        {
          label: '闯过去，逆行抄近道',
          effects: { stamina: -5, money: 200 },
          result: '你贴着护栏冲过去，一辆货车在身后按了很长的喇叭，雨水灌进领口。',
          nextEventId: 'E_JOB_RIDER_NEAR'
        },
        {
          label: '原地等绿灯，认罚',
          effects: { money: -100, mood: -5 },
          result: '订单超时四分钟。你在雨里给顾客打了三个电话，第三个被挂断。'
        }
      ]
    },
    {
      id: 'E_JOB_RIDER_NEAR',
      title: '擦肩',
      description: '拐弯的一瞬间，一辆右转的车贴着你过去，后视镜刮到你的手肘。你连人带车歪在路边，餐盒没洒。',
      weight: 1,
      chainOnly: true,
      requires: { job: '外卖骑手', minAge: 22 },
      options: [
        {
          label: '扶起车，先把这单送了',
          effects: { stamina: -6, mood: -8, money: 50 },
          result: '手肘渗着血，你把餐递到门口，顾客说「怎么这么慢」。'
        },
        {
          label: '坐在马路牙子上抽根烟',
          effects: { stamina: -2, mood: 4, will: 2 },
          result: '雨小了。你坐了十分钟，第一次觉得这条街这么宽。'
        },
        {
          label: '报警，走保险流程',
          effects: { money: -300, mood: -3, eq: 2 },
          result: '交警来了，做了笔录。保险赔了修车钱，误工费没有。'
        }
      ]
    },
    {
      id: 'E_JOB_RIDER_GUARD',
      title: '高档小区的保安',
      description: '保安拦在门口，说「外卖不许进」。顾客在电话里骂你，骂到你听见背景音里有人在笑。',
      weight: 6,
      requires: { job: '外卖骑手', minAge: 22 },
      options: [
        {
          label: '忍下来，隔着栏杆鞠躬道歉',
          effects: { mood: -15 },
          result: '你把餐放在岗亭外的台阶上，对着电话说了三遍对不起。单子还是被打了差评。'
        },
        {
          label: '和保安吵起来，最后动了手',
          effects: { stamina: -10, money: -500, mood: -20 },
          result: '两人被拉到物业办公室。你赔了五百块，站长来接你，一路上没说话。',
          onChoose: function () {
            addLog('danger', '【冲突】派出所做了笔录，没有拘留，但你的名字进了这个小区的黑名单。');
          }
        }
      ]
    },
    {
      id: 'E_JOB_RIDER_BATTERY',
      title: '电瓶被偷了',
      description: '下楼的时候，车还在，电瓶没了。锁挂在踏板上，被剪断的截面很新。这辆车是你分期买的，还差四期。',
      weight: 6,
      requires: { job: '外卖骑手', minAge: 22 },
      options: [
        {
          label: '报警，等消息',
          effects: { money: -3000, mood: -6 },
          result: '警察做了笔录，说「有消息通知你」。你等了三个月，接到过一个回访电话。'
        },
        {
          label: '咬牙花三千买个新的，今天还得跑',
          effects: { money: -3000, mood: -10 },
          result: '新电瓶装上，你当天跑到了晚上十一点，把这一天补回来一半。'
        }
      ]
    },
    {
      id: 'E_JOB_RIDER_WALLET',
      title: '捡到的包',
      description: '送餐路上，一个黑色手包躺在绿化带边上。拉开一条缝，里面是一沓现金，目测一万多，还有身份证和几张卡。',
      weight: 5,
      requires: { job: '外卖骑手', minAge: 22 },
      options: [
        {
          label: '交给警察',
          effects: { luck: 10, cha: 5, mood: 6 },
          result: '失主后来专门到站点送了面锦旗，站长把它挂在了墙上，还给你发了两百块奖金。',
          onChoose: function () {
            state.money += 200;
            addLog('event', '【拾金不昧】站点奖励 200 元。');
          }
        },
        {
          label: '收起来，反正没人看见',
          effects: { money: 10000, will: -20, mood: -8 },
          result: '你把包塞进外卖箱最底下，一整天心跳都很快。',
          onChoose: function () {
            if (rnd(100) < 45) {
              state.money -= 8000;
              state.mood = Math.max(0, state.mood - 20);
              clampStats();
              addLog('danger', '【警察上门】监控拍到了，钱退了，还被罚了 8000，站点把你开了。');
              doLayoff('涉嫌侵占');
            } else {
              addLog('sys', '【侥幸】这件事没有下文。只是每次路过那个路口，你都会绕开走。');
            }
          }
        }
      ]
    },
    {
      id: 'E_JOB_STREAMER_TOP1',
      title: '榜一大哥的邀约',
      description: '他给你刷了十万。私信只有一句话：「周末出来吃个饭，就我们俩。」对话框上方显示「正在输入」很久。',
      weight: 7,
      requires: { job: '网红主播', minAge: 22 },
      options: [
        {
          label: '拒绝，把话说清楚',
          effects: { mood: 5, will: 4 },
          result: '他退了关注，带走了半个榜。第二天直播间人气掉了三成，你照样开播。',
          onChoose: function () {
            state.salary = Math.max(3000, Math.round((state.salary || 0) * 0.7));
            addLog('event', '【掉粉】榜一走了，月流水降到 ' + state.salary + ' 元。');
          }
        },
        {
          label: '赴约，把该拿的拿到手',
          effects: { money: 50000, mood: -20, will: -5 },
          result: '饭吃了两个小时，你几乎没动筷子。回程的车上，你把妆卸了，脸上什么表情都没有。'
        }
      ]
    },
    {
      id: 'E_JOB_STREAMER_HATE',
      title: '满屏的脏话',
      description: '开播十分钟，进来两百个没有头像的号，同一句话刷了满屏。房管的禁言名单翻了三页，还是刷。',
      weight: 6,
      requires: { job: '网红主播', minAge: 22 },
      options: [
        {
          label: '花钱请公关团队处理',
          effects: { money: -10000, mood: -3 },
          result: '第二天热搜撤了，那批号也消失了。团队说「这种情况一个月能来两次」。'
        },
        {
          label: '当场破防，和他们对骂',
          effects: { eq: -10, mood: -15 },
          result: '你骂了四十分钟，直播间被封。解封通知写着「违规行为，封禁 30 天」。',
          onChoose: function () {
            state.streamerBanMonths = 1;   // v3.37：封禁 1 个月（不清 job/salary，封禁期由 monthlySettle 拦截发薪）
            addLog('danger', '【封禁】直播间被封一个月，收入归零。');
          }
        }
      ]
    },
    {
      id: 'E_JOB_STREAMER_GOODS',
      title: '带货翻车',
      description: '你推的那款零食上了热搜：原料过期。评论区里全是「我买了三箱」「孩子已经吃了」。品牌方的电话打不通了。',
      weight: 6,
      requires: { job: '网红主播', minAge: 22 },
      options: [
        {
          label: '全额退款，直播里公开道歉',
          effects: { money: -50000, eq: 5, will: 3 },
          result: '你在镜头前鞠了三个躬，退款流程贴了三遍。掉了一批粉，但留下的人更铁了。',
          nextEventId: 'E_JOB_STREAMER_APOLOGY'
        },
        {
          label: '甩锅厂家，说自己也是受害者',
          effects: { cha: -8, mood: -10 },
          result: '你把合同截图发出来，字都对。评论区第一条是「那你退钱吗」，你没回。',
          onChoose: function () {
            state.salary = Math.max(3000, Math.round((state.salary || 0) * 0.8));
            addLog('danger', '【掉粉】月流水降到 ' + state.salary + ' 元，商务合作停了两周。');
          }
        }
      ]
    },
    {
      id: 'E_JOB_STREAMER_MCN',
      title: 'MCN 的陷阱',
      description: '三年前签的合同，你没细看。现在想解约，法务把违约金那一页推到你面前：500 万。',
      weight: 5,
      requires: { job: '网红主播', minAge: 22, onceEver: true },
      options: [
        {
          label: '打官司，硬解',
          effects: { money: -20000, will: 4, mood: -6 },
          result: '官司打了一年。最后判了八十万，分期。你换了城市，重新开播，粉丝从零开始。',
          onChoose: function () {
            state.salary = Math.max(3000, Math.round((state.salary || 0) * 0.6));
            addLog('event', '【解约】新账号重新起号，月流水 ' + state.salary + ' 元。');
          }
        },
        {
          label: '继续当牛做马，抽成 50%',
          effects: { mood: -20 },
          result: '排期表排到了明年。每个月结算那天，你看着被抽走的一半，什么也没说。',
          onChoose: function () {
            state.salary = Math.max(1500, Math.round((state.salary || 0) * 0.5));
            addLog('danger', '【抽成】机构抽走 50%，月流水变成 ' + state.salary + ' 元。');
          }
        }
      ]
    },
    {
      id: 'E_JOB_STREAMER_APOLOGY',
      title: '道歉直播',
      description: '道歉直播开了三个小时。弹幕从骂声变成「算了」，最后有人刷了个嘉年华，说「下次选品上点心」。',
      weight: 1,
      chainOnly: true,
      requires: { job: '网红主播', minAge: 22 },
      options: [
        {
          label: '把选品流程公开，接受监督',
          effects: { eq: 5, cha: 5, mood: 8 },
          result: '你把检测报告挂在直播间置顶。那一周，粉丝反而涨了两万。'
        },
        {
          label: '低调一个月，等风头过去',
          effects: { mood: -6, money: -3000 },
          result: '你停播了一个月，回来那天在线人数只有平时的四分之一。'
        }
      ]
    }
,
    {
      id: 'E_STOCK_TIP',
      title: '内部消息',
      description: '一个在券商的朋友半夜给你打电话，说某只票下周要重组，消息来源「很可靠」。他说完就挂了，你没来得及问是真是假。',
      weight: 5,
      requires: { onceEver: true, minAge: 22, stockValue: { min: 1 } },
      options: [
        {
          label: '全仓梭哈，再加五万',
          requires: { money: { min: 50000 } },
          effects: { money: -50000 },
          result: '你把能动的钱都转了进去，第二天开盘，手心全是汗。',
          onChoose: function () {
            state.stockValue = (state.stockValue || 0) + 50000;
            if ((state.luck || 0) < 300) {
              state.money = Math.round((state.money || 0) * 0.2);        // 现金蒸发 80%
              state.stockValue = Math.round((state.stockValue || 0) * 0.5);
              state.mood = Math.max(0, state.mood - 30);
              clampStats();
              addLog('danger', '【股灾】内幕消息是假的！现金蒸发 80%（剩 ' + state.money + ' 元），'
                + (state.money < 0 ? '你负债了。' : '心情跌到 ' + state.mood + '。'));
            } else {
              var tipBefore = state.stockValue || 0;
              state.stockValue = Math.round((state.stockValue || 0) * 2);   // 极小概率：内幕应验，梭哈押中 → 持仓翻倍
              addLog('event', '【股票】内幕是真的！梭哈押中，持仓翻倍：' + tipBefore + ' → ' + state.stockValue + ' 元。');
            }
          }
        },
        {
          label: '半信半疑，小买一万',
          requires: { money: { min: 10000 } },
          effects: { money: -10000 },
          result: '你只买了一点，既怕踏空，又怕接盘。',
          onChoose: function () {
            state.stockValue = (state.stockValue || 0) + 10000;
            addLog('event', '【股票】小买 10000 元，市值 ' + state.stockValue + ' 元。');
          }
        },
        {
          label: '不信，当没接过这个电话',
          effects: { mood: 2, eq: 1 },
          result: '你把手机翻过去继续睡。后来才知道，那天夜里确实有人一夜暴富，也有人一夜上天台。'
        }
      ]
    },
    /* ================= v3.39 职场专属事件（8 职业 × 2，共 16 入口 + 1 链式结果） =================
       防穿模：全部严格 requires { job: '职业名', minAge: 22 }，无业游民绝对触发不了。
       厨师「盘店创业」为链式：E_CHEF_STARTUP → E_CHEF_STARTUP_RESULT（chainOnly，无孤儿）。 */
    {
      id: 'E_DOCTOR_RIOT',
      title: '医闹危机',
      description: '家属拉起了横幅，白底黑字写着「还我命来」。你值完夜班，白大褂上还沾着上一台手术的血。',
      weight: 3,
      requires: { job: '医生', minAge: 22 },
      options: [
        { label: '赔钱私了', effects: { money: -10000, mood: -6 }, result: '医院赔了钱，你写了份情况说明。那一刻，你第一次怀疑自己为什么要当医生。' },
        { label: '报警硬刚', effects: { mood: -5, will: 2 }, result: '警察来了，家属散了。但第二天，你的照片被人挂上了网。' }
      ]
    },
    {
      id: 'E_DOCTOR_SHIFT',
      title: '连续值班',
      description: '你已经连续值班 48 小时，站都站不稳了。护士说，还有三台手术在等你。',
      weight: 3,
      requires: { job: '医生', minAge: 22 },
      options: [
        { label: '喝咖啡硬撑', effects: { stamina: -8, mood: -3 }, result: '你灌下第三杯咖啡，手抖得差点拿不住手术刀。' },
        { label: '请假休息', effects: { mood: 3, eq: 1 }, result: '你第一次请了假。睡醒时，天已经黑了。' }
      ]
    },
    {
      id: 'E_POLICE_CHASE',
      title: '危险追捕',
      description: '巷子口，一个男人攥着刀，刀尖对着你。手台里队长在喊：「别冲动，等支援！」',
      weight: 3,
      requires: { job: '警察', minAge: 22 },
      options: [
        { label: '挺身而出', effects: { mood: -8 }, result: '', onChoose: function () {
          if (state.sta >= 60) {
            state.sta = Math.max(0, state.sta - 30);
            addLog('danger', '【追捕】你制伏了歹徒，但腰上挨了一刀，住院半个月。');
            state.hospitalCount = (state.hospitalCount || 0) + 1;
          } else {
            state.sta = Math.max(0, state.sta - 15);
            addLog('event', '【追捕】你扑上去的时候腿软了，好在队友及时赶到。');
          }
        } },
        { label: '呼叫支援', effects: { mood: -3, eq: 1 }, result: '你举着盾牌稳住局面，三分钟后支援赶到，歹徒被按在地上。' }
      ]
    },
    {
      id: 'E_POLICE_FESTIVAL',
      title: '春节值班',
      description: '大年三十，别人家里包饺子，你在派出所值班室的泡面还冒着热气。',
      weight: 3,
      requires: { job: '警察', minAge: 22 },
      options: [
        { label: '给家里打个电话', effects: { mood: -5, will: 1 }, result: '电话那头很热闹，你笑着说「明年一定回去」。' },
        { label: '专心值守', effects: { mood: -8, will: 2 }, result: '你把对讲机别回腰上，出门巡逻。万家灯火，有一盏是你的责任。' }
      ]
    },
    {
      id: 'E_FINANCE_CRASH',
      title: '股灾背锅',
      description: '客户亏了三百万，把一杯水泼在你脸上，说「当初是你让我买的」。',
      weight: 3,
      requires: { job: '金融分析师', minAge: 22 },
      options: [
        { label: '忍气吞声', effects: { mood: -6, eq: 1 }, result: '你擦干脸，说「我们再看看仓位」。走出会议室，你在楼梯间蹲了很久。' },
        { label: '霸气回怼', effects: { mood: 3, eq: -2 }, result: '「风险揭示书是您自己签的字。」你平静地说完，转身走了。' }
      ]
    },
    {
      id: 'E_FINANCE_HEART',
      title: '过劳心梗',
      description: '凌晨两点，你盯着满屏的绿字，胸口突然一阵剧痛。手机屏幕还亮着，上面是老板的消息：「报告明早八点要」。',
      weight: 3,
      requires: { job: '金融分析师', minAge: 22 },
      options: [
        { label: '叫救护车', effects: { money: -5000, stamina: -15, mood: -6 }, result: '你在 ICU 躺了三天。主治医生说，再晚半小时，人就没了。', onChoose: function () { state.hospitalCount = (state.hospitalCount || 0) + 1; } },
        { label: '吞两片药继续', effects: { stamina: -12, mood: -8 }, result: '你硬撑到天亮。这份报告救了你的职位，但没救你的心脏。' }
      ]
    },
    {
      id: 'E_DESIGN_CLIENT',
      title: '奇葩甲方',
      description: '甲方发来第七版修改意见：「我要的是五彩斑斓的黑，现在这个，太黑了。」',
      weight: 3,
      requires: { job: '设计师', minAge: 22 },
      options: [
        { label: '改到半夜', effects: { stamina: -8, mood: -5, money: 2000 }, result: '你改到凌晨四点，第八版终于过了。甲方说「还是第一版好」。' },
        { label: '怒骂甲方', effects: { mood: 2 }, result: '你把键盘拍在桌上，骂了整整十分钟。第二天，HR 把你叫进了办公室。', onChoose: function () { state.job = '无业'; state.salary = 0; state.totalWorkYears = 0; state.currentPositionYears = 0; markJobChange(); addLog('danger', '【被开除】你被开除了。'); } }
      ]
    },
    {
      id: 'E_DESIGN_OVERTIME',
      title: '熬夜猝死边缘',
      description: '连续一个月凌晨下班，你盯着屏幕，眼前开始发黑，心跳快得像要跳出嗓子。',
      weight: 3,
      requires: { job: '设计师', minAge: 22 },
      options: [
        { label: '继续肝完', effects: { stamina: -12, mood: -6 }, result: '你赶在死线前交了稿，然后趴在桌上睡着了，醒来浑身冷汗。' },
        { label: '关电脑回家睡觉', effects: { mood: 4, stamina: 3 }, result: '你第一次把没做完的稿子关掉了。天塌不下来，命会。' }
      ]
    },
    {
      id: 'E_CHEF_BURN',
      title: '热油烫伤',
      description: '热油溅起来，你左胳膊瞬间红了一片，痛得你倒吸一口凉气。',
      weight: 3,
      requires: { job: '厨师', minAge: 22 },
      options: [
        { label: '坚持炒完', effects: { stamina: -8, will: 2 }, result: '你咬着牙把菜出锅。这桌客人不会知道，这道菜里掺了你的血汗。' },
        { label: '去医院处理', effects: { money: -2000, stamina: 5 }, result: '医生给你涂了药。你看着伤疤，想起师父说的「这行，是拿命换的」。' }
      ]
    },
    {
      id: 'E_CHEF_STARTUP',
      title: '盘店创业',
      description: '你攒够了钱，看中一家临街的小店面。主厨的日子再熬下去，不如自己当老板。',
      weight: 3,
      requires: { job: '厨师', minAge: 22, money: { min: 100000 } },
      options: [
        { label: '盘下这个店', effects: { money: -100000, mood: -6 }, result: '你交完了转让费，看着空荡荡的后厨，手心全是汗。', nextEventId: 'E_CHEF_STARTUP_RESULT' },
        { label: '再攒两年', effects: { mood: -2 }, result: '你关掉了中介的微信，继续在后厨颠勺。' }
      ]
    },
    {
      id: 'E_CHEF_STARTUP_RESULT',
      title: '一年后',
      description: '你站在自己店门口，招牌上的字被雨淋得有点掉色。',
      weight: 1,
      chainOnly: true,
      options: [
        {
          label: '推门进去',
          effects: {},
          result: '',
          onChoose: function () {
            if (Math.random() < 0.5) {
              state.money += 300000; state.mood = Math.min(moodMaxOf(), state.mood + 10);
              addLog('event', '【创业】你的店成了网红店，一年净赚 30 万！');
            } else {
              state.money = Math.max(0, state.money - 50000); state.mood -= 15;
              addLog('danger', '【创业】店倒闭了，你赔掉了 5 万，还欠着供货商的货款。');
            }
          }
        }
      ]
    },
    {
      id: 'E_LAWYER_MORAL',
      title: '良心与金钱',
      description: '你翻着案卷，突然发现——你的当事人，就是真凶。而胜诉的律师费，够你买半套房。',
      weight: 3,
      requires: { job: '律师', minAge: 22 },
      options: [
        { label: '继续辩护，拿巨款', effects: { money: 50000, mood: -8 }, result: '你赢了官司。夜里，你梦见死者站在你床头，一句话不说。' },
        { label: '揭发真相', effects: { mood: 5, eq: 3 }, result: '你退出了案子，当事人被重新调查。钱没了，但你能睡个好觉了。' }
      ]
    },
    {
      id: 'E_LAWYER_EVIDENCE',
      title: '取证挨打',
      description: '你蹲在巷口拍证据，突然被人从背后一脚踹倒。相机摔出去，滚进了下水道。',
      weight: 3,
      requires: { job: '律师', minAge: 22 },
      options: [
        { label: '爬起来继续', effects: { money: -3000, stamina: -10, mood: -5, will: 2 }, result: '你报了警，重新买了个相机。这案子，你非打到底不可。' },
        { label: '先撤一步', effects: { mood: -3, eq: 1 }, result: '你躲进便利店，看着那些人走远。命比证据重要。' }
      ]
    },
    {
      id: 'E_SALES_DRINK',
      title: '酒桌拼酒',
      description: '客户举起满满一杯白酒：「干了这杯，千万大单就是你的。」你胃里已经开始翻江倒海。',
      weight: 3,
      requires: { job: '销售', minAge: 22 },
      options: [
        { label: '继续喝', effects: { money: 10000, stamina: -10, mood: -4 }, result: '你仰头干了，胃里像烧起来一样。单子签了，你在洗手间吐到后半夜。' },
        { label: '摔杯子走人', effects: { money: -2000, mood: 2, eq: -1 }, result: '你把酒杯放下，说「这单我不做了」。客户的脸，比酒还难看。' }
      ]
    },
    {
      id: 'E_SALES_RUN',
      title: '客户跑路',
      description: '客户公司一夜之间人去楼空。你的提成没了，公司还要你「负责」这笔坏账。',
      weight: 3,
      requires: { job: '销售', minAge: 22 },
      options: [
        { label: '认了，扣提成', effects: { money: -8000, mood: -8 }, result: '你看着工资条上的负数，第一次觉得「业绩」这两个字这么重。' },
        { label: '和公司据理力争', effects: { mood: -4, eq: 1 }, result: '你翻出合同，证明自己只负责签单不负责回款。公司没再扣钱，但以后好的客户资源不会给你了。' }
      ]
    },
    {
      id: 'E_CIVIL_CHECK',
      title: '迎检突击',
      description: '上级明天来检查，台账还差三本。你看着满桌的文件夹，太阳穴突突地跳。',
      weight: 3,
      requires: { job: '公务员', minAge: 22 },
      options: [
        { label: '通宵补台账', effects: { stamina: -10, mood: -4 }, result: '你补到天亮，字写得越来越飘。检查通过了，你不知道该不该高兴。' },
        { label: '如实上报', effects: { mood: -3, eq: 1 }, result: '你写了份说明，承认台账不齐。领导的脸黑了一整天。' }
      ]
    },
    {
      id: 'E_CIVIL_POVERTY',
      title: '基层扶贫',
      description: '帮扶户的老汉蹲在门口抽旱烟：「你们城里人，来拍个照就走。」',
      weight: 3,
      requires: { job: '公务员', minAge: 22 },
      options: [
        { label: '耐心解决', effects: { mood: 2, eq: 2 }, result: '你蹲下来，帮他把漏雨的屋顶修好了。老汉塞给你两个煮鸡蛋。' },
        { label: '摆烂应付', effects: { mood: -3, eq: -1 }, result: '你拍完照填完表就走了。回城的路上，你总觉得那老汉还在门口看着你。' }
      ]
    },
    /* ================= v3.40 终极职场事件（16 条） =================
       防穿模：严格 requires { job: '职业名', minAge: 22 }，无业游民触发不了。 */
    {
      id: 'E_FIRE_RESCUE',
      title: '抢险救灾',
      description: '火场三楼还有两个人没出来，浓烟已经卷到了楼梯口。队长在对讲机里喊：「别上！等云梯！」',
      weight: 2,
      requires: { job: '消防员', minAge: 22 },
      options: [
        { label: '冲进去救人', effects: { mood: -6 }, result: '', onChoose: function () {
          if (Math.random() < 0.5) {
            state.sta = Math.max(0, state.sta - 25); state.will += 5;
            addLog('event', '【抢险】你把两人背了出来，自己被呛得进了医院。胸前多了枚勋章。');
            state.hospitalCount = (state.hospitalCount || 0) + 1;
          } else {
            state.sta = Math.max(0, state.sta - 10); state.will += 3;
            addLog('event', '【抢险】你冲进去把人救了出来，只是轻微灼伤。');
          }
        } },
        { label: '撤退保命', effects: { mood: -4, will: -2 }, result: '你退到了安全线外。火被扑灭后，那两个人没能出来。' }
      ]
    },
    {
      id: 'E_ARMY_RESCUE',
      title: '抢险救灾',
      description: '洪水冲垮了堤坝，你所在的分队接到命令，连夜开赴灾区。',
      weight: 2,
      requires: { job: '军人', minAge: 22 },
      options: [
        { label: '冲在最前面', effects: { mood: -5 }, result: '', onChoose: function () {
          if (Math.random() < 0.4) {
            state.sta = Math.max(0, state.sta - 20); state.will += 5;
            addLog('event', '【抢险】你扛着沙袋冲了一夜，腰伤复发，但守住了村子。');
            state.hospitalCount = (state.hospitalCount || 0) + 1;
          } else {
            state.sta = Math.max(0, state.sta - 8); state.will += 3;
            addLog('event', '【抢险】你泡在泥水里奋战一夜，天亮了，村民给你递了碗热姜汤。');
          }
        } },
        { label: '服从调度，保存体力', effects: { mood: -2, eq: 1 }, result: '你按命令搬运物资。没有勋章，但你也没逞英雄。' }
      ]
    },
    {
      id: 'E_ACTOR_RULE',
      title: '潜规则',
      description: '试镜结束后，副导演把你单独叫进办公室：「想演主角，总得付出点代价。」',
      weight: 2,
      requires: { job: '演员', minAge: 22 },
      options: [
        { label: '拒绝', effects: { mood: 3, will: 2 }, result: '你摔门而出。那个角色给了别人，但你不后悔。' },
        { label: '妥协换资源', effects: { cha: 10, mood: -8, eq: -3 }, result: '你得到了角色，却总在深夜里惊醒。' }
      ]
    },
    {
      id: 'E_ACTOR_FAME',
      title: '一夜爆红',
      description: '你演的一个配角突然全网刷屏，热搜第一，经纪人电话被打爆。',
      weight: 2,
      requires: { job: '演员', minAge: 22 },
      options: [
        { label: '趁热打铁，接下所有通告', effects: { money: 200000, mood: -10, stamina: -8 }, result: '你赚到了第一桶金，但你的住址、家人、前男友全被扒了个底朝天。' },
        { label: '低调一段时间', effects: { mood: 2, eq: 1 }, result: '你关掉了手机，回了老家。热度会过去，你不会。' }
      ]
    },
    {
      id: 'E_MUSIC_RULE',
      title: '潜规则',
      description: '音乐制作人拍着你的肩：「你的嗓子不错，但想上节目，得先听我的安排。」',
      weight: 2,
      requires: { job: '音乐人', minAge: 22 },
      options: [
        { label: '拒绝', effects: { mood: 3, will: 2 }, result: '你背起吉他走了。有些舞台，不上也罢。' },
        { label: '妥协换资源', effects: { cha: 10, mood: -8, eq: -3 }, result: '你上了节目，红了。但有些事，你永远没法跟别人说。' }
      ]
    },
    {
      id: 'E_MUSIC_FAME',
      title: '一夜爆红',
      description: '你随手录的一段 demo 被短视频带火了，一夜之间涨粉百万。',
      weight: 2,
      requires: { job: '音乐人', minAge: 22 },
      options: [
        { label: '趁热打铁，全国巡演', effects: { money: 100000, mood: -8, stamina: -6 }, result: '你赚到了版权和演出费，但你的私生活成了网友的谈资。' },
        { label: '保持神秘，慢慢来', effects: { mood: 2, eq: 1 }, result: '你只接了几场小演出。热度会散，作品不会。' }
      ]
    },
    {
      id: 'E_ATHLETE_INJURY',
      title: '跟腱断裂',
      description: '训练场上，你听到「啪」的一声。跟腱断了，你的职业生涯，可能也断了。',
      weight: 2,
      requires: { job: '运动员', minAge: 22 },
      options: [
        { label: '动手术康复', effects: { money: -50000, stamina: -30, will: 3 }, result: '你躺在手术台上想：赌一把，还能不能站回赛场。' },
        { label: '退役转行', effects: { mood: -15 }, result: '你挂了靴。队里给你开了欢送会，你笑着，心里空了一大块。', onChoose: function () { state.job = '无业'; state.salary = 0; state.totalWorkYears = 0; state.currentPositionYears = 0; markJobChange(); addLog('event', '【退役】你退役了。'); } }
      ]
    },
    {
      id: 'E_WRITER_BLOCK',
      title: '灵感枯竭',
      description: '你对着空白文档坐了一下午，一个字也写不出来。编辑在催稿，催了十七次。',
      weight: 2,
      requires: { job: '作家', minAge: 22 },
      options: [
        { label: '硬写', effects: { mood: -12, stamina: -5 }, result: '你写出来的东西，连自己都看不下去。' },
        { label: '出去走走', effects: { mood: 2, stamina: 2 }, result: '你在江边坐了一下午。灵感没来，但心情好多了。' }
      ]
    },
    {
      id: 'E_PAINTER_BLOCK',
      title: '灵感枯竭',
      description: '你盯着画布看了半天，调色盘上的颜料都干了，一笔也画不出来。',
      weight: 2,
      requires: { job: '画家', minAge: 22 },
      options: [
        { label: '硬画', effects: { mood: -12, stamina: -5 }, result: '你画了又刮，刮了又画，画布上只剩一片灰。' },
        { label: '去美术馆转转', effects: { mood: 2, eq: 1 }, result: '你在别人的画前站了很久。也许，先放下也是一种前进。' }
      ]
    },
    {
      id: 'E_SCIENCE_FAIL',
      title: '实验失败',
      description: '你熬了三年做的项目，数据全部推倒重来。实验室的灯，陪着你一起熬到天亮。',
      weight: 2,
      requires: { job: '科研人员', minAge: 22 },
      options: [
        { label: '从头再来', effects: { mood: -15, money: -5000, will: 3 }, result: '你把实验记录翻到第一页，从头开始。科研这条路，从来不是直线。' },
        { label: '换个方向', effects: { mood: -8, eq: 1 }, result: '你把课题调整了方向。有时候，放弃也是一种策略。' }
      ]
    },
    {
      id: 'E_SCIENCE_FRAUD',
      title: '学术造假诱惑',
      description: '你的实验数据一直出不来，但隔壁组靠「调整数据」发了顶刊，名利双收。',
      weight: 2,
      requires: { job: '科研人员', minAge: 22 },
      options: [
        { label: '坚守底线', effects: { mood: 3, will: 3 }, result: '你把数据原样提交，论文被拒了。但至少，你还能睡踏实。' },
        { label: '造假赌一把', effects: { mood: -20, eq: -5 }, result: '论文发了，但有人举报了。你的名字被钉在了学术不端的名单上，身败名裂。', onChoose: function () { state.job = '无业'; state.salary = 0; state.totalWorkYears = 0; state.currentPositionYears = 0; markJobChange(); addLog('danger', '【身败名裂】你被开除，学术生涯终结。'); } }
      ]
    },
    {
      id: 'E_NURSE_DISPUTE',
      title: '医患纠纷',
      description: '病人家属在护士站拍桌子，骂你「态度差、不负责」。你已经连续上了十二个小时的班。',
      weight: 2,
      requires: { job: '护士', minAge: 22 },
      options: [
        { label: '耐心解释', effects: { mood: -8, eq: 2 }, result: '你压着火解释了一遍又一遍，家属终于消了气。你的眼眶却红了。' },
        { label: '喊保安', effects: { mood: -5, eq: -1 }, result: '保安把家属请了出去。护士长叹了口气：「这行，就是这么熬的。」' }
      ]
    },
    {
      id: 'E_COURIER_LOST',
      title: '丢件赔偿',
      description: '你的三轮车被人撬了，一车的快递没了。客户在电话里骂，站点说要你赔。',
      weight: 2,
      requires: { job: '快递员', minAge: 22 },
      options: [
        { label: '自己掏腰包赔', effects: { money: -3000, mood: -5 }, result: '你赔了三千块，这个月白干了。' },
        { label: '报警，让平台处理', effects: { mood: -3, eq: 1 }, result: '你报了警，平台启动了丢失险。钱少赔了点，但流程拖了很久。' }
      ]
    },
    {
      id: 'E_DRIVER_FATIGUE',
      title: '疲劳驾驶',
      description: '你已经连跑了十四个小时，眼皮越来越沉。手机又响了，一单新的派单。',
      weight: 2,
      requires: { job: '司机', minAge: 22 },
      options: [
        { label: '继续接单', effects: { stamina: -10, money: 300 }, result: '', onChoose: function () {
          if (Math.random() < 0.3) {
            state.money -= 2000; state.sta = Math.max(0, state.sta - 10);
            addLog('danger', '【事故】你追尾了前车，赔了两千。');
          } else {
            addLog('event', '【跑单】你又熬了一夜，多赚了三百。');
          }
        } },
        { label: '靠边休息', effects: { mood: 2, stamina: 3 }, result: '你把车停在路边，眯了二十分钟。钱是赚不完的，命只有一条。' }
      ]
    },
    {
      id: 'E_ECOMMERCE_PROMO',
      title: '大促通宵',
      description: '双十一零点，流量暴涨，后台告警一个接一个。老板在群里@你：「稳住！今晚不能崩！」',
      weight: 2,
      requires: { job: '电商运营', minAge: 22 },
      options: [
        { label: '通宵盯盘', effects: { stamina: -12, money: 3000, mood: -5 }, result: '你熬到早上六点，大促破了纪录。你趴在工位上睡着了。' },
        { label: '请假回家', effects: { mood: 1, eq: -1 }, result: '你请了假。第二天，同事告诉你昨晚系统崩了十分钟。' }
      ]
    },
    {
      id: 'E_COACH_INJURY',
      title: '学员意外',
      description: '你带学员做硬拉，他逞强加了重量，腰椎「咔」的一声。健身房围上来一群人。',
      weight: 2,
      requires: { job: '健身教练', minAge: 22 },
      options: [
        { label: '赔钱私了', effects: { money: -5000, mood: -4 }, result: '你赔了五千，馆里扣了你的提成。' },
        { label: '据理力争，责任划分', effects: { mood: -3, eq: 1 }, result: '监控显示他擅自加重量。你不用赔，但这件事在会员群里传开了。' }
      ]
    },
    /* ================= v3.41 终极专属事件全量补全（28 入口 + 5 链式） =================
       防穿模：严格 requires { job: '具体职业名', minAge: 22 }；链式事件均 chainOnly，无孤儿无死链。 */
    {
      id: 'E_CODER_35',
      title: '35 岁大限',
      description: 'HR 把你请进会议室，桌上放着一份 N+1 的补偿协议：「公司需要年轻血液，你懂的。」',
      weight: 3,
      requires: { onceEver: true, job: '普通程序员', minAge: 35 },
      options: [
        { label: '拿钱走人', effects: { money: 60000, mood: -6 }, result: '你签了字，抱着纸箱走出大楼。外面阳光很好，你不知道该往哪走。', onChoose: function () { state.job = '无业'; state.salary = 0; state.totalWorkYears = 0; state.currentPositionYears = 0; markJobChange(); } },
        { label: '降薪苟活', effects: { money: -3000, mood: -8 }, result: '你接受了降薪 30%。工位保住了，但每天路过那张协议，心里都堵得慌。', onChoose: function () { if (state.salary > 0) { state.salary = Math.round(state.salary * 0.7); addLog('sys', '【降薪】月薪降到 ' + state.salary + ' 元，但饭碗保住了。'); } } }
      ]
    },
    {
      id: 'E_CODER_OPENSOURCE',
      title: '开源爆火',
      description: '你随手开源的项目突然火了，GitHub 星标一夜破万，投资人找上门来。',
      weight: 2,
      requires: { onceEver: true, job: '普通程序员', minAge: 22 },
      options: [
        { label: '辞职创业', effects: { mood: -4 }, result: '你辞了职，把全部身家押在了这个项目上。', nextEventId: 'E_CODER_OPENSOURCE_RESULT', onChoose: function () { state.job = '无业'; state.salary = 0; state.totalWorkYears = 0; state.currentPositionYears = 0; markJobChange(); } },
        { label: '维护社区，积攒声誉', effects: { cha: 5, mood: 3 }, result: '你利用业余时间维护项目，成了圈子里小有名气的人。' }
      ]
    },
    {
      id: 'E_CODER_OPENSOURCE_RESULT',
      title: '半年后',
      description: '创业半年，你的项目要么拿到了融资，要么已经凉了。',
      weight: 1,
      chainOnly: true,
      options: [
        { label: '看看账户', effects: {}, result: '', onChoose: function () {
          if (Math.random() < 0.4) { state.money += 300000; state.mood += 8; addLog('event', '【创业】你拿到了 A 轮融资，估值千万！'); }
          else { state.money = Math.max(0, state.money - 30000); state.mood -= 12; addLog('danger', '【创业】项目凉了，你赔了 3 万，只能回去继续投简历。'); }
        } }
      ]
    },
    {
      id: 'E_CODER_DB',
      title: '删库边缘',
      description: '你手一抖，在生产库里执行了一条 DELETE 语句，没有 WHERE。屏幕上的提示，像一盆冰水。',
      weight: 3,
      requires: { job: '普通程序员', minAge: 22 },
      options: [
        { label: '通宵恢复', effects: { stamina: -10, mood: -5 }, result: '你从备份里一点一点恢复，天亮时，数据回来了。你的后背全湿了。' },
        { label: '提桶跑路', effects: { mood: -8 }, result: '你关了电脑，订了张回老家的票。', onChoose: function () { state.job = '无业'; state.salary = 0; state.totalWorkYears = 0; state.currentPositionYears = 0; markJobChange(); } }
      ]
    },
    {
      id: 'E_DOCTOR_GIFT',
      title: '红包诱惑',
      description: '病人家属把你拉到楼梯间，往你白大褂口袋里塞了个厚厚的红包：「医生，您多费心。」',
      weight: 3,
      requires: { job: '医生', minAge: 22 },
      options: [
        { label: '收下', effects: { money: 10000, mood: -5 }, result: '你把红包揣进口袋。夜里，你盯着它，怎么也睡不着。' },
        { label: '严词拒绝', effects: { will: 3, eq: 2 }, result: '你把红包塞回去：「治病救人，是我的本分。」家属愣了一下，连声道谢。' }
      ]
    },
    {
      id: 'E_FINANCE_INSIDER',
      title: '内幕交易',
      description: '你无意中看到上司电脑上的并购方案。这消息要是提前买入，能赚几十万。',
      weight: 3,
      requires: { job: '金融分析师', minAge: 22 },
      options: [
        { label: '偷偷买入，赌一把', effects: { mood: -6 }, result: '', onChoose: function () {
          if (Math.random() < 0.5) { state.money += 50000; addLog('event', '【内幕】你赚了 5 万，但每天都在担心被查到。'); }
          else { state.money = Math.max(0, state.money - 30000); state.mood -= 12; addLog('danger', '【内幕】消息走漏，你被证监会调查，罚款 3 万。'); }
        } },
        { label: '举报上司', effects: { will: 3, mood: 2 }, result: '你向上级举报了。上司被带走调查，你被调去了另一个组。' }
      ]
    },
    {
      id: 'E_TEACHER_STAR',
      title: '状元导师',
      description: '你带的学生考了全市状元。记者扛着摄像机堵在校门口，校长笑成了一朵花。',
      weight: 3,
      requires: { job: '人民教师', minAge: 22 },
      options: [
        { label: '接受采访', effects: { cha: 5, mood: 3 }, result: '你在镜头前说「是孩子自己努力」。台下掌声雷动。' },
        { label: '趁机开辅导班赚钱', effects: { money: 20000, mood: -3 }, result: '你开了个冲刺班，家长挤破了门。钱是赚到了，但你知道，这不是你当老师的初心。' }
      ]
    },
    {
      id: 'E_CIVIL_PROMOTE',
      title: '提拔边缘',
      description: '单位有个副科的空缺，领导把你叫进办公室：「这次，就看你会不会做人了。」',
      weight: 3,
      requires: { job: '公务员', minAge: 22 },
      options: [
        { label: '送 5 万', effects: { money: -50000, mood: -5 }, result: '', onChoose: function () { if (Math.random() < 0.3) { state.job = '副科'; state.salary = 12000; addLog('event', '【提拔】你如愿升了副科。'); } else { state.money -= 50000; addLog('danger', '【落空】钱打了水漂，位子给了别人。'); } } },
        { label: '靠业绩硬刚', effects: { will: 2, mood: -2 }, result: '你把手头的工作做得无可挑剔。领导没再提那件事。' }
      ]
    },
    {
      id: 'E_WRITER_COPYRIGHT',
      title: '影视化版权',
      description: '你的小说被影视公司看中，版权费开到两百万。合同就摆在桌上。',
      weight: 2,
      requires: { job: '作家', minAge: 22 },
      options: [
        { label: '签了', effects: { money: 200000, mood: -3 }, result: '你签了字。从此，你的故事不再只属于你自己。', nextEventId: 'E_WRITER_COPYRIGHT_RESULT' },
        { label: '不卖，保持纯粹', effects: { mood: 2, will: 2 }, result: '你把合同推了回去。有些故事，不该被资本改得面目全非。' }
      ]
    },
    {
      id: 'E_WRITER_COPYRIGHT_RESULT',
      title: '开拍之后',
      description: '影视化开拍后，你被邀请去探班。',
      weight: 1,
      chainOnly: true,
      options: [
        { label: '去片场看看', effects: {}, result: '', onChoose: function () {
          if (Math.random() < 0.5) { state.money += 100000; state.mood += 6; addLog('event', '【版权】剧爆了，你又拿到一笔分红。'); }
          else { state.mood -= 8; addLog('sys', '【版权】剧扑了，原著也被骂上了热搜。'); }
        } }
      ]
    },
    {
      id: 'E_PAINTER_VANGOGH',
      title: '梵高困境',
      description: '你的画挂了一个月，一幅也没卖出去。房东又来催房租了。',
      weight: 3,
      requires: { job: '画家', minAge: 22 },
      options: [
        { label: '继续画', effects: { mood: -8, will: 3 }, result: '你用最后一点颜料画了幅自画像。很多年后，它成了你的代表作。' },
        { label: '转行求生', effects: { mood: -5 }, result: '你收起了画笔，找了份工作。画，只能等以后了。', onChoose: function () { state.job = '无业'; state.salary = 0; state.totalWorkYears = 0; state.currentPositionYears = 0; markJobChange(); } }
      ]
    },
    {
      id: 'E_PAINTER_GALLERY',
      title: '画廊赏识',
      description: '一家画廊看中了你的作品，想给你办个展。',
      weight: 2,
      requires: { job: '画家', minAge: 22 },
      options: [
        { label: '办展', effects: { money: 50000, cha: 5 }, result: '开展那天，你的画卖掉了大半。你站在自己的画前，眼眶有点湿。' },
        { label: '低调拒绝', effects: { mood: 2 }, result: '你觉得时候未到，婉拒了。画廊老板留了张名片。' }
      ]
    },
    {
      id: 'E_MUSIC_STREET',
      title: '地下通道卖唱',
      description: '你在天桥下摆开琴盒，一首接一首地唱。路过的人，偶尔丢下几个硬币。',
      weight: 3,
      requires: { job: '音乐人', minAge: 22 },
      options: [
        { label: '唱到深夜', effects: { money: 500, cha: 2, mood: -2 }, result: '你唱到嗓子哑了，琴盒里有几张纸币，和一个陌生人的字条：「加油」。' },
        { label: '收摊回家', effects: { mood: -2 }, result: '你收起琴，走了。有些歌，唱给懂的人听就够了。' }
      ]
    },
    {
      id: 'E_MUSIC_COPY',
      title: '抄袭风波',
      description: '你的新歌被指抄袭，网上骂声一片，合作方要求解约。',
      weight: 3,
      requires: { job: '音乐人', minAge: 22 },
      options: [
        { label: '自证清白', effects: { eq: 2, mood: -3 }, result: '你翻出创作手稿，逐段对比。真相大白，骂你的人散了。' },
        { label: '沉默冷处理', effects: { mood: -5, cha: -5 }, result: '你选择沉默。热度退了，但「抄袭」两个字粘在了你的名字上。' }
      ]
    },
    {
      id: 'E_ACTOR_EXTRA',
      title: '横店群演死尸',
      description: '你在横店演一具死尸，躺在泥地里一整天，脸上糊着假血。',
      weight: 3,
      requires: { job: '演员', minAge: 22 },
      options: [
        { label: '认真演，等一个镜头', effects: { money: 200, cha: 3, mood: -2 }, result: '副导演注意到了你：「那个死尸，演得不错，明天来试个台词。」' },
        { label: '躺平摸鱼', effects: { mood: -3 }, result: '你在泥地里睡了一觉，收工时领了份盒饭。' }
      ]
    },
    {
      id: 'E_ACTOR_DINNER',
      title: '金主饭局',
      description: '经纪人把你拉到饭局上，金主端着酒杯笑：「陪我喝高兴了，女主就是你的。」',
      weight: 3,
      requires: { job: '演员', minAge: 22 },
      options: [
        { label: '陪酒换女主', effects: { money: 100000, mood: -10, eq: -3 }, result: '你拿到了女主，却在片场总想吐。' },
        { label: '拒绝', effects: { mood: 3, will: 2 }, result: '你放下酒杯走了。那个角色给了别人，但你还挺得住。' }
      ]
    },
    {
      id: 'E_ATHLETE_GOLD',
      title: '奥运选拔夺金',
      description: '奥运选拔赛，你站在起跑线上。这一枪，可能改变你的一生。',
      weight: 2,
      requires: { job: '运动员', minAge: 22 },
      options: [
        { label: '全力冲刺', effects: { mood: -4 }, result: '', onChoose: function () {
          if (Math.random() < 0.4) { state.money += 100000; state.cha += 10; addLog('event', '【夺金】你夺冠了！国歌响起，你泪流满面。'); }
          else { state.mood -= 8; addLog('sys', '【遗憾】你差了 0.01 秒，与奖牌擦肩而过。'); }
        } },
        { label: '保守应战', effects: { mood: 1 }, result: '你发挥稳定，进了前八。虽没夺金，也算对得起自己。' }
      ]
    },
    {
      id: 'E_FIRE_FAMILY',
      title: '家属劝转行',
      description: '妻子把手机新闻递到你面前：「又牺牲一个。你能不能……为了我和孩子，换个工作？」',
      weight: 3,
      requires: { job: '消防员', minAge: 22 },
      options: [
        { label: '继续留下', effects: { will: 3, mood: -2 }, result: '你抱住她：「总得有人去。我保证，每次都会平安回来。」' },
        { label: '听劝转行', effects: { mood: 2 }, result: '你交了调岗申请。离开那天，你把头盔擦得干干净净。', onChoose: function () { state.job = '无业'; state.salary = 0; state.totalWorkYears = 0; state.currentPositionYears = 0; markJobChange(); } }
      ]
    },
    {
      id: 'E_ARMY_RETIRE',
      title: '退伍转业',
      description: '服役期满，你面临抉择：是留队继续，还是转业回到地方？',
      weight: 3,
      requires: { job: '军人', minAge: 22 },
      options: [
        { label: '转业', effects: { mood: -3 }, result: '你办完手续，脱下军装，叠得整整齐齐。', nextEventId: 'E_ARMY_RETIRE_RESULT' },
        { label: '继续留队', effects: { will: 2, mood: -2 }, result: '你递交了留队申请，继续在军营里摸爬滚打。' }
      ]
    },
    {
      id: 'E_ARMY_RETIRE_RESULT',
      title: '转业安置',
      description: '地方安置的消息下来了。',
      weight: 1,
      chainOnly: true,
      options: [
        { label: '看结果', effects: {}, result: '', onChoose: function () {
          if (Math.random() < 0.5) { state.job = '公务员'; state.salary = 8000; addLog('event', '【转业】你被安置进了事业单位，端上了铁饭碗。'); }
          else { state.job = '无业'; state.salary = 0; addLog('sys', '【待业】安置没落实，你先回了老家。'); }
          state.totalWorkYears = 0; state.currentPositionYears = 0; markJobChange();
        } }
      ]
    },
    {
      id: 'E_COACH_RICH',
      title: '富婆学员的诱惑',
      description: '一位富婆学员课后把你拉到一边：「陪我上私教，学费翻三倍，另有一份心意。」',
      weight: 3,
      requires: { job: '健身教练', minAge: 22 },
      options: [
        { label: '接受', effects: { money: 30000, mood: -8 }, result: '你接下了这份私教。钱不少，但你总觉得哪里不对劲。' },
        { label: '拒绝，保持专业', effects: { will: 2, mood: 1 }, result: '你婉拒了：「我只教健身，不教别的。」富婆笑了笑，没再提。' }
      ]
    },
    {
      id: 'E_COURIER_STEAL',
      title: '私吞贵重快递',
      description: '你分拣时发现一个包裹没贴单，里面是一台最新款的手机。四下无人。',
      weight: 3,
      requires: { job: '快递员', minAge: 22 },
      options: [
        { label: '私吞', effects: { money: 5000, mood: -8 }, result: '', onChoose: function () {
          if (Math.random() < 0.4) { state.money -= 5000; state.mood -= 10; addLog('danger', '【东窗事发】监控拍到了你，你被开除并赔了五千。'); }
          else { addLog('sys', '【侥幸】没人发现，但你的手一直在抖。'); }
        } },
        { label: '上交', effects: { will: 2, mood: 1 }, result: '你把它交到了失物处。站长拍着你的肩说「好样的」。' }
      ]
    },
    {
      id: 'E_DRIVER_TRAP',
      title: '乘客仙人跳',
      description: '深夜，乘客下车后，几个壮汉围了上来，说你在车里「不老实」，要你赔钱。',
      weight: 3,
      requires: { job: '司机', minAge: 22 },
      options: [
        { label: '破财消灾', effects: { money: -3000, mood: -5 }, result: '你转了三万，他们才散。这一夜，白干了。' },
        { label: '报警', effects: { eq: 2, mood: -2 }, result: '你锁了车门报了警。警察来了，那伙人跑了。' }
      ]
    },
    {
      id: 'E_ECOMMERCE_BAN',
      title: '刷单被封店',
      description: '你刷单冲销量的店铺被平台判定违规，一夜之间封了。',
      weight: 3,
      requires: { job: '电商运营', minAge: 22 },
      options: [
        { label: '申诉', effects: { mood: -4 }, result: '你熬夜写了申诉材料，等待平台回复。', nextEventId: 'E_ECOMMERCE_BAN_RESULT' },
        { label: '认罚，重开一店', effects: { money: -10000, mood: -5 }, result: '你交了罚款，重新起号。一切从头再来。' }
      ]
    },
    {
      id: 'E_ECOMMERCE_BAN_RESULT',
      title: '申诉结果',
      description: '平台申诉的结果出来了。',
      weight: 1,
      chainOnly: true,
      options: [
        { label: '查看结果', effects: {}, result: '', onChoose: function () {
          if (Math.random() < 0.5) { state.money += 5000; addLog('event', '【申诉成功】店解封了，平台还赔了点补偿金。'); }
          else { state.money -= 8000; state.mood -= 8; addLog('danger', '【申诉失败】店永久封禁，你损失惨重。'); }
        } }
      ]
    },
    {
      id: 'E_ARCH_BLAME',
      title: '图纸出事背锅',
      description: '工地出了事故，追责追到了你画的图纸。领导说：「年轻人，扛一下，回头补偿你。」',
      weight: 3,
      requires: { job: '建筑师', minAge: 22 },
      options: [
        { label: '主动担责', effects: { money: -20000, mood: -6, will: 2 }, result: '你签了责任认定书。罚款交完，你在工地上站了很久。' },
        { label: '推给下属', effects: { eq: -3, mood: -3 }, result: '你把责任推给了画图的实习生。他没吭声，第二天辞了职。' }
      ]
    },
    {
      id: 'E_ARCH_WAGE',
      title: '烂尾楼讨薪',
      description: '项目烂尾，开发商跑路，你带着一群工人去讨薪。',
      weight: 3,
      requires: { job: '建筑师', minAge: 22 },
      options: [
        { label: '带头讨薪', effects: { will: 3, mood: -4 }, result: '', onChoose: function () {
          if (Math.random() < 0.5) { state.money += 30000; addLog('event', '【讨薪成功】工钱要回来了一部分，你分到了三万。'); }
          else { state.money -= 5000; state.mood -= 6; addLog('danger', '【讨薪失败】对方躲了，你垫了五千给最困难的工人。'); }
        } },
        { label: '自认倒霉', effects: { money: -5000, mood: -8 }, result: '你没去讨薪，自己贴了五千。这行，水太深了。' }
      ]
    },
    {
      id: 'E_SCIENCE_BOOM',
      title: '实验爆炸',
      description: '一声巨响，反应釜炸了。你被气浪掀翻在地，实验室里浓烟滚滚。',
      weight: 3,
      requires: { job: '科研人员', minAge: 22 },
      options: [
        { label: '爬起来检查原因', effects: { stamina: -10, mood: -5, will: 2 }, result: '你忍着痛排查事故原因。安全报告写完，天已经亮了。' },
        { label: '暂停项目', effects: { mood: -3 }, result: '你申请暂停了项目。安全第一，这条命还等着你出成果。' }
      ]
    },
    {
      id: 'E_SCIENCE_NATURE',
      title: '发 Nature 顶刊',
      description: '你的论文被 Nature 接收了。这是你熬了六年的成果。',
      weight: 2,
      requires: { job: '科研人员', minAge: 22 },
      options: [
        { label: '接受百万年薪挖角', effects: { money: 500000, mood: -2 }, result: '你签了挖角协议，年薪百万。', nextEventId: 'E_SCIENCE_NATURE_RESULT' },
        { label: '留在原单位', effects: { mood: 3, will: 2 }, result: '你留了下来，继续带学生。荣誉归你，也归实验室。' }
      ]
    },
    {
      id: 'E_SCIENCE_NATURE_RESULT',
      title: '新实验室',
      description: '新单位给了你一整层楼。',
      weight: 1,
      chainOnly: true,
      options: [
        { label: '开始新征程', effects: {}, result: '', onChoose: function () {
          state.money += 300000; state.cha += 5;
          addLog('event', '【顶刊】你成了首席科学家，年薪百万，团队几十人。');
        } }
      ]
    },
    {
      id: 'E_NURSE_DRUG',
      title: '发错药危机',
      description: '你核对时发现，自己把 7 床和 9 床的药发反了。冷汗瞬间下来了。',
      weight: 3,
      requires: { job: '护士', minAge: 22 },
      options: [
        { label: '立即上报补救', effects: { stamina: -8, mood: -6, eq: 2 }, result: '你第一时间上报，医生及时处理，病人无碍。护士长拍了拍你：「下次，再慢一点。」' },
        { label: '隐瞒', effects: { mood: -10 }, result: '', onChoose: function () {
          if (Math.random() < 0.4) { state.money -= 8000; state.mood -= 10; addLog('danger', '【医疗事故】病人出了状况，你被追责。'); }
          else { addLog('sys', '【侥幸】病人没大碍，但你再也睡不踏实了。'); }
        } }
      ]
    },
    {
      id: 'E_PHARM_KICKBACK',
      title: '医药代表给回扣',
      description: '医药代表把一个信封推到你面前：「下个月，多进点我们家的药。」',
      weight: 3,
      requires: { job: '药剂师', minAge: 22 },
      options: [
        { label: '收下', effects: { money: 20000, mood: -5 }, result: '你收下了信封。从此，每次进货你都绕不开这家。' },
        { label: '拒绝', effects: { will: 3 }, result: '你把信封推了回去：「药，我只认疗效。」代表悻悻地走了。' }
      ]
    },
    {
      id: 'E_FREELANCE_STARVE',
      title: '吃了上顿没下顿',
      description: '这个月一个单子也没接到，你看着账户余额，盘算着还能撑几天。',
      weight: 3,
      requires: { job: '自由职业者', minAge: 22 },
      options: [
        { label: '接急单', effects: { money: 1000, stamina: -5, mood: -3 }, result: '你接了个急单，熬了一夜。钱到账了，人快没了。' },
        { label: '吃老本', effects: { money: -2000, mood: -4 }, result: '你从存款里又取了两千。自由是真自由，穷也是真穷。' }
      ]
    }
  ];
  // 合并回全局 eventsData（保持引擎抽取逻辑不变）
  for (var _i = 0; _i < careerEvents.length; _i++) eventsData.push(careerEvents[_i]);


  /* 股票行动（buyStock/sellStock）：从 actionsData 拆出，合并回 actionsData */
  var stockActions = [
    /* v3.22：股市投资（stockValue 只在这里与 settleStocks 里增改） */
    {
      id: 'buyStock',
      name: '买入股票',
      description: '把一万元放进大盘里，赌它下个月是牛市。',
      costDays: 1,
      effects: { money: -10000 },
      displayEffects: { money: -10000 },
      hideWhenLocked: true,
      requires: { money: { min: 10000 }, minAge: 18 },
      denyText: { money: '现金不足 10000，买不起。' },
      onRun: function () {
        state.stockValue = (state.stockValue || 0) + 10000;
        state.money -= 150;   // v3.36：交易摩擦，买入手续费 1.5%
        state.stockLockUntil = nowMonth() + 3;   // v3.36：持仓锁定 3 个月
        addLog('event', '【股票】买入 10000 元（手续费 150），持仓锁定 3 个月，当前市值 ' + state.stockValue + ' 元。');
      }
    },
    {
      id: 'sellStock',
      name: '卖出股票',
      description: '把账户里的持仓全部变现，落袋为安。',
      costDays: 1,
      effects: {},
      displayEffects: {},
      hideWhenLocked: true,
      requires: { stockValue: { min: 1 }, minAge: 18 },
      onRun: function () {
        var v = state.stockValue || 0;
        if (nowMonth() < (state.stockLockUntil || 0)) {
          addLog('sys', '【股票】持仓锁定中，还需 ' + (state.stockLockUntil - nowMonth()) + ' 个月才能卖出。');
          return;
        }
        if (v > 0) {
          var fee = Math.max(1, Math.round(v * 0.015));   // v3.36：卖出 1.5% 手续费
          state.money += v - fee;
          addLog('event', '【股票】卖出全部持仓 ' + v + ' 元，扣手续费 ' + fee + '，到手 ' + (v - fee) + ' 元。');
          state.stockValue = 0;
        }
      }
    },
  ];
  for (var _j = 0; _j < stockActions.length; _j++) actionsData.push(stockActions[_j]);
