/* =========================================================
   Dimension City · 手机版交互
   ---------------------------------------------------------
   1. 页眉北京时间 / 公历日期 / 农历
   2. 汉堡导航菜单
   3. 信息中心、下载页的胶囊标签切换
   4. 页脚「桌面版」入口
   5. 底部随机名言与名言栏高度测量
   6. 回到顶部按钮
   7. 左下角网易云音乐播放器
   ========================================================= */
(function () {
  "use strict";

  /* ========== 1. 页眉日期、农历与时间 ========== */
  (function () {
    var dateEl = document.getElementById("clockDate");
    var timeEl = document.getElementById("clockTime");
    var lunarEl = document.getElementById("clockLunar");
    if (!dateEl || !timeEl || !lunarEl) {
      return;
    }

    var weekNames = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
    var lunarMonthNames = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
    var lunarDayNames = ["初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十",
      "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十",
      "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十"];

    function pad(num) {
      return num < 10 ? "0" + num : "" + num;
    }

    /* 借助浏览器内置的中国农历历法换算，输出如「农历十一月初五」 */
    function getLunarText(date) {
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
          return "";
        }
        return "农历" + (isLeap ? "闰" : "") + lunarMonthNames[month - 1] + lunarDayNames[day - 1];
      } catch (e) {
        return "";
      }
    }

    function updateClock() {
      var now = new Date();
      dateEl.textContent = "现在是北京时间 " + now.getFullYear() + "年" + (now.getMonth() + 1) + "月" + now.getDate() + "日 " + weekNames[now.getDay()];
      timeEl.textContent = pad(now.getHours()) + "时" + pad(now.getMinutes()) + "分" + pad(now.getSeconds()) + "秒";

      var lunarText = getLunarText(now);
      lunarEl.textContent = lunarText;
      lunarEl.style.display = lunarText ? "" : "none";
    }

    updateClock();
    window.setInterval(updateClock, 1000);
  })();

  /* ========== 2. 汉堡导航菜单 ========== */
  (function () {
    var toggle = document.getElementById("navToggle");
    var menu = document.getElementById("navMenu");
    if (!toggle || !menu) {
      return;
    }

    function setMenu(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      menu.hidden = !open;
    }

    toggle.addEventListener("click", function () {
      setMenu(menu.hidden);
    });

    /* 点击菜单项后自动收起 */
    menu.addEventListener("click", function (event) {
      var link = event.target.closest ? event.target.closest("a") : null;
      if (link) {
        setMenu(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !menu.hidden) {
        setMenu(false);
      }
    });
  })();

  /* ========== 3. 信息中心 / 下载页：胶囊标签切换文章 ========== */
  (function () {
    var tabs = document.querySelectorAll(".article-tab");
    var panels = document.querySelectorAll(".article-main");
    if (!tabs.length || !panels.length) {
      return;
    }

    function showArticle(targetId) {
      for (var i = 0; i < panels.length; i++) {
        panels[i].classList.toggle("is-active", panels[i].id === targetId);
      }
      for (var j = 0; j < tabs.length; j++) {
        var isActive = tabs[j].getAttribute("data-target") === targetId;
        tabs[j].classList.toggle("is-active", isActive);
        tabs[j].setAttribute("aria-selected", isActive ? "true" : "false");
      }
    }

    for (var k = 0; k < tabs.length; k++) {
      tabs[k].addEventListener("click", function () {
        showArticle(this.getAttribute("data-target"));
      });
    }
  })();

  /* ========== 4. 页脚「桌面版」入口 ========== */
  (function () {
    var link = document.getElementById("desktopLink");
    if (!link) {
      return;
    }

    link.addEventListener("click", function () {
      try {
        /* 只在本次会话内使用桌面版，关闭浏览器后手机自动跳转会恢复 */
        sessionStorage.setItem("dc-force-desktop", "1");
      } catch (e) {
        /* 隐私模式下无法写入时忽略，链接仍可跳转 */
      }
    });
  })();

  /* ========== 5. 底部随机名言 + 名言栏高度测量 ========== */
  (function () {
    var bar = document.querySelector(".quote-bar");
    if (!bar) {
      return;
    }

    var contentEl = document.getElementById("quoteContent");
    var sourceEl = document.getElementById("quoteSource");
    var currentIndex = -1;

    /* 名言库：与桌面版一致，可自由增删 */
    var quotes = [
      { text: "天行健，君子以自强不息。", source: "摘自《周易》" },
      { text: "宝剑锋从磨砺出，梅花香自苦寒来。", source: "摘自《警世贤文》" },
      { text: "不积跬步，无以至千里；不积小流，无以成江海。", source: "摘自《荀子·劝学》" },
      { text: "千磨万击还坚劲，任尔东西南北风。", source: "摘自郑燮《竹石》" },
      { text: "长风破浪会有时，直挂云帆济沧海。", source: "摘自李白《行路难》" },
      { text: "路漫漫其修远兮，吾将上下而求索。", source: "摘自屈原《离骚》" },
      { text: "业精于勤，荒于嬉；行成于思，毁于随。", source: "摘自韩愈《进学解》" },
      { text: "少年易老学难成，一寸光阴不可轻。", source: "摘自朱熹《偶成》" },
      { text: "有志者，事竟成。", source: "摘自《后汉书·耿弇传》" },
      { text: "天生我材必有用，千金散尽还复来。", source: "摘自李白《将进酒》" }
    ];

    /* 名言栏高度会随文案行数变化，实时写入 --quote-h，
       保证左下角音乐按钮与右下角回到顶部按钮始终在其上方 */
    function updateQuoteHeight() {
      var height = Math.ceil(bar.getBoundingClientRect().height);
      if (height > 0) {
        document.documentElement.style.setProperty("--quote-h", height + "px");
      }
    }

    function showRandomQuote() {
      var nextIndex = Math.floor(Math.random() * quotes.length);
      if (quotes.length > 1) {
        while (nextIndex === currentIndex) {
          nextIndex = Math.floor(Math.random() * quotes.length);
        }
      }
      currentIndex = nextIndex;
      contentEl.textContent = quotes[nextIndex].text;
      sourceEl.textContent = "—— " + quotes[nextIndex].source;
      updateQuoteHeight();
    }

    showRandomQuote();
    window.setInterval(showRandomQuote, 10000); /* 每 10 秒随机切换一条 */

    if (window.ResizeObserver) {
      new ResizeObserver(updateQuoteHeight).observe(bar);
    }
    window.addEventListener("resize", updateQuoteHeight);
    window.addEventListener("orientationchange", function () {
      window.setTimeout(updateQuoteHeight, 200);
    });
    window.setTimeout(updateQuoteHeight, 300);
  })();

  /* ========== 6. 回到顶部按钮 ========== */
  (function () {
    var toTop = document.getElementById("toTop");
    if (!toTop) {
      return;
    }

    function toggleToTop() {
      if (window.pageYOffset > 300) {
        toTop.classList.add("is-visible");
      } else {
        toTop.classList.remove("is-visible");
      }
    }

    window.addEventListener("scroll", toggleToTop);
    toggleToTop();
  })();

  /* ========== 6-1. 复制按钮（随机复制一段内容） ========== */
  (function () {
    var btn = document.getElementById("copyBtn");
    if (!btn) {
      return;
    }
    var tip = document.getElementById("copyTip");
    var texts = [
      "%%32|5x636B7xE8jjmcnGnPp5rktCuyx7x9zn;0a0s5O5zfcjOp9tUwWx3;tT;",
      "%%29|0B0w1xeFgvjeooq0v8w7yJ;0njzkpn6pNpVrPsj;hDnmoDtU;",
      "%%36|5O5x7xEanPqDrkvnwj;2h2l5Z667m7sg3nHp9quqzwh;2p7a;",
      "%%32|5C5xrktC;p9pVquqYtGtJvlw8x1x2x3yP;tM;7awc"
    ];
    var timer = null;

    /* 复制结果提示，1.6 秒后自动消失 */
    function showTip(text) {
      tip.textContent = text;
      btn.classList.add("is-copied");
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        btn.classList.remove("is-copied");
      }, 1600);
    }

    /* 不支持 Clipboard API 时的兼容写法 */
    function fallbackCopy(text) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e) {}
      document.body.removeChild(area);
      return ok;
    }

    btn.addEventListener("click", function () {
      var text = texts[Math.floor(Math.random() * texts.length)];
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () {
          showTip("已复制");
        }).catch(function () {
          showTip(fallbackCopy(text) ? "已复制" : "复制失败");
        });
      } else {
        showTip(fallbackCopy(text) ? "已复制" : "复制失败");
      }
    });

    /* hero.js 读取 config.txt 后通过 dccopychange 事件通知显示或隐藏 */
    document.addEventListener("dccopychange", function (event) {
      btn.hidden = !event.detail.enabled;
    });
  })();

  /* ========== 7. 左下角网易云音乐播放器 ========== */
  (function () {
    var player = document.getElementById("musicPlayer");
    if (!player) {
      return;
    }
    var toggle = document.getElementById("musicToggle");
    var panel = document.getElementById("musicPanel");
    var body = document.getElementById("musicBody");
    var closeBtn = document.getElementById("musicClose");
    var loaded = false;

    /* 从链接或纯 ID 中取出歌单 ID，与桌面版规则一致 */
    function getPlaylistId() {
      var value = (player.getAttribute("data-playlist") || "").replace(/\s+/g, "");
      if (/^\d+$/.test(value)) {
        return value;
      }
      var match = value.match(/[?&#]id=(\d+)/) || value.match(/\/playlist\/(\d+)/);
      return match ? match[1] : "";
    }

    /* 创建 iframe（auto=1），进入页面即尝试自动播放 */
    function buildPlayer() {
      if (loaded) {
        return;
      }
      var id = getPlaylistId();
      if (!id) {
        body.innerHTML = '<p class="music-tip">请在 index.html 中给 data-playlist 填写网易云歌单链接或歌单 ID。</p>';
        return;
      }

      var iframe = document.createElement("iframe");
      iframe.src = "https://music.163.com/outchain/player?type=0&id=" + id + "&auto=1&height=430";
      iframe.width = "100%";
      iframe.height = "430";
      iframe.frameBorder = "0";
      iframe.allow = "autoplay; encrypted-media";
      iframe.title = "网易云音乐歌单";
      body.appendChild(iframe);

      var link = document.createElement("a");
      link.className = "music-link";
      link.href = "https://music.163.com/#/playlist?id=" + id;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "在网易云音乐中打开歌单";
      body.appendChild(link);

      loaded = true;
    }

    function setOpen(open) {
      player.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
      if (open) {
        buildPlayer();
      }
    }

    toggle.addEventListener("click", function () {
      setOpen(panel.hidden);
    });

    closeBtn.addEventListener("click", function () {
      setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    });

    /* hero.js 读取 config.txt 后通过 dcmusicchange 事件通知：
       music=on 强制播放；off 关闭；auto（默认）纪念日当天不播放 */
    function applyMusicEnabled(enabled) {
      player.hidden = !enabled;
      if (!enabled) {
        setOpen(false);
        body.innerHTML = "";
        loaded = false;
        return;
      }
      buildPlayer();
    }

    document.addEventListener("dcmusicchange", function (event) {
      applyMusicEnabled(event.detail.enabled);
    });
  })();
})();
