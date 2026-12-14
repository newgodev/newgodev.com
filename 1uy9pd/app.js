(() => {
  "use strict";

  const FALLBACK_QS = [
    {
      diff: "easy",
      q: "仁愛謙和的第一個重點是？",
      type: "mc",
      choices: ["強調財利", "強調武力", "強調法治", "強調仁愛"],
      answer: "強調仁愛",
      near: ["仁愛", "愛人", "仁"],
      hint: "為君為臣為民的思想基礎。",
      explain: "心存仁愛，行為才高尚。"
    },
    {
      diff: "easy",
      q: "魚與熊掌不能兼得時，孟子教人？",
      type: "mc",
      choices: ["捨義取生", "兩者都不要", "先求財利", "捨生取義"],
      answer: "捨生取義",
      near: ["取義", "捨生取義"],
      hint: "生命＝魚；義＝熊掌。",
      explain: "義禮比生命更重要（守底線）。"
    },
    {
      diff: "easy",
      q: "以德服人，對方通常會？",
      type: "mc",
      choices: ["暫時屈服", "立刻造反", "心悅誠服", "完全不理"],
      answer: "心悅誠服",
      near: ["誠心信服", "真心服"],
      hint: "對比以力服人。",
      explain: "德服＝心服；力服＝被迫。"
    }
  ];

  function bank() {
    const q = window.MX5_QUESTIONS;
    return Array.isArray(q) && q.length ? q : FALLBACK_QS;
  }

  const $ = (id) => document.getElementById(id);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 3G 第5組組員座號（11、26、28、30）自動排除於抽籤轉盤外 */
  const CLASS_MAX = 30;
  const GROUP_EXCLUDED = Object.freeze([11, 26, 28, 30]);
  const EXCLUDED_SET = new Set(GROUP_EXCLUDED);
  const numbers = Array.from({ length: CLASS_MAX }, (_, i) => i + 1).filter(
    (n) => !EXCLUDED_SET.has(n)
  );

  /* Motion map: one unique enter pattern per slide (fx-* class on .slide)
     1 cover  Aurelian rise + SVG draw + foil + splash
     2 map    Volcán slap sticker bank (40ms)
     3 vote   Stillwater perspective tilt from both sides + VS spin
     4 scenes skew-sweep left→right + tag pop
     5 mirror spin-in + sheen streak + reflect cards from right
     6 scale  tip spring beam + fish swim / bear drop + bar grow
     7 stamp  Volcán stamp slam (one by one)
     8 weigh  lamp pendulum drop + halberd thrust + VS impact
     9 chain  chip chain pop + arrow draw + virtue flip-down
     10 stats count-up + drop-from-top + alternating side slides
     11 close zoom-out title + gold rule draw + slide-in kicker
     Wheel: canvas rAF ease-out + game-enter nudge + hub land pop */
  const SLIDES = [
    {
      tone: "dark",
      fx: "cover",
      motion: "cover-rise+draw+foil+splash",
      html: `<div class="slide-inner hero" data-enter="cover">
        <div class="cover-rise">
          <p class="kicker">循道中學 · 中三 3G · 第5組</p>
          <h1 class="foil-title">孟子：仁愛謙和</h1>
          <p class="lead">仁愛謙和 · 三反其身 · 捨生取義 · 以德服人 · 天賦尊嚴</p>
          <p class="click-hint">下一頁開始 · 全螢幕更穩</p>
        </div>
        <div class="hero-media">
          <img src="./assets/art/hero-cover.jpg" alt="孟子專題封面">
          <svg class="draw-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 4 H96 V96 H4 Z"/></svg>
          <div class="aura" aria-hidden="true"></div>
          <div class="splash" data-splash aria-hidden="true"></div>
        </div>
      </div>`
    },
    {
      tone: "light",
      fx: "map",
      motion: "slap-sticker-40ms",
      html: `<div class="slide-inner" data-enter="map">
        <p class="kicker">範圍地圖 · 撳卡睇例子</p>
        <h2>第5組重點一覽</h2>
        <div class="map-grid">
          <article class="map-card" data-tap style="--i:0;--r:-4"><h3><span class="status-dot"></span>仁愛謙和</h3><p>仁愛、恭敬謙讓、和為貴</p><p class="eg">例子：share 筆記；排隊唔插隊；輸完都唔互怪</p></article>
          <article class="map-card" data-tap style="--i:1;--r:3"><h3><span class="status-dot"></span>三反其身</h3><p>唔順利 → 先反省仁／智／敬</p><p class="eg">例子：朋友疏遠 → 先問自己做得夠唔夠</p></article>
          <article class="map-card" data-tap style="--i:2;--r:-2"><h3><span class="status-dot"></span>捨生取義</h3><p>魚＝舒服；熊掌＝義 → 取義</p><p class="eg">例子：唔抄功課；見欺負要出聲</p></article>
          <article class="map-card" data-tap style="--i:3;--r:5"><h3><span class="status-dot"></span>德服 vs 力服</h3><p>心悅誠服 vs 暫時俯首</p><p class="eg">例子：公道帶頭 vs 罰分恐嚇</p></article>
          <article class="map-card" data-tap style="--i:4;--r:-3"><h3><span class="status-dot"></span>天賦尊嚴</h3><p>憐憫＋羞恥 → 仁義人格</p><p class="eg">例子：扶跌倒＝惻隱；厭抄襲＝羞惡</p></article>
          <article class="map-card" data-tap style="--i:5;--r:2"><h3><span class="status-dot"></span>《孟子》</h3><p>七篇語錄；君子美德</p><p class="eg">例子：幫人進步；講到做到</p></article>
        </div>
        <p class="click-hint">撳每一格 → 出校園例子</p>
      </div>`
    },
    {
      tone: "dark",
      fx: "vote",
      motion: "perspective-tilt-both-sides",
      html: `<div class="slide-inner" data-enter="vote">
        <p class="kicker">開場互動 · 全班投票</p>
        <h2>如果你是班長，你揀邊種？</h2>
        <p class="lead">撳左邊或右邊作答。</p>
        <div class="vs">
          <button type="button" class="vs-card" data-vote="force">
            <img class="prop" src="./assets/art/halberd.png?v=20261202g" alt="武力">
            <h3>以力服人</h3>
            <p>靠武力／恐嚇強迫<br>→ <strong>暫時俯首</strong></p>
          </button>
          <div class="vs-mid">VS</div>
          <button type="button" class="vs-card" data-vote="virtue">
            <img class="prop lamp" src="./assets/art/lamp.png?v=20261202g" alt="德行">
            <h3>以德服人</h3>
            <p>公道／帶頭／聽意見<br>→ <strong>心悅誠服</strong></p>
          </button>
        </div>
        <div class="quote" data-vote-msg>孟子：君子應該以德服人，不能由外力強迫。（撳卡先）</div>
      </div>`
    },
    {
      tone: "light",
      fx: "scenes",
      motion: "skew-sweep-LtoR",
      html: `<div class="slide-inner" data-enter="scenes">
        <p class="kicker">仁愛謙和 · 三點精神</p>
        <h2>義禮的主要精神</h2>
        <div class="grid3">
          <article class="scene" data-tap style="--i:0;--r:-6"><span class="tag">一</span><h3>仁愛</h3><p>為君、為臣、為民都應遵守。心存仁愛，行為高尚而且偉大，不管在甚麼環境。</p><p class="secret">例子：把筆記分給未抄到的同學。</p></article>
          <article class="scene" data-tap style="--i:1;--r:4"><span class="tag">二</span><h3>恭敬與謙讓</h3><p>恭敬待人對事 → 得到信任，不招恥辱和失誤。互相尊重、謙讓 → 矛盾消解、衝突可避免。</p><p class="secret">例子：排隊不插隊；輸了也不互相怪責。</p></article>
          <article class="scene" data-tap style="--i:2;--r:-3"><span class="tag">三</span><h3>和為貴</h3><p>和平安定是心願，前提是仁愛之心。沒有愛人的心，就不會有符合義禮的行為，社會也就難以達至和平安定。</p><p class="secret">例子：先有愛人的心，才有義禮的行為。</p></article>
        </div>
        <p class="note-warn">教課注意：頁11第二點末尾有排版錯接，不要當成正確論點。正確因果在第三點。</p>
      </div>`
    },
    {
      tone: "dark",
      fx: "mirror",
      motion: "mirror-spin+sheen+slide-from-right",
      html: `<div class="slide-inner sanfan" data-enter="mirror">
        <button type="button" class="mirror-wrap" data-mirror aria-label="銅鏡：三反其身">
          <img src="./assets/art/bronze-mirror.png" alt="青銅鏡">
          <span class="sheen" aria-hidden="true"></span>
        </button>
        <div>
          <p class="kicker">三反其身</p>
          <h2>對自己的行為再三反省</h2>
          <div class="reflect-card" data-reflect style="--i:0"><b>愛人不親</b> → 反省「仁」</div>
          <div class="reflect-card" data-reflect style="--i:1"><b>治人不得</b> → 反省「智」</div>
          <div class="reflect-card" data-reflect style="--i:2"><b>禮人不答</b> → 反省「敬」</div>
          <blockquote class="quote">只要自己的身心都端正了，天下的人自然會向你歸順。</blockquote>
        </div>
      </div>`
    },
    {
      tone: "light",
      fx: "scale",
      motion: "tip-spring+swim+drop+bar-grow",
      html: `<div class="slide-inner" data-enter="scale">
        <p class="kicker">生命與義禮 · 《告子上》</p>
        <h2>捨魚取熊掌 · 捨生取義</h2>
        <div class="scale-stage">
          <div class="scale-item"><img class="anim-float" src="./assets/art/fish.png" alt="魚"><p>魚 · 生命</p></div>
          <div>
            <div class="scale-beam" aria-hidden="true"></div>
            <div class="bars">
              <div><small>生命</small><div class="bar-line"><i></i></div></div>
              <div><small>義禮</small><div class="bar-line right"><i></i></div></div>
            </div>
          </div>
          <div class="scale-item"><img class="anim-float d2" src="./assets/art/bear-vessel.png" alt="熊掌"><p>熊掌 · 義</p></div>
        </div>
        <blockquote class="quote">孟子曰：「魚，我所欲也；熊掌，亦我所欲也，二者不可得兼，捨魚而取熊掌者也。生，亦我所欲也；義，亦我所欲也。二者不可得兼，捨生而取義者也。」（《孟子・告子上》）</blockquote>
        <p class="click-hint">原文用「捨魚」「捨生」，跟筆記。</p>
      </div>`
    },
    {
      tone: "dark",
      fx: "stamp",
      motion: "stamp-slam-sequence",
      html: `<div class="slide-inner" data-enter="stamp">
        <p class="kicker">校園印章 · 撳卡蓋印</p>
        <h2>捨生取義 · 君子美德落地</h2>
        <p class="lead">價值次序，不是魯莽送死。撳卡蓋印。</p>
        <div class="grid2">
          <article class="scene stamp-card" data-stamp style="--i:0;--r:-6"><h3>考試 · 傳答案</h3><p>同學叫你傳答案。捨的是怕得罪人，取的是誠信。你拒絕，並約同學一齊溫習。</p><div class="stamp">誠</div></article>
          <article class="scene stamp-card" data-stamp style="--i:1;--r:5"><h3>操場 · 欺負</h3><p>看見有人被欺負，不要裝看不見。告訴老師，或站在被欺負的人旁邊。</p><div class="stamp">勇</div></article>
          <article class="scene stamp-card" data-stamp style="--i:2;--r:-4"><h3>成人之美</h3><p>同學做得好，真心恭喜，唔搶功。</p><div class="stamp">美</div></article>
          <article class="scene stamp-card" data-stamp style="--i:3;--r:3"><h3>正直不投機</h3><p>唔靠走捷徑換分；守底線。</p><div class="stamp">正</div></article>
        </div>
      </div>`
    },
    {
      tone: "light",
      fx: "weigh",
      motion: "lamp-pendulum+halberd-thrust",
      html: `<div class="slide-inner" data-enter="weigh">
        <p class="kicker">以德服人</p>
        <h2>主觀覺悟，不能外力強迫</h2>
        <div class="vs">
          <div class="vs-card"><img class="prop lamp" src="./assets/art/lamp.png?v=20261202g" alt="燈，代表德行"><h3>王者 · 德行</h3><p>→ 心悅誠服</p></div>
          <div class="vs-mid">VS</div>
          <div class="vs-card"><img class="prop" src="./assets/art/halberd.png?v=20261202g" alt="戟，代表武力"><h3>霸者 · 武力</h3><p>→ 暫時俯首</p></div>
        </div>
        <p class="quote">君子應該以德服人。</p>
      </div>`
    },
    {
      tone: "dark",
      fx: "chain",
      motion: "chip-chain+arrow-draw+flip-down",
      html: `<div class="slide-inner" data-enter="chain">
        <p class="kicker">人格論 · 天賦尊嚴</p>
        <h2>憐憫＋羞恥 → 尊嚴人格</h2>
        <div class="flow">
          <span class="chip" style="--r:-4">憐憫之心</span><span class="arrow">→</span>
          <span class="chip" style="--r:3">羞恥之心</span><span class="arrow">→</span>
          <span class="chip" style="--r:-2">仁義之心</span><span class="arrow">→</span>
          <span class="chip" style="--r:5">尊嚴人格</span>
        </div>
        <div class="virtue-grid">
          <span style="--i:0;--r:-3">成人之美，與人為善</span>
          <span style="--i:1;--r:4">寬容，見人長處</span>
          <span style="--i:2;--r:-5">言行一致，真誠</span>
          <span style="--i:3;--r:2">正直，不投機</span>
          <span style="--i:4;--r:-2">正確認識自己</span>
          <span style="--i:5;--r:3">面對讚賞或誹謗，清醒坦蕩</span>
        </div>
      </div>`
    },
    {
      tone: "light",
      fx: "stats",
      motion: "count-up+drop+side-slides",
      html: `<div class="slide-inner" data-enter="stats">
        <p class="kicker">《孟子》簡介</p>
        <h2>語錄體 · 七篇</h2>
        <div class="stat-row">
          <div class="stat" style="--i:0"><b data-count="7">0</b><span>篇</span></div>
          <div class="stat" style="--i:1"><b data-count="261">0</b><span>章</span></div>
          <div class="stat" style="--i:2"><b data-count="34600">0</b><span>餘字</span></div>
          <div class="stat" style="--i:3"><b data-count="70">0</b><span>餘家注</span></div>
        </div>
        <div class="timeline">
          <article style="--i:0"><h3>說一 · 自著</h3><p>孟子自己撰寫。</p></article>
          <article style="--i:1"><h3>說二 · 弟子記述</h3><p>萬章、公孫丑等所記。韓愈主此說。</p></article>
          <article style="--i:2"><h3>說三 · 合著</h3><p>孟子與其弟子一起寫成。</p></article>
        </div>
        <p class="quote">語錄體。七篇：梁惠王、公孫丑、滕文公、離婁、萬章、告子、盡心。篇名取篇首二三字，各分上下。261章，約34600餘字。漢文帝曾立傳記博士，其後取消。韓愈於唐代推崇孟子。注家七十餘家。</p>
      </div>`
    },
    {
      tone: "dark",
      fx: "close",
      motion: "zoom-out+rule-draw+kicker-slide",
      html: `<div class="slide-inner" data-enter="close">
        <p class="kicker">收束</p>
        <h1 class="gold-title">仁愛謙和 · 天賦尊嚴</h1>
        <span class="rule" aria-hidden="true"></span>
        <p class="lead">今日記住：仁愛 → 謙讓 → 和；反省自己；捨生取義守底線；以德服人；憐憫與羞恥立人格。</p>
        <p class="quote">下一站：轉盤問答（已自動排除第5組 11、26、28、30 號）。抽座號後，題目在轉盤旁邊展開，沒有彈窗。</p>
        <p class="click-hint">撳「轉盤問答」或再撳下一頁</p>
      </div>`
    }
  ];

  let idx = 0;
  let mode = "deck";
  let used = new Set();
  let absent = new Set();
  let history = [];
  let qLock = false;
  let rotation = 0;
  let spinning = false;
  let spinToken = 0;
  let spinRaf = 0;
  let picked = null;
  let score = 0;
  let played = 0;
  let current = null;
  let pendingQuestion = null;
  let pickedChoice = null;
  let qOutcome = null; // null | "yes" | "no"
  let diffFilter = "all";
  let qOrder = [];
  let qPos = -1;
  let muted = false;
  let reshuffleArmed = false;
  let reshuffleTimer = 0;
  let enterTimers = [];
  let enterRafs = [];

  try {
    muted = localStorage.getItem("mx5_1uy9pd_muted") === "1";
  } catch (_) {}

  const COLORS = [
    "#1f6b55", "#2f8f72", "#c45a3b", "#8a5a2b", "#3d6b8a",
    "#6a3d72", "#8a3d5a", "#4a5a6a", "#6b4a1f", "#2a5a4a"
  ];

  const deckEl = $("deck");
  const gameEl = $("game");
  const deckNav = $("deckNav");
  const canvas = $("wheel");
  const ctx = canvas.getContext("2d");
  let offscreen = null;

  function show(el) {
    if (el) el.classList.remove("is-hide");
  }
  function hide(el) {
    if (el) el.classList.add("is-hide");
  }

  function clearEnterEffects() {
    enterTimers.forEach((id) => window.clearTimeout(id));
    enterTimers = [];
    enterRafs.forEach((id) => window.cancelAnimationFrame(id));
    enterRafs = [];
  }

  function cancelActiveSpin() {
    spinToken += 1;
    if (spinRaf) {
      window.cancelAnimationFrame(spinRaf);
      spinRaf = 0;
    }
    spinning = false;
  }

  function syncSpinControls() {
    const left = aliveIndexes().length;
    const disabled = spinning || qLock || left < 1;
    const spinBtn = $("spinBtn");
    const hub = $("hub");
    if (spinBtn) {
      spinBtn.disabled = disabled;
      if (spinning) {
        spinBtn.textContent = "轉動中…";
      } else if (left < 1 && !qLock) {
        spinBtn.textContent = numbers.length + " 位同學已抽完";
      } else {
        spinBtn.textContent = "轉盤抽人";
      }
    }
    if (hub) hub.disabled = disabled;
  }

  function syncMuteUI() {
    const btn = $("muteBtn");
    if (!btn) return;
    btn.textContent = muted ? "🔇 靜音" : "🔊 音效";
    btn.setAttribute("aria-pressed", muted ? "true" : "false");
  }

  function disarmReshuffle() {
    reshuffleArmed = false;
    if (reshuffleTimer) {
      window.clearTimeout(reshuffleTimer);
      reshuffleTimer = 0;
    }
    const btn = $("reshuffleBtn");
    if (btn) {
      btn.classList.remove("reshuffle-confirm");
      btn.textContent = "重設轉盤";
    }
  }

  /** Restart slide-specific cookbook enter (class toggle). */
  function playEnter(slideEl) {
    clearEnterEffects();
    if (!slideEl) return;
    slideEl.scrollTop = 0;
    slideEl.classList.remove("enter-on");
    void slideEl.offsetWidth;
    if (!reduced) slideEl.classList.add("enter-on");

    const splash = slideEl.querySelector("[data-splash]");
    if (splash && !reduced) {
      splash.classList.remove("animate");
      void splash.offsetWidth;
      splash.classList.add("animate");
    }

    const sheen = slideEl.querySelector(".mirror-wrap .sheen");
    if (sheen && !reduced) {
      sheen.classList.remove("run");
      void sheen.offsetWidth;
      sheen.classList.add("run");
    }

    // Volcán stamps: auto slap-open on enter, staggered
    const stamps = slideEl.querySelectorAll("[data-stamp]");
    stamps.forEach((card, i) => {
      card.classList.remove("open");
      if (reduced) {
        card.classList.add("open");
        return;
      }
      const tid = window.setTimeout(() => {
        card.classList.add("open");
      }, 260 + i * 320);
      enterTimers.push(tid);
    });

    if (slideEl.querySelector("[data-count]")) runCountUp(slideEl);
  }

  function runCountUp(root) {
    if (!root) return;
    root.querySelectorAll("[data-count]").forEach((el) => {
      const target = Number(el.getAttribute("data-count")) || 0;
      if (reduced) {
        el.textContent = String(target);
        return;
      }
      let t0 = null;
      const dur = 900;
      function frame(now) {
        if (t0 === null) t0 = now;
        const p = Math.max(0, Math.min(1, (now - t0) / dur));
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) {
          const rid = requestAnimationFrame(frame);
          enterRafs.push(rid);
        }
      }
      const rid = requestAnimationFrame(frame);
      enterRafs.push(rid);
    });
  }

  function wireInteractiveCard(card, onActivate) {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-expanded", card.classList.contains("open") ? "true" : "false");
    card.addEventListener("click", onActivate);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        onActivate();
      }
    });
  }

  function wireSlide(slideEl) {
    slideEl.querySelectorAll("[data-tap]").forEach((card) => {
      wireInteractiveCard(card, () => {
        const isOpen = card.classList.toggle("open");
        card.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    });
    slideEl.querySelectorAll("[data-stamp]").forEach((card) => {
      wireInteractiveCard(card, () => {
        card.classList.remove("open");
        void card.offsetWidth;
        card.classList.add("open");
        card.setAttribute("aria-expanded", "true");
      });
    });
    slideEl.querySelectorAll("[data-vote]").forEach((btn) => {
      if (!btn.querySelector(".splash")) {
        const splash = document.createElement("span");
        splash.className = "splash";
        splash.setAttribute("aria-hidden", "true");
        btn.appendChild(splash);
      }
      btn.addEventListener("click", () => {
        slideEl.querySelectorAll("[data-vote]").forEach((b) => b.classList.remove("picked"));
        btn.classList.add("picked");
        const splash = btn.querySelector(".splash");
        if (splash && !reduced) {
          splash.classList.remove("animate");
          void splash.offsetWidth;
          splash.classList.add("animate");
        }
        const msg = slideEl.querySelector("[data-vote-msg]");
        if (!msg) return;
        if (btn.getAttribute("data-vote") === "virtue") {
          msg.textContent = "王者以德行令人心悅誠服。這是主觀覺悟，不能由外力強迫。君子應該以德服人。";
        } else {
          msg.textContent = "霸者以武力使人暫時俯首。力只服口，心服先要主觀覺悟。";
        }
      });
    });
    const mirror = slideEl.querySelector("[data-mirror]");
    if (mirror) {
      mirror.addEventListener("click", () => {
        slideEl.querySelectorAll("[data-reflect]").forEach((card, i) => {
          card.classList.remove("lit", "anim-pop");
          const tid = window.setTimeout(() => {
            card.classList.add("lit", "anim-pop");
          }, reduced ? 0 : 40 + i * 80);
          enterTimers.push(tid);
        });
        const sheen = mirror.querySelector(".sheen");
        if (!sheen || reduced) return;
        sheen.classList.remove("run");
        void sheen.offsetWidth;
        sheen.classList.add("run");
      });
    }
  }

  function renderSlides() {
    deckEl.innerHTML = "";
    SLIDES.forEach((s, i) => {
      const el = document.createElement("section");
      el.className = "slide tone-" + s.tone + " fx-" + s.fx + (i === 0 ? " on" : "");
      el.dataset.motion = s.motion || "";
      el.innerHTML = s.html;
      wireSlide(el);
      deckEl.appendChild(el);
    });
    updateDeckUI();
  }

  function updateDeckUI() {
    const slides = deckEl.querySelectorAll(".slide");
    slides.forEach((el, i) => {
      const on = i === idx;
      el.classList.toggle("on", on);
      if (on) playEnter(el);
      else el.classList.remove("enter-on");
    });
    $("pageLabel").textContent = idx + 1 + " / " + SLIDES.length;
    const prevBtn = $("prevBtn");
    const nextBtn = $("nextBtn");
    if (prevBtn) prevBtn.disabled = idx === 0;
    if (nextBtn) {
      nextBtn.textContent = idx === SLIDES.length - 1 ? "進入轉盤 →" : "下一頁";
    }
    const bar = $("progressBar");
    if (bar) bar.style.width = ((idx + 1) / SLIDES.length) * 100 + "%";
  }

  function setMode(next) {
    if (next === "deck" && spinning) {
      cancelActiveSpin();
      setHubState(picked != null ? "landed" : "idle", picked);
      syncSpinControls();
    }
    mode = next;
    $("modeDeck").classList.toggle("on", mode === "deck");
    $("modeGame").classList.toggle("on", mode === "game");
    const bar = $("progressBar");
    if (mode === "deck") {
      show(deckEl);
      hide(gameEl);
      gameEl.classList.remove("game-enter");
      if (deckNav) deckNav.classList.remove("is-hide");
      updateDeckUI();
    } else {
      clearEnterEffects();
      hide(deckEl);
      show(gameEl);
      if (deckNav) deckNav.classList.add("is-hide");
      if (bar) bar.style.width = "100%";
      $("pageLabel").textContent = "轉盤";
      gameEl.classList.remove("game-enter");
      void gameEl.offsetWidth;
      if (!reduced) gameEl.classList.add("game-enter");
      bakeWheel();
      drawWheel();
      syncSpinControls();
    }
  }

  $("modeDeck").onclick = () => setMode("deck");
  $("modeGame").onclick = () => setMode("game");
  $("prevBtn").onclick = () => {
    if (mode === "game") {
      setMode("deck");
      return;
    }
    if (idx > 0) {
      idx -= 1;
      updateDeckUI();
    }
  };
  $("nextBtn").onclick = () => {
    if (mode === "game") return;
    if (idx < SLIDES.length - 1) {
      idx += 1;
      updateDeckUI();
    } else setMode("game");
  };
  $("toGameBtn").onclick = () => setMode("game");

  function randInt(max) {
    if (max <= 0) return 0;
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % max;
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function normAngle(a) {
    const t = Math.PI * 2;
    a %= t;
    return a < 0 ? a + t : a;
  }
  function rotationForIndex(i, n) {
    const arc = (Math.PI * 2) / n;
    return normAngle(-(i * arc + arc * 0.5));
  }
  function indexAtPointer(rot, n) {
    const arc = (Math.PI * 2) / n;
    return Math.floor(normAngle(-rot) / arc) % n;
  }

  /* Crisp 840x840 offscreen bitmap wheel with gold bezel & rim pins */
  function bakeWheel() {
    const n = numbers.length;
    offscreen = document.createElement("canvas");
    offscreen.width = canvas.width;
    offscreen.height = canvas.height;
    const octx = offscreen.getContext("2d");
    const cx = offscreen.width / 2;
    const cy = offscreen.height / 2;
    const outerR = cx - 6;
    const r = cx - 18;
    const arc = (Math.PI * 2) / n;
    octx.clearRect(0, 0, offscreen.width, offscreen.height);

    // Outer gold bezel ring
    octx.beginPath();
    octx.arc(cx, cy, outerR, 0, Math.PI * 2);
    octx.fillStyle = "#c89649";
    octx.fill();

    for (let i = 0; i < n; i++) {
      const start = i * arc - Math.PI / 2;
      const end = start + arc;
      octx.beginPath();
      octx.moveTo(cx, cy);
      octx.arc(cx, cy, r, start, end);
      octx.closePath();
      const seat = numbers[i];
      const taken = used.has(seat);
      const isAbs = absent.has(seat);
      const mid = start + arc / 2;
      octx.fillStyle = taken ? (isAbs ? "#3a2d2b" : "#444d48") : COLORS[i % COLORS.length];
      octx.fill();
      octx.strokeStyle = "rgba(0,0,0,.28)";
      octx.lineWidth = 2;
      octx.stroke();

      octx.save();
      octx.translate(cx, cy);
      octx.rotate(mid + Math.PI / 2);
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillStyle = taken ? "#9f9b91" : "#ffffff";
      octx.font = "700 30px 'Noto Sans TC', system-ui, sans-serif";
      octx.fillText(String(seat), 0, -(r - 44));
      octx.restore();
    }

    // Rim pins on every wedge boundary for clear visual motion
    for (let i = 0; i < n; i++) {
      const ang = i * arc - Math.PI / 2;
      const px = cx + Math.cos(ang) * (r + 5);
      const py = cy + Math.sin(ang) * (r + 5);
      octx.beginPath();
      octx.arc(px, py, 3.5, 0, Math.PI * 2);
      octx.fillStyle = "#fff5dc";
      octx.fill();
    }
  }

  function drawWheel() {
    if (!offscreen) bakeWheel();
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.drawImage(offscreen, -cx, -cy);
    ctx.restore();
  }

  let audioCtx = null;
  function unlockAudio() {
    if (muted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    } catch (_) {}
  }

  function tickSound() {
    if (muted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") return;
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.frequency.value = 680 + randInt(220);
      g.gain.value = 0.032;
      o.connect(g);
      g.connect(audioCtx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.045);
      o.stop(audioCtx.currentTime + 0.055);
    } catch (_) {}
  }

  function landSound() {
    if (muted || reduced) return;
    try {
      if (!audioCtx || audioCtx.state === "suspended") return;
      const now = audioCtx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = "triangle";
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, now + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.05, now + i * 0.06 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.24);
        o.connect(g);
        g.connect(audioCtx.destination);
        o.start(now + i * 0.06);
        o.stop(now + i * 0.06 + 0.26);
      });
    } catch (_) {}
  }

  function aliveIndexes() {
    const out = [];
    for (let i = 0; i < numbers.length; i++) {
      if (!used.has(numbers[i])) out.push(i);
    }
    return out;
  }

  function updateLeft() {
    const el = $("leftPill");
    if (el) el.textContent = String(aliveIndexes().length);
  }

  function renderHistory() {
    const row = $("historyRow");
    if (!row) return;
    if (!history.length) {
      row.hidden = true;
      row.innerHTML = "";
      return;
    }
    row.hidden = false;
    row.innerHTML =
      '<span class="history-label">已抽：</span>' +
      history
        .map((item) =>
          item.absent
            ? '<span class="hist-chip is-absent" title="缺席跳過">' + esc(item.seat) + "號(缺)</span>"
            : '<span class="hist-chip">' + esc(item.seat) + "號</span>"
        )
        .join("");
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (ch) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
    ));
  }

  function oralHit(q, text) {
    const groups = Array.isArray(q.groups) ? q.groups : [];
    const need = q.need || 1;
    const t = String(text || "").replace(/\s+/g, "");
    if (!t) return false;
    if (!groups.length) {
      return (q.near || []).some((w) => t.includes(String(w).replace(/\s+/g, "")));
    }
    let n = 0;
    groups.forEach((g) => {
      if (g.some((w) => t.includes(String(w).replace(/\s+/g, "")))) n += 1;
    });
    return n >= need;
  }

  function filteredBank() {
    const all = bank();
    if (diffFilter === "all") return all;
    const sub = all.filter((q) => (q.diff || "easy") === diffFilter);
    return sub.length ? sub : all;
  }

  function pullQuestion() {
    if (pendingQuestion) {
      current = pendingQuestion;
      pendingQuestion = null;
      return;
    }
    const b = filteredBank();
    if (!qOrder.length || qPos >= qOrder.length - 1) {
      const next = shuffle(b);
      if (current && next.length > 1 && next[0] === current) next.push(next.shift());
      qOrder = next;
      qPos = 0;
    } else {
      qPos += 1;
    }
    current = qOrder[qPos] || b[0];
  }

  function renderInlineQuestion() {
    pullQuestion();
    played += 1;
    $("playedPill").textContent = String(played);
    pickedChoice = null;
    qOutcome = null;
    qLock = true;
    syncSpinControls();

    const box = $("qInline");
    box.classList.remove("is-empty");
    const d = current.diff || "easy";
    const diffLabel = d === "easy" ? "易" : d === "medium" ? "中" : "難";
    const isMc = current.type === "mc" && Array.isArray(current.choices);
    const letters = ["A", "B", "C", "D", "E", "F"];

    let body = "";
    if (isMc) {
      const opts = shuffle(current.choices);
      body = '<div class="choices" id="qChoices">' + opts.map((c, i) => (
        '<button type="button" data-value="' + esc(c) + '"><b>' + letters[i] + ".</b> " + esc(c) + "</button>"
      )).join("") + "</div>";
    } else {
      body = '<div class="oral-box"><label for="oralInput">可打關鍵句，或直接口述</label>' +
        '<textarea id="oralInput" spellcheck="false" placeholder="打到要點即可，或直接口述由組員／老師評分"></textarea>' +
        '<button type="button" class="btn" id="checkOral">對一對關鍵詞</button>' +
        '<p id="oralNote" class="oral-note" hidden></p></div>';
    }

    box.innerHTML =
      '<span class="pill">座號 ' + esc(picked) + "</span>" +
      '<span class="pill">' + diffLabel + "</span>" +
      "<h3>" + esc(current.q) + "</h3>" +
      body +
      '<div class="wheel-actions">' +
      '<button type="button" class="btn accent" id="showAnsBtn">' + (isMc ? "睇答案" : "睇參考答案") + "</button>" +
      '<button type="button" class="btn ghost" id="hintBtn">提示</button>' +
      '<button type="button" class="btn warn" id="skipAbsentBtn">缺席／換人重抽</button></div>' +
      '<div class="hint-box is-hide" id="hintBox"></div>' +
      '<div class="answer-box is-hide" id="ansBox"></div>' +
      '<div class="judge-status is-hide" id="judgeStatus" aria-live="polite"></div>' +
      '<div class="mark-row">' +
      '<button type="button" class="btn primary" id="markYes">口述答中／近似 (+1)</button>' +
      '<button type="button" class="btn ghost" id="markNo">未答中</button>' +
      '<button type="button" class="btn" id="doneQ">完成，繼續抽</button></div>';

    function showAnswer() {
      const ab = $("ansBox");
      if (!ab) return;
      ab.classList.remove("is-hide");
      const nearList = (current.near || []).map(esc).join("／");
      ab.innerHTML =
        "<h4>參考答案</h4><p>" + esc(current.answer || "") + "</p>" +
        (nearList ? "<p><small>近似也算：" + nearList + "</small></p>" : "") +
        "<p>" + esc(current.explain || "") + "</p>";
    }

    function revealMcChoices() {
      const choices = box.querySelector("#qChoices");
      if (!choices) return;
      choices.querySelectorAll("button").forEach((btn) => {
        btn.classList.remove("ok", "bad");
        if (btn.dataset.value === current.answer) btn.classList.add("ok");
        else if (pickedChoice && btn.dataset.value === pickedChoice) btn.classList.add("bad");
        btn.disabled = true;
      });
    }

    function setOutcome(nextOutcome) {
      if (qOutcome !== nextOutcome) {
        if (nextOutcome === "yes" && qOutcome !== "yes") score += 1;
        else if (nextOutcome === "no" && qOutcome === "yes") score = Math.max(0, score - 1);
        qOutcome = nextOutcome;
        $("scorePill").textContent = String(score);
      }
      showAnswer();
      revealMcChoices();

      const st = $("judgeStatus");
      if (st) {
        st.classList.remove("is-hide", "ok", "no");
        if (qOutcome === "yes") {
          st.classList.add("ok");
          st.textContent = "✅ 已計分（+1 分）— 如撳錯可改撳「未答中」";
        } else {
          st.classList.add("no");
          st.textContent = "❌ 本題未計分 — 如口述近似可改撳「口述答中／近似」";
        }
      }
      const yesBtn = $("markYes");
      const noBtn = $("markNo");
      const doneBtn = $("doneQ");
      const skipBtn = $("skipAbsentBtn");
      if (yesBtn) yesBtn.classList.toggle("is-selected", qOutcome === "yes");
      if (noBtn) noBtn.classList.toggle("is-selected", qOutcome === "no");
      if (doneBtn) doneBtn.classList.add("accent");
      if (skipBtn) skipBtn.disabled = true;
    }

    const choices = box.querySelector("#qChoices");
    if (choices) {
      choices.querySelectorAll("button").forEach((btn) => {
        btn.onclick = () => {
          if (qOutcome !== null) return;
          choices.querySelectorAll("button").forEach((x) => x.classList.remove("on"));
          btn.classList.add("on");
          pickedChoice = btn.dataset.value;
        };
      });
    }

    $("hintBtn").onclick = () => {
      const hb = $("hintBox");
      hb.classList.remove("is-hide");
      hb.textContent = "提示：" + (current.hint || "想想筆記重點。");
    };

    const showBtn = $("showAnsBtn");
    if (showBtn) {
      showBtn.onclick = () => {
        // If presenter clicked an MC choice first, grade immediately;
        // otherwise just reveal the reference answer WITHOUT locking manual oral scoring!
        if (isMc && pickedChoice != null && qOutcome === null) {
          setOutcome(pickedChoice === current.answer ? "yes" : "no");
        } else {
          showAnswer();
          revealMcChoices();
        }
      };
    }

    const checkOral = $("checkOral");
    if (checkOral) {
      checkOral.onclick = () => {
        const raw = ($("oralInput") && $("oralInput").value) || "";
        const note = $("oralNote");
        if (!raw.trim()) {
          if (note) {
            note.hidden = false;
            note.textContent = "未輸入文字——可直接口述，再由組員／老師撳下方評分。";
          }
          return;
        }
        const ok = oralHit(current, raw);
        if (note) {
          note.hidden = false;
          note.textContent = ok
            ? "打中的要點夠數，已先計一分。口述仍可由老師確認。"
            : "要點還未夠。可以補充再對，或由老師按口述直接評分。";
        }
        if (ok) setOutcome("yes");
      };
    }

    $("markYes").onclick = () => setOutcome("yes");
    $("markNo").onclick = () => setOutcome("no");

    $("skipAbsentBtn").onclick = () => {
      if (qOutcome !== null) return;
      const skippedSeat = picked;
      absent.add(skippedSeat);
      for (let i = history.length - 1; i >= 0; i--) {
        if (history[i].seat === skippedSeat && !history[i].absent) {
          history[i].absent = true;
          break;
        }
      }
      played = Math.max(0, played - 1);
      $("playedPill").textContent = String(played);
      pendingQuestion = current;
      qLock = false;
      picked = null;
      setHubState("idle");
      bakeWheel();
      drawWheel();
      updateLeft();
      renderHistory();
      syncSpinControls();
      const left = aliveIndexes().length;
      box.classList.add("is-empty");
      box.innerHTML =
        left > 0
          ? '<p class="q-placeholder is-info">座號 ' + esc(skippedSeat) + " 號已標記缺席（保留同一題目）。請撳轉盤或空白鍵另抽一位同學！</p>"
          : '<p class="q-placeholder is-info">全部 ' + numbers.length + " 位同學已抽完，請撳「重設轉盤」重新開始。</p>";
    };

    $("doneQ").onclick = () => {
      qLock = false;
      syncSpinControls();
      const left = aliveIndexes().length;
      box.classList.add("is-empty");
      box.innerHTML =
        left > 0
          ? '<p class="q-placeholder is-info">本題完成！撳「轉盤抽人」或空白鍵抽下一位同學（尚餘 ' + left + " 位）。</p>"
          : '<p class="q-placeholder is-info">全部 ' + numbers.length + " 位同學已抽完！可撳「重設轉盤」開始新一輪。</p>";
    };

    // On tablet/mobile portrait, gently keep question visible after landing
    if (window.innerWidth <= 980 && typeof box.scrollIntoView === "function") {
      try {
        box.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
      } catch (_) {}
    }
  }

  function setHubState(state, seat) {
    const hub = $("hub");
    const num = $("pickedNum");
    const label = $("hubLabel");
    const banner = $("pickBanner");
    hub.classList.remove("is-landed", "is-spinning");
    if (state === "landed") {
      num.textContent = String(seat);
      if (label) label.textContent = "座號";
      void hub.offsetWidth;
      hub.classList.add("is-landed");
      if (banner) {
        banner.hidden = false;
        banner.textContent = "抽中：座號 " + seat + " 號";
      }
    } else if (state === "spinning") {
      num.textContent = "…";
      if (label) label.textContent = "轉緊";
      hub.classList.add("is-spinning");
      if (banner) banner.hidden = true;
    } else {
      num.textContent = "?";
      if (label) label.textContent = "抽座號";
      if (banner) banner.hidden = true;
    }
  }

  function spin() {
    if (spinning || qLock) return;
    const alive = aliveIndexes();
    if (!alive.length) return;
    disarmReshuffle();
    unlockAudio();
    spinning = true;
    spinToken += 1;
    const myToken = spinToken;
    syncSpinControls();
    setHubState("spinning");

    const n = numbers.length;
    const arc = (Math.PI * 2) / n;
    const intendedWin = alive[randInt(alive.length)];
    // Small natural offset strictly inside [0.22*arc, 0.78*arc] of the winning wedge
    const jitter = (Math.random() - 0.5) * arc * 0.56;
    const finalRot = normAngle(rotationForIndex(intendedWin, n) + jitter);
    const start = rotation;
    let delta = normAngle(finalRot - normAngle(start));
    if (delta < 0.0001) delta = Math.PI * 2;
    // Strictly INTEGER full turns so wheel decelerates smoothly into finalRot with ZERO last-frame jump!
    const extraTurns = 4 + randInt(3);
    const target = extraTurns * Math.PI * 2 + delta;
    const dur = reduced ? 300 : 2400;
    let t0 = null;
    let lastSeg = -1;
    const ease = (t) => 1 - Math.pow(1 - t, 3);

    function frame(now) {
      if (myToken !== spinToken) return;
      if (t0 === null) t0 = now;
      const p = Math.max(0, Math.min(1, (now - t0) / dur));
      rotation = start + target * ease(p);
      drawWheel();
      const seg = indexAtPointer(rotation, n);
      if (seg !== lastSeg) {
        if (!reduced) tickSound();
        lastSeg = seg;
      }
      if (p < 1) {
        spinRaf = requestAnimationFrame(frame);
      } else {
        spinRaf = 0;
        spinning = false;
        rotation = finalRot;
        const landed = indexAtPointer(rotation, n);
        picked = numbers[landed];
        used.add(picked);
        history.push({ seat: picked, absent: false });
        landSound();
        setHubState("landed", picked);
        bakeWheel();
        drawWheel();
        updateLeft();
        renderHistory();
        renderInlineQuestion();
      }
    }
    spinRaf = requestAnimationFrame(frame);
  }

  $("spinBtn").onclick = spin;
  $("hub").onclick = spin;

  const muteBtn = $("muteBtn");
  if (muteBtn) {
    muteBtn.onclick = () => {
      muted = !muted;
      try {
        localStorage.setItem("mx5_1uy9pd_muted", muted ? "1" : "0");
      } catch (_) {}
      syncMuteUI();
      if (!muted) unlockAudio();
    };
  }

  const diffBar = $("diffBar");
  if (diffBar) {
    diffBar.querySelectorAll("[data-diff]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const nextDiff = chip.getAttribute("data-diff") || "all";
        if (nextDiff === diffFilter) return;
        diffFilter = nextDiff;
        qOrder = [];
        qPos = -1;
        diffBar.querySelectorAll("[data-diff]").forEach((c) => {
          c.classList.toggle("on", c === chip);
        });
      });
    });
  }

  $("reshuffleBtn").onclick = () => {
    const hasProgress = used.size > 0 || played > 0 || score > 0 || spinning;
    if (hasProgress && !reshuffleArmed) {
      reshuffleArmed = true;
      const btn = $("reshuffleBtn");
      btn.classList.add("reshuffle-confirm");
      btn.textContent = "再撳確認重設？";
      reshuffleTimer = window.setTimeout(disarmReshuffle, 3500);
      return;
    }
    disarmReshuffle();
    cancelActiveSpin();
    used = new Set();
    absent = new Set();
    history = [];
    score = 0;
    played = 0;
    qLock = false;
    qOutcome = null;
    picked = null;
    current = null;
    pendingQuestion = null;
    pickedChoice = null;
    qOrder = [];
    qPos = -1;
    $("scorePill").textContent = "0";
    $("playedPill").textContent = "0";
    setHubState("idle");
    const box = $("qInline");
    if (box) {
      box.classList.add("is-empty");
      box.innerHTML = '<p class="q-placeholder">抽中座號後，題目會喺呢度出現。</p>';
    }
    updateLeft();
    renderHistory();
    bakeWheel();
    drawWheel();
    syncSpinControls();
  };

  window.addEventListener("keydown", (e) => {
    if (window.MX5FS && typeof window.MX5FS.isHelpOpen === "function" && window.MX5FS.isHelpOpen()) {
      return;
    }
    const tag = e.target && e.target.tagName;
    if (tag === "TEXTAREA" || tag === "INPUT") return;
    if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      if (window.MX5FS && typeof window.MX5FS.toggleFs === "function") window.MX5FS.toggleFs();
      return;
    }
    if (mode === "game") {
      if ((e.key === " " || e.code === "Space") && !spinning && !qLock && tag !== "BUTTON") {
        e.preventDefault();
        spin();
      }
      return;
    }
    if (tag === "BUTTON" && e.key === " ") return;
    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      $("nextBtn").click();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      $("prevBtn").click();
    } else if (e.key === "Home") {
      e.preventDefault();
      idx = 0;
      updateDeckUI();
    } else if (e.key === "End") {
      e.preventDefault();
      idx = SLIDES.length - 1;
      updateDeckUI();
    }
  });

  let touchX = 0;
  let touchY = 0;
  deckEl.addEventListener("touchstart", (e) => {
    const t = e.changedTouches[0];
    touchX = t.clientX;
    touchY = t.clientY;
  }, { passive: true });
  deckEl.addEventListener("touchend", (e) => {
    if (mode !== "deck") return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchX;
    const dy = t.clientY - touchY;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) $("nextBtn").click();
    else $("prevBtn").click();
  }, { passive: true });

  /* Read-only diagnostic state for automated QA */
  window.__MX5_DEBUG = {
    getState: () => ({
      numbers: numbers.slice(),
      excluded: GROUP_EXCLUDED.slice(),
      used: Array.from(used),
      absent: Array.from(absent),
      history: history.slice(),
      score,
      played,
      spinning,
      qLock,
      qOutcome,
      picked,
      diffFilter,
      idx,
      mode,
      rotation
    }),
    rotationForIndex,
    indexAtPointer,
    normAngle
  };

  try {
    renderSlides();
    syncMuteUI();
    bakeWheel();
    drawWheel();
    updateLeft();
    renderHistory();
    syncSpinControls();
    setMode("deck");
  } catch (err) {
    console.error("[1uy9pd]", err);
  }

  if (window.MX5FS && typeof window.MX5FS.wire === "function") {
    window.MX5FS.wire();
  }
})();
