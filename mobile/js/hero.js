/* =========================================================
   头图自动切换：四季 × 昼夜 + 节日专属图
   ---------------------------------------------------------
   图片目录：../images/head/
   优先级：节日（全天）> 季节 + 昼夜
   要调整节日日期或增删节日，直接修改下方 festivalRules 即可；
   要调整昼夜分界，修改 dayStartHour / dayEndHour。
   ========================================================= */
(function () {
  var HERO_DIR = "../images/head/";

  /* 配置文件：可用记事本直接修改，具体格式见文件内说明 */
  var CONFIG_URL = "../config.txt";
  /* 读取成功前为 null，此时按内置节日 / 纪念日规则自动切换 */
  var siteConfig = null;

  /* 白昼时段（24 小时制，含起始、不含结束）：6:00 - 18:00 */
  var dayStartHour = 6;
  var dayEndHour = 18;

  /* 节日规则
     type: "solar" 公历 / "lunar" 农历
     endMonth、endDay 可省略，省略时表示仅节日当天 */
  var festivalRules = [
    { name: "元旦", image: "january1st.png", type: "solar", month: 1, day: 1 },
    { name: "春节", image: "springfestival.png", type: "lunar", month: 1, day: 1, endMonth: 1, endDay: 7 },
    { name: "清明节", image: "qingming.png", type: "solar", month: 4, day: 4, endMonth: 4, endDay: 6 },
    { name: "劳动节", image: "laborfestival.png", type: "solar", month: 5, day: 1, endMonth: 5, endDay: 5 },
    { name: "端午节", image: "dragenboat.png", type: "lunar", month: 5, day: 5 },
    { name: "中秋节", image: "midautumn.png", type: "lunar", month: 8, day: 15 },
    { name: "国庆节", image: "nationalday.png", type: "solar", month: 10, day: 1, endMonth: 10, endDay: 7 },
    { name: "圣诞节", image: "christmas.png", type: "solar", month: 12, day: 24, endMonth: 12, endDay: 25 }
  ];

  /* 纪念日：当天头图暂停，改为灰底文字（键为「月-日」） */
  var memorialDays = {
    "12-13": {
      text: "今日是南京大屠杀死难者国家公祭日，为缅怀逝去的同胞，今日头图功能暂停。",
      slogan: "牢记历史，不忘初心，吾辈自强。"
    },
    "9-18": {
      text: "曾经的今日侵华日军在辽宁沈阳发动震惊中外的九一八事变，为缅怀逝去的同胞，今图功能暂停。",
      slogan: "牢记历史，不忘初心，吾辈自强。"
    },
    "7-7": {
      text: "曾经的今日侵华日军在卢沟桥惊中外的七七，为缅怀逝去的同胞，今图功能暂停。",
      slogan: "牢记历史，不忘初心，吾辈自强。"
    }
  };

  /* 农历月份名称，用于解析浏览器返回的中文月份 */
  var lunarMonthNames = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];

  function getSeason(month) {
    if (month >= 3 && month <= 5) {
      return { key: "spring", label: "春" };
    }
    if (month >= 6 && month <= 8) {
      return { key: "summer", label: "夏" };
    }
    if (month >= 9 && month <= 11) {
      return { key: "autumn", label: "秋" };
    }
    return { key: "winter", label: "冬" };
  }

  /* 取当前日期的农历月、日；浏览器不支持农历时返回 null */
  function getLunarDate(date) {
    try {
      var formatter = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", { month: "long", day: "numeric" });
      var parts = formatter.formatToParts(date);
      var month = 0;
      var day = 0;
      var isLeap = false;

      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === "month") {
          var monthText = parts[i].value;
          if (monthText.indexOf("闰") !== -1) {
            isLeap = true;
            monthText = monthText.replace("闰", "");
          }
          var monthNum = monthText.match(/\d+/);
          month = monthNum ? parseInt(monthNum[0], 10) : lunarMonthNames.indexOf(monthText) + 1;
        } else if (parts[i].type === "day") {
          day = parseInt(parts[i].value, 10);
        }
      }

      if (!month || !day) {
        return null;
      }
      return { month: month, day: day, isLeap: isLeap };
    } catch (e) {
      return null;
    }
  }

  /* 将月日折算为可比较的数字，如 4 月 5 日 => 405 */
  function toKey(month, day) {
    return month * 100 + day;
  }

  function isInRange(key, startMonth, startDay, endMonth, endDay) {
    return key >= toKey(startMonth, startDay) && key <= toKey(endMonth, endDay);
  }

  /* 返回当前命中的节日规则，没有则返回 null */
  function matchFestival(now) {
    var solarKey = toKey(now.getMonth() + 1, now.getDate());
    var lunar = getLunarDate(now);

    for (var i = 0; i < festivalRules.length; i++) {
      var rule = festivalRules[i];
      var endMonth = rule.endMonth || rule.month;
      var endDay = rule.endDay || rule.day;

      if (rule.type === "lunar") {
        /* 闰月不按节日处理，避免同月出现两次 */
        if (!lunar || lunar.isLeap) {
          continue;
        }
        if (isInRange(toKey(lunar.month, lunar.day), rule.month, rule.day, endMonth, endDay)) {
          return rule;
        }
      } else if (isInRange(solarKey, rule.month, rule.day, endMonth, endDay)) {
        return rule;
      }
    }
    return null;
  }

  /* 计算当前应使用的头图地址与说明文字 */
  function getHeroImage(now) {
    var festival = matchFestival(now);
    if (festival) {
      return { src: HERO_DIR + festival.image, label: festival.name };
    }

    var month = now.getMonth() + 1;
    var season = getSeason(month);
    var isDay = now.getHours() >= dayStartHour && now.getHours() < dayEndHour;

    return {
      src: HERO_DIR + season.key + (isDay ? "day" : "night") + ".png",
      label: season.label + (isDay ? "日" : "夜")
    };
  }

  /* 返回当天命中的纪念日配置，没有则返回 null */
  function getMemorial(now) {
    var key = (now.getMonth() + 1) + "-" + now.getDate();
    return memorialDays[key] || null;
  }

  /* 切换纪念日灰底文字状态 */
  function updateMemorial(hero, memorial) {
    var block = hero.querySelector(".hero-memorial");

    if (!memorial) {
      hero.classList.remove("hero--memorial");
      if (block) {
        block.parentNode.removeChild(block);
      }
      return;
    }

    hero.classList.add("hero--memorial");
    if (!block) {
      block = document.createElement("div");
      block.className = "hero-memorial";
      block.innerHTML = '<div class="container hero-memorial-inner">' +
        '<p class="hero-memorial-text"></p>' +
        '<p class="hero-memorial-slogan"></p>' +
        '</div>';
      hero.appendChild(block);
    }
    block.querySelector(".hero-memorial-text").textContent = memorial.text;
    block.querySelector(".hero-memorial-slogan").textContent = memorial.slogan || "";
  }

  /* 解析配置文件：每行「键=值」，以 # 开头的行与空行会被忽略 */
  function parseConfig(text) {
    var result = { gray: "auto", stopHero: "auto", reason: "", line2: "", music: "auto", copy: "auto" };
    var lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line || line.charAt(0) === "#") {
        continue;
      }

      var index = line.indexOf("=");
      if (index === -1) {
        continue;
      }

      var key = line.slice(0, index).trim().toLowerCase();
      var value = line.slice(index + 1).trim();

      if (key === "gray") {
        result.gray = parseMode(value);
      } else if (key === "stop_hero") {
        result.stopHero = parseMode(value);
      } else if (key === "reason") {
        result.reason = value;
      } else if (key === "line2") {
        result.line2 = value;
      } else if (key === "music") {
        result.music = parseMode(value);
      } else if (key === "copy") {
        result.copy = parseMode(value);
      }
    }

    return result;
  }

  /* 开关取值：on 开启 / off 关闭 / auto 按内置节日与纪念日规则 */
  function parseMode(value) {
    value = value.toLowerCase();
    if (value === "on" || value === "1" || value === "true" || value === "yes") {
      return "on";
    }
    if (value === "off" || value === "0" || value === "false" || value === "no") {
      return "off";
    }
    return "auto";
  }

  /* 读取配置文件；读取失败（如 file:// 下打开）则继续使用内置规则 */
  function loadConfig() {
    if (!window.fetch) {
      return;
    }

    fetch(CONFIG_URL + "?t=" + new Date().getTime(), { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("config not found");
        }
        return response.text();
      })
      .then(function (text) {
        siteConfig = parseConfig(text);
        updateHero();
      })
      .catch(function () {
        /* 忽略读取失败，保持内置规则 */
      });
  }

  function updateHero() {
    var hero = document.querySelector(".hero");
    var heroImg = document.querySelector(".hero-bg");
    if (!hero || !heroImg) {
      return;
    }

    var now = new Date();
    var autoMemorial = getMemorial(now);
    var grayMode = siteConfig ? siteConfig.gray : "auto";
    var stopMode = siteConfig ? siteConfig.stopHero : "auto";

    /* gray：on 强制变灰，off 关闭，auto 按内置纪念日 */
    var gray = grayMode === "on" || (grayMode === "auto" && !!autoMemorial);

    /* music：on 强制播放，off 关闭，auto 在纪念日当天不播放 */
    var musicMode = siteConfig ? siteConfig.music : "auto";
    var musicEnabled = musicMode === "on" || (musicMode === "auto" && !autoMemorial);
    document.dispatchEvent(new CustomEvent("dcmusicchange", { detail: { enabled: musicEnabled } }));

    /* copy：on 显示复制按钮，off 隐藏，auto 在纪念日当天隐藏 */
    var copyMode = siteConfig ? siteConfig.copy : "auto";
    var copyEnabled = copyMode === "on" || (copyMode === "auto" && !autoMemorial);
    document.dispatchEvent(new CustomEvent("dccopychange", { detail: { enabled: copyEnabled } }));

    /* stop_hero：on 强制停用头图，off 关闭，auto 按内置纪念日 */
    var memorial = null;
    if (stopMode === "on") {
      memorial = {
        text: siteConfig.reason ? "因" + siteConfig.reason + "，头图功能暂停。" : "头图功能暂停。",
        slogan: siteConfig.line2
      };
    } else if (stopMode === "auto") {
      memorial = autoMemorial;
    }

    updateMemorial(hero, memorial);

    /* 开启变灰时首页整体变灰 */
    document.body.classList.toggle("is-memorial", gray && document.body.classList.contains("home-page"));

    /* 头图停用时不再切换图片 */
    if (memorial) {
      return;
    }

    var current = getHeroImage(now);
    if (heroImg.getAttribute("data-hero-src") === current.src) {
      return;
    }

    heroImg.setAttribute("data-hero-src", current.src);
    heroImg.src = current.src;
    heroImg.alt = current.label + "头图";
  }

  updateHero();
  loadConfig();

  /* 每分钟检查一次，跨过昼夜分界、节日零点或配置改动时自动更新 */
  window.setInterval(updateHero, 60000);
  /* 每 5 分钟重新读取一次配置，改完 txt 无需重启浏览器 */
  window.setInterval(loadConfig, 300000);
})();
