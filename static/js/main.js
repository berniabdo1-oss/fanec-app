// @ts-nocheck
document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);

  const savedUserName = (localStorage.getItem("fanec_user_name") || "").trim();
  const isLoginPage = window.location.pathname.startsWith("/login");

  if (!savedUserName && !isLoginPage) {
    window.location.href = "/login";
    return;
  }

  const REACTIONS = [
    { type: "like", label: "أعجبني" },
    { type: "love", label: "أحببته" },
    { type: "care", label: "أهتم" },
    { type: "haha", label: "هاها" },
    { type: "wow", label: "واو" },
    { type: "sad", label: "أحزنني" }
  ];

  function stickerSvg(type, size = 22) {
    const s = size;
    switch (type) {
      case "like":
        return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#d4af37"/>
          <path d="M8 11h2.2l1.6-4.2c.3-.7 1.3-.5 1.3.3V10h2.6c.8 0 1.3.8 1.1 1.5l-1.1 4.2c-.2.7-.8 1.3-1.6 1.3H8V11zm-2 0h1.3v6H6v-6z" fill="#14100b"/>
        </svg>`;
      case "love":
        return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#e11d48"/>
          <path d="M12 18.2s-5.8-3.6-5.8-7.6c0-1.9 1.4-3.3 3.2-3.3 1.1 0 2.1.6 2.6 1.4.5-.8 1.5-1.4 2.6-1.4 1.8 0 3.2 1.4 3.2 3.3 0 4-5.8 7.6-5.8 7.6z" fill="#fff"/>
        </svg>`;
      case "care":
        return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#f59e0b"/>
          <circle cx="9.2" cy="10.2" r="1.4" fill="#14100b"/>
          <circle cx="14.8" cy="10.2" r="1.4" fill="#14100b"/>
          <path d="M8.5 13.5c1 1.6 6 1.6 7 0" fill="none" stroke="#14100b" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M12 18.8s-3.5-2.1-3.5-4.3c0-1.1.8-1.9 1.8-1.9.7 0 1.3.4 1.7.9.4-.5 1-.9 1.7-.9 1 0 1.8.8 1.8 1.9 0 2.2-3.5 4.3-3.5 4.3z" fill="#ef4444"/>
        </svg>`;
      case "haha":
        return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#facc15"/>
          <path d="M7.5 10.2l2-1.5-2-1.5M16.5 10.2l-2-1.5 2-1.5" fill="none" stroke="#14100b" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M7.5 13h9c0 3.2-2 5.4-4.5 5.4S7.5 16.2 7.5 13z" fill="#14100b"/>
          <path d="M9.5 16.5c.8 1 4.2 1 5 0" fill="#fb7185"/>
        </svg>`;
      case "wow":
        return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#fb923c"/>
          <circle cx="9" cy="9.8" r="1.6" fill="#14100b"/>
          <circle cx="15" cy="9.8" r="1.6" fill="#14100b"/>
          <ellipse cx="12" cy="15.2" rx="2.4" ry="3.2" fill="#14100b"/>
        </svg>`;
      case "sad":
        return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#eab308"/>
          <circle cx="9" cy="10" r="1.5" fill="#14100b"/>
          <circle cx="15" cy="10" r="1.5" fill="#14100b"/>
          <path d="M8.5 16.2c1.2-1.8 5.8-1.8 7 0" fill="none" stroke="#14100b" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M16.5 12.2c1.1 1.6 1.1 3 0 3.7-1.1-.7-1.1-2.1 0-3.7z" fill="#38bdf8"/>
        </svg>`;
      default:
        return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/>
          <path d="M8 14s1.5 2 4 2 4-2 4-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>`;
    }
  }

  function uiIconSvg(name, size = 16) {
    const s = size;
    if (name === "comment") {
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
    }
    if (name === "share") {
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`;
    }
    return "";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.add("hidden"), 2600);
  }

  let currentUser = {
    name: savedUserName || "مستخدم fanec",
    email: localStorage.getItem("fanec_user_email") || "member@fanec.app",
    bio: "عاشق الصحراء والتقنية • أهلاً بكم في fanec",
    avatar: "",
    cover: "",
    defaultVisibility: "public"
  };

  let serverStories = [];
  const stories = [
    { id: 1, name: "قصتك", isAdd: true },
    { id: 2, name: "سارة" },
    { id: 3, name: "كريم" },
    { id: 4, name: "ياسمين" },
    { id: 5, name: "عمر" }
  ];

  let profilePhotos = [];
  let profileReels = [
    {
      id: "rl-1",
      author: "سارة",
      title: "رمال الذهب عند الغروب",
      meta: "مقطع قصير • 1.2K مشاهدة",
      url: "",
      liked: false,
      likesCount: 24,
      sharesCount: 5,
      comments: [{ id: "rc-1", author: "كريم", text: "لقطة رائعة جداً!" }]
    },
    {
      id: "rl-2",
      author: "كريم",
      title: "ليالي الواحة والنجوم",
      meta: "مقطع قصير • 840 مشاهدة",
      url: "",
      liked: false,
      likesCount: 16,
      sharesCount: 3,
      comments: []
    }
  ];

  let activeReelIndex = 0;
  let openReportReelId = null;

  const friendsList = [];

  let groups = [
    { id: "g-desert", name: "مجتمع الواحة والصحراء", privacy: "public", desc: "مناقشات الثقافة والتقنية والرحلات.", joined: true },
    { id: "g-devs", name: "مطورو الويب والتطبيقات", privacy: "private", desc: "مشاركة المشاريع البرمجية والحلول.", joined: false }
  ];

  let notifications = [];

  const chatThreads = {};

  let activeChatContact = null;
  let activeProfileTab = "posts";
  let selectedPcOption = "photo";
  let selectedPcTag = "";

  let posts = [
    {
      id: "p-1",
      author: "سارة",
      time: "منذ 15 دقيقة",
      groupId: "g-desert",
      visibility: "public",
      text: "أهلاً بالجميع في النسخة الجديدة من fanec بطابع الصحراء الذهبي والزجاجي! جرّبوا التفاعلات الستة والردود المتداخلة.",
      mediaUrl: "",
      sharedFrom: null,
      reactions: { like: 4, love: 3, care: 1, haha: 0, wow: 1, sad: 0 },
      userReaction: null,
      comments: [
        {
          id: "c-101",
          author: "كريم",
          text: "التصميم والملصقات البرمجية ممتازة جداً.",
          replies: [
            { id: "r-201", author: "سارة", text: "شكراً لك يا كريم!" }
          ]
        }
      ]
    }
  ];

  function avatarInner(name, url) {
    const src = name === currentUser.name ? currentUser.avatar || url : url;
    return src
      ? `<img src="${escapeHtml(src)}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`
      : escapeHtml((name || "م").charAt(0));
  }

  function renderAvatars() {
    const initial = (currentUser.name || "ف").trim().charAt(0);
    const html = currentUser.avatar
      ? `<img src="${escapeHtml(currentUser.avatar)}" alt="${escapeHtml(currentUser.name)}" />`
      : escapeHtml(initial);

    if ($("composerAvatar")) $("composerAvatar").innerHTML = html;
    if ($("profileAvatarBig")) $("profileAvatarBig").innerHTML = html;
    if ($("profileBarAvatar")) $("profileBarAvatar").innerHTML = html;
    if ($("profileDisplayName")) $("profileDisplayName").textContent = currentUser.name;
    if ($("profileBioText")) $("profileBioText").textContent = currentUser.bio;

    if ($("profileCoverImg")) {
      if (currentUser.cover) {
        $("profileCoverImg").src = currentUser.cover;
        $("profileCoverImg").classList.remove("hidden");
      } else {
        $("profileCoverImg").removeAttribute("src");
        $("profileCoverImg").classList.add("hidden");
      }
    }

    if ($("setFullName")) $("setFullName").value = currentUser.name;
    if ($("setEmail")) $("setEmail").value = currentUser.email;
    if ($("setBio")) $("setBio").value = currentUser.bio;
    if ($("setAvatarUrl")) $("setAvatarUrl").value = currentUser.avatar;
    if ($("setCoverUrl")) $("setCoverUrl").value = currentUser.cover;
    if ($("setDefaultVisibility")) $("setDefaultVisibility").value = currentUser.defaultVisibility;
    if ($("postVisibilitySelect")) $("postVisibilitySelect").value = currentUser.defaultVisibility;
  }

  function showSettingsMenuOnly() {
    $("settingsMenuView")?.classList.remove("hidden");
    $("settingsDetailView")?.classList.add("hidden");
  }

  function openSettingsSubpage(stabName) {
    $("settingsMenuView")?.classList.add("hidden");
    $("settingsDetailView")?.classList.remove("hidden");
    document.querySelectorAll("#settingsDetailView .stab-panel").forEach((panel) => {
      panel.classList.toggle("hidden", panel.id !== `stab-${stabName}`);
    });
    if (stabName === "groups") renderGroups();
  }

  function isVideoUrl(url) {
    return /\.(mp4|webm|ogg)(\?.*)?$/i.test(String(url || "").trim());
  }

  function renderReelsPlayer() {
    const box = $("reelsPlayerContainer");
    if (!box) return;

    if (!profileReels.length) {
      box.innerHTML = `<p class="time" style="text-align:center;">لا توجد مقاطع ريلز متاحة حالياً.</p>`;
      return;
    }

    if (activeReelIndex < 0) activeReelIndex = profileReels.length - 1;
    if (activeReelIndex >= profileReels.length) activeReelIndex = 0;

    const reel = profileReels[activeReelIndex];
    const hasUrl = Boolean((reel.url || "").trim());
    const isVid = hasUrl && isVideoUrl(reel.url);

    let mediaHtml = "";
    if (isVid) {
      mediaHtml = `<video src="${escapeHtml(reel.url)}" controls playsinline preload="metadata"></video>`;
    } else if (hasUrl) {
      mediaHtml = `<img src="${escapeHtml(reel.url)}" alt="${escapeHtml(reel.title)}" />`;
    } else {
      mediaHtml = `
        <div class="reel-placeholder-visual">
          <span style="font-size:32px;">🎬</span>
          <strong style="font-size:16px;">${escapeHtml(reel.title)}</strong>
          <span class="time">${escapeHtml(reel.meta || "مقطع قصير")}</span>
        </div>
      `;
    }

    const commentsHtml = (reel.comments || []).map((c) => `
      <div class="comment-item">
        <div class="avatar mini">${avatarInner(c.author, c.avatar)}</div>
        <div class="comment-main">
          <div class="comment-bubble">
            <span class="comment-author">${escapeHtml(c.author)}</span>
            <span>${escapeHtml(c.text)}</span>
          </div>
        </div>
      </div>
    `).join("");

    const isReportOpen = openReportReelId === reel.id;

    box.innerHTML = `
      <div class="reel-stage" data-reel-id="${escapeHtml(reel.id)}">
        <div class="reel-header-meta">
          <div style="display:flex;align-items:center;gap:8px;">
            <div class="avatar small">${escapeHtml((reel.author || "ف").charAt(0))}</div>
            <div>
              <strong style="font-size:14px;">${escapeHtml(reel.author || currentUser.name)}</strong>
              <div class="time">${escapeHtml(reel.meta || "مقطع قصير")} (${activeReelIndex + 1} / ${profileReels.length})</div>
            </div>
          </div>
        </div>

        <div class="reel-media-frame">
          ${mediaHtml}
        </div>

        <div>
          <strong style="font-size:15px;display:block;margin-bottom:4px;">${escapeHtml(reel.title)}</strong>
          <div class="time">إعجابات: ${reel.likesCount} • مشاركات: ${reel.sharesCount} • تعليقات: ${(reel.comments || []).length}</div>
        </div>

        <div class="reel-actions-bar">
          <button type="button" class="action-btn ${reel.liked ? "reacted" : ""}" id="reelLikeBtn">
            ${stickerSvg("like", 16)}
            <span>${reel.liked ? "أعجبني" : "تفاعل"}</span>
          </button>

          <button type="button" class="action-btn" id="reelFocusCommentBtn">
            ${uiIconSvg("comment", 16)}
            <span>تعليق</span>
          </button>

          <button type="button" class="action-btn" id="reelShareBtn">
            ${uiIconSvg("share", 16)}
            <span>مشاركة</span>
          </button>

          <button type="button" class="action-btn" id="reelReportToggleBtn" style="color:var(--danger);">
            <span>🚩 إبلاغ</span>
          </button>
        </div>

        ${isReportOpen ? `
          <div class="reel-report-box">
            <strong style="font-size:13px;color:var(--danger);">إبلاغ عن هذا الريل</strong>
            <select id="reelReportReason">
              <option value="spam">محتوى مزعج أو غير مرغوب فيه</option>
              <option value="inappropriate">محتوى غير مناسب</option>
              <option value="copyright">انتهاك حقوق نشر</option>
            </select>
            <input type="text" id="reelReportNote" placeholder="تفاصيل إضافية (اختياري)..." />
            <div style="display:flex;gap:8px;justify-content:flex-end;">
              <button type="button" id="cancelReelReportBtn" class="btn-ghost" style="padding:5px 10px;font-size:12px;">إلغاء</button>
              <button type="button" id="confirmReelReportBtn" class="btn-gold" style="padding:5px 12px;font-size:12px;">إرسال البلاغ</button>
            </div>
          </div>
        ` : ""}

        <div class="comments-section" style="margin-top:4px;padding-top:8px;">
          ${commentsHtml}
          <form class="inline-form" id="reelCommentForm">
            <input type="text" id="reelCommentInput" placeholder="اكتب تعليقاً على الريل..." required />
            <button type="submit" class="btn-ghost" style="padding:6px 12px;font-size:12px;">إرسال</button>
          </form>
        </div>
      </div>
    `;

    $("reelLikeBtn")?.addEventListener("click", () => {
      reel.liked = !reel.liked;
      reel.likesCount += reel.liked ? 1 : -1;
      renderReelsPlayer();
    });

    $("reelFocusCommentBtn")?.addEventListener("click", () => {
      $("reelCommentInput")?.focus();
    });

    $("reelShareBtn")?.addEventListener("click", () => {
      reel.sharesCount += 1;
      posts.unshift({
        id: `p-${Date.now()}`,
        author: currentUser.name,
        time: "الآن",
        groupId: "",
        visibility: currentUser.defaultVisibility,
        text: `شارك ريل: ${reel.title}`,
        mediaUrl: hasUrl && !isVid ? reel.url : "",
        sharedFrom: { author: reel.author || "fanec", text: reel.title },
        reactions: { like: 0, love: 0, care: 0, haha: 0, wow: 0, sad: 0 },
        userReaction: null,
        comments: []
      });
      renderPosts();
      renderReelsPlayer();
      showToast("تمت مشاركة الريل في يومياتك");
    });

    $("reelReportToggleBtn")?.addEventListener("click", () => {
      openReportReelId = openReportReelId === reel.id ? null : reel.id;
      renderReelsPlayer();
    });

    $("cancelReelReportBtn")?.addEventListener("click", () => {
      openReportReelId = null;
      renderReelsPlayer();
    });

    $("confirmReelReportBtn")?.addEventListener("click", () => {
      openReportReelId = null;
      renderReelsPlayer();
      showToast("تم إرسال بلاغك بخصوص الريل");
    });

    $("reelCommentForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("reelCommentInput");
      const txt = (input?.value || "").trim();
      if (!txt) return;
      reel.comments = reel.comments || [];
      reel.comments.push({
        id: `rc-${Date.now()}`,
        author: currentUser.name,
        text: txt
      });
      renderReelsPlayer();
      showToast("تمت إضافة تعليقك");
    });
  }

  $("prevReelBtn")?.addEventListener("click", () => {
    activeReelIndex -= 1;
    openReportReelId = null;
    renderReelsPlayer();
  });

  $("nextReelBtn")?.addEventListener("click", () => {
    activeReelIndex += 1;
    openReportReelId = null;
    renderReelsPlayer();
  });

  function switchSection(sectionName) {
    history.replaceState(null, "", `#${sectionName}`);
    ["feed", "reels", "notifications", "chat", "profile", "settings"].forEach((sec) => {
      const el = $(`${sec}Section`);
      if (el) el.classList.toggle("hidden", sec !== sectionName);
    });
    $("profileComposerView")?.classList.add("hidden");

    document.querySelectorAll(".menu .nav-link, .mob-nav-btn[data-section]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.section === sectionName);
    });

    if (sectionName === "profile") renderProfileTab();
    if (sectionName === "reels") renderReelsPlayer();
    if (sectionName === "notifications") renderNotificationsPage();
    if (sectionName === "chat") {
      loadContactMessages(activeChatContact?.id);
      renderChatPage();
    }
    if (sectionName === "settings") showSettingsMenuOnly();
    if (sectionName === "feed") renderPosts();
  }

  document.querySelectorAll("[data-section]").forEach((btn) => {
    btn.addEventListener("click", () => switchSection(btn.dataset.section));
  });

  if ($("topChatBtn")) {
    $("topChatBtn").addEventListener("click", () => switchSection("chat"));
  }

  if ($("composerAvatar")) {
    $("composerAvatar").addEventListener("click", () => switchSection("profile"));
  }

  if ($("goSettingsBtn")) {
    $("goSettingsBtn").addEventListener("click", () => switchSection("settings"));
  }
  function renderStories() {
    const row = $("storiesRow");
    if (!row) return;
    const cards = [{ id: "add", author: "قصتك", isAdd: true }, ...serverStories];
    row.innerHTML = cards.map((st) => `
      <div class="story-card" data-story-id="${st.id}">
        <div class="avatar">${st.isAdd ? "+" : escapeHtml(st.author.charAt(0))}</div>
        <span class="story-name">${escapeHtml(st.author)}</span>
      </div>
    `).join("");
    row.querySelectorAll(".story-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        e.stopPropagation();
        const st = cards.find((x) => String(x.id) === card.dataset.storyId);
        if (!st.isAdd) return showToast(`${st.author}: ${st.text}`);
        const text = (prompt("اكتب نص قصتك الجديدة:") || "").trim();
        if (text) loadStories({ text });
      });
    });
  }

  async function loadStories(data) {
    const res = await fetch("/api/stories", data && {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
    }).catch(() => null);
    if (!res?.ok) return data && showToast("تعذّر حفظ القصة");
    serverStories = (await res.json()).stories;
    renderStories();
  }

  function renderGroupSelect() {
    const sel = $("postGroupSelect");
    if (!sel) return;
    const joined = groups.filter((g) => g.joined);
    sel.innerHTML = `<option value="">منشور عام</option>` + joined.map((g) => `
      <option value="${escapeHtml(g.id)}">${escapeHtml(g.name)} (${g.privacy === "private" ? "خاصة" : "عامة"})</option>
    `).join("");
  }

  function renderGroups() {
    renderGroupSelect();
    const list = $("groupsList");
    if (!list) return;
    list.innerHTML = groups.map((g) => `
      <div class="group-item">
        <div>
          <strong>${escapeHtml(g.name)}</strong>
          <span class="group-pill" style="margin-right:6px;">${g.privacy === "private" ? "مجموعة خاصة" : "مجموعة عامة"}</span>
          <p class="time" style="margin-top:4px;">${escapeHtml(g.desc || "بدون وصف")}</p>
        </div>
        <button type="button" class="${g.joined ? "btn-ghost" : "btn-gold"}" data-toggle-group="${escapeHtml(g.id)}">
          ${g.joined ? "مغادرة" : "انضمام"}
        </button>
      </div>
    `).join("");

    list.querySelectorAll("[data-toggle-group]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = groups.find((x) => x.id === btn.dataset.toggleGroup);
        if (!g) return;
        g.joined = !g.joined;
        renderGroups();
        showToast(g.joined ? `انضممت إلى ${g.name}` : `غادرت ${g.name}`);
      });
    });
  }

  if ($("createGroupBtn")) {
    $("createGroupBtn").addEventListener("click", () => {
      const name = ($("newGroupName")?.value || "").trim();
      const privacy = $("newGroupPrivacy")?.value || "public";
      const desc = ($("newGroupDesc")?.value || "").trim();
      if (!name) {
        showToast("يرجى إدخال اسم المجموعة");
        return;
      }
      groups.unshift({
        id: `g-${Date.now()}`,
        name,
        privacy,
        desc,
        joined: true
      });
      if ($("newGroupName")) $("newGroupName").value = "";
      if ($("newGroupDesc")) $("newGroupDesc").value = "";
      renderGroups();
      showToast("تم إنشاء المجموعة");
    });
  }

  if ($("toggleMediaBtn")) {
    $("toggleMediaBtn").addEventListener("click", () => {
      $("mediaUrlRow")?.classList.toggle("hidden");
    });
  }

  async function syncPostToBackend(payload) {
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.post || null;
    } catch (_) {
      return null;
    }
  }

  // حفظ التفاعل أو التعليق على المنشورات المخزنة في الخادم
  async function persistPost(post, action, data) {
    const id = String(post.id);
    if (!id.startsWith("db-")) return;
    try {
      const res = await fetch(`/api/posts/${id.slice(3)}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error();
    } catch (_) {
      showToast("تعذّر الحفظ");
    }
    await loadPostsFromBackend();
  }

  async function loadPostsFromBackend() {
    try {
      const res = await fetch("/api/posts");
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.posts) && data.posts.length) {
        posts = [...data.posts, ...posts.filter((p) => !String(p.id).startsWith("db-"))];
        renderPosts();
      }
    } catch (_) {}
  }

  if ($("publishBtn")) {
    $("publishBtn").addEventListener("click", async () => {
      const content = ($("postContent")?.value || "").trim();
      const mediaUrl = ($("postMediaUrl")?.value || "").trim();
      const groupId = $("postGroupSelect")?.value || "";
      const visibility = $("postVisibilitySelect")?.value || currentUser.defaultVisibility;

      if (!content && !mediaUrl) {
        showToast("اكتب شيئاً أو أرفق رابط وسائط أولاً");
        return;
      }

      const saved = await syncPostToBackend({
        author_name: currentUser.name,
        content,
        media_url: mediaUrl,
        visibility
      });

      if (!saved) {
        showToast("تعذّر النشر، حاول مجدداً");
        return;
      }

      const newPost = saved || {
        id: `p-${Date.now()}`,
        author: currentUser.name,
        time: "الآن",
        groupId,
        visibility,
        text: content,
        mediaUrl,
        sharedFrom: null,
        reactions: { like: 0, love: 0, care: 0, haha: 0, wow: 0, sad: 0 },
        userReaction: null,
        comments: []
      };
      newPost.groupId = groupId;

      posts.unshift(newPost);
      if ($("postContent")) $("postContent").value = "";
      if ($("postMediaUrl")) $("postMediaUrl").value = "";
      $("mediaUrlRow")?.classList.add("hidden");

      renderPosts();
      if ($("profileSection") && !$("profileSection").classList.contains("hidden")) {
        renderProfileTab();
      }
      showToast("تم نشر المنشور");
    });
  }

  function totalReactionsCount(post) {
    return Object.values(post.reactions || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  }

  function renderRepliesHtml(postId, comment) {
    const replies = comment.replies || [];
    if (!replies.length) return "";
    return `
      <div class="replies-list">
        ${replies.map((rep) => `
          <div class="comment-item">
            <div class="avatar mini">${escapeHtml((rep.author || "م").charAt(0))}</div>
            <div class="comment-main">
              <div class="comment-bubble">
                <span class="comment-author">${escapeHtml(rep.author)}</span>
                ${escapeHtml(rep.text)}
              </div>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderCommentsHtml(post) {
    const list = (post.comments || []).map((c) => `
      <div class="comment-item" data-comment-id="${escapeHtml(c.id)}">
        <div class="avatar mini">${avatarInner(c.author, c.avatar)}</div>
        <div class="comment-main">
          <div class="comment-bubble">
            <span class="comment-author">${escapeHtml(c.author)}</span>
            <span class="comment-text-body">${escapeHtml(c.text)}</span>
          </div>
          <div class="comment-tools">
            <button type="button" class="reply-toggle-btn" data-post-id="${escapeHtml(post.id)}" data-comment-id="${escapeHtml(c.id)}">رد</button>
            <button type="button" class="copy-comment-btn" data-text="${escapeHtml(c.text)}">نسخ</button>
            ${c.author === currentUser.name ? `
              <button type="button" class="edit-comment-btn" data-post-id="${escapeHtml(post.id)}" data-comment-id="${escapeHtml(c.id)}">تعديل</button>
              <button type="button" class="danger delete-comment-btn" data-post-id="${escapeHtml(post.id)}" data-comment-id="${escapeHtml(c.id)}">حذف</button>
            ` : ""}
          </div>
          <div class="reply-form-wrap hidden" id="reply-wrap-${escapeHtml(post.id)}-${escapeHtml(c.id)}">
            <form class="inline-form reply-submit-form" data-post-id="${escapeHtml(post.id)}" data-comment-id="${escapeHtml(c.id)}">
              <input type="text" placeholder="اكتب رداً على ${escapeHtml(c.author)}..." required />
              <button type="submit" class="btn-gold" style="padding:5px 10px;font-size:11.5px;">رد</button>
            </form>
          </div>
          ${renderRepliesHtml(post.id, c)}
        </div>
      </div>
    `).join("");

    return `
      <div class="comments-section">
        ${list}
        <form class="inline-form comment-submit-form" data-post-id="${escapeHtml(post.id)}">
          <input type="text" placeholder="اكتب تعليقاً..." required />
          <button type="submit" class="btn-ghost" style="padding:6px 12px;font-size:12px;">تعليق</button>
        </form>
      </div>
    `;
  }

  function renderPosts(customPosts = null) {
    const container = $("postsList");
    if (!container) return;
    const q = ($("searchInput")?.value || "").trim().toLowerCase();
    let list = customPosts || posts;

    if (q) {
      list = list.filter((p) =>
        (p.text || "").toLowerCase().includes(q) ||
        (p.author || "").toLowerCase().includes(q)
      );
    }

    if (!list.length) {
      container.innerHTML = `<div class="glass-card"><p class="time" style="text-align:center;">لا توجد منشورات مطابقة حالياً.</p></div>`;
      return;
    }

    container.innerHTML = list.map((post) => {
      const grp = groups.find((g) => g.id === post.groupId);
      const activeRx = REACTIONS.find((r) => r.type === post.userReaction);
      const rxCount = totalReactionsCount(post);
      const commentsTotal = (post.comments || []).reduce(
        (acc, c) => acc + 1 + ((c.replies && c.replies.length) || 0),
        0
      );

      return `
        <article class="glass-card" data-post-id="${escapeHtml(post.id)}">
          <div class="post-header">
            <div class="post-user">
              <div class="avatar small">${avatarInner(post.author, post.avatar)}</div>
              <div>
                <strong style="font-size:14px;">${escapeHtml(post.author)}</strong>
                <div class="time">${escapeHtml(post.time)} • ${post.visibility === "friends" ? "الأصدقاء" : "العامة"}</div>
              </div>
            </div>
            ${grp ? `<span class="group-pill">${escapeHtml(grp.name)}</span>` : ""}
          </div>

          ${post.text ? `<p class="post-text">${escapeHtml(post.text)}</p>` : ""}
          ${post.mediaUrl ? `<img class="post-media" loading="lazy" src="${escapeHtml(post.mediaUrl)}" alt="وسائط المنشور" />` : ""}

          ${post.sharedFrom ? `
            <div class="shared-preview">
              <strong>منشور مُعاد مشاركته من ${escapeHtml(post.sharedFrom.author)}:</strong>
              <p style="margin-top:4px;color:var(--muted);">${escapeHtml(post.sharedFrom.text || "")}</p>
            </div>
          ` : ""}

          <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:6px;">
            <span>${rxCount ? `تفاعلات (${rxCount})` : ""}</span>
            <span>${commentsTotal ? `${commentsTotal} تعليق/رد` : ""}</span>
          </div>

          <div class="post-actions">
            <div class="reaction-wrap">
              <button type="button" class="action-btn ${activeRx ? "reacted" : ""}" data-rx-toggle="${escapeHtml(post.id)}">
                ${activeRx ? stickerSvg(activeRx.type, 18) : stickerSvg("like", 18)}
                <span>${activeRx ? activeRx.label : "تفاعل"}</span>
              </button>
              <div class="reaction-picker hidden" id="picker-${escapeHtml(post.id)}">
                ${REACTIONS.map((rx) => `
                  <button type="button" class="rx-pick-btn" title="${rx.label}" data-post-id="${escapeHtml(post.id)}" data-rx="${rx.type}">
                    ${stickerSvg(rx.type, 24)}
                  </button>
                `).join("")}
              </div>
            </div>

            <button type="button" class="action-btn focus-comment-btn" data-post-id="${escapeHtml(post.id)}">
              ${uiIconSvg("comment", 16)}
              <span>تعليق</span>
            </button>

            <button type="button" class="action-btn share-post-btn" data-post-id="${escapeHtml(post.id)}">
              ${uiIconSvg("share", 16)}
              <span>مشاركة</span>
            </button>
          </div>

          ${renderCommentsHtml(post)}
        </article>
      `;
    }).join("");

    bindPostEvents(container);
  }

  function bindPostEvents(container) {
    container.querySelectorAll("[data-rx-toggle]").forEach((btn) => {
      let pressTimer = null;
      let longPressed = false;
      const pid = btn.dataset.rxToggle;
      const picker = $(`picker-${pid}`);

      function toggleDefaultLike() {
        const post = posts.find((p) => p.id === pid);
        if (!post) return;
        if (post.userReaction && post.reactions[post.userReaction] > 0) {
          post.reactions[post.userReaction] -= 1;
        }
        if (post.userReaction === "like") {
          post.userReaction = null;
        } else {
          post.userReaction = "like";
          post.reactions.like = (post.reactions.like || 0) + 1;
        }
        renderPosts();
        persistPost(post, "react", { kind: post.userReaction || "" });
      }

      function openPickerOnly() {
        container.querySelectorAll(".reaction-picker").forEach((p) => {
          if (p !== picker) p.classList.add("hidden");
        });
        picker?.classList.remove("hidden");
      }

      btn.addEventListener("pointerdown", (e) => {
        if (e.button && e.button !== 0) return;
        e.stopPropagation();
        longPressed = false;
        clearTimeout(pressTimer);
        pressTimer = setTimeout(() => {
          longPressed = true;
          openPickerOnly();
        }, 450);
      });

      btn.addEventListener("pointerup", (e) => {
        e.stopPropagation();
        clearTimeout(pressTimer);
        if (!longPressed) {
          const isPickerOpen = picker && !picker.classList.contains("hidden");
          if (isPickerOpen) {
            picker.classList.add("hidden");
          } else {
            toggleDefaultLike();
          }
        }
      });

      btn.addEventListener("pointercancel", () => clearTimeout(pressTimer));
      btn.addEventListener("pointerleave", () => clearTimeout(pressTimer));
      btn.addEventListener("contextmenu", (e) => e.preventDefault());
    });

    container.querySelectorAll(".rx-pick-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const post = posts.find((p) => p.id === btn.dataset.postId);
        if (!post) return;
        const chosen = btn.dataset.rx;

        if (post.userReaction && post.reactions[post.userReaction] > 0) {
          post.reactions[post.userReaction] -= 1;
        }
        if (post.userReaction === chosen) {
          post.userReaction = null;
        } else {
          post.userReaction = chosen;
          post.reactions[chosen] = (post.reactions[chosen] || 0) + 1;
        }
        renderPosts();
        persistPost(post, "react", { kind: post.userReaction || "" });
      });
    });

    container.querySelectorAll(".focus-comment-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const card = container.querySelector(`[data-post-id="${btn.dataset.postId}"]`);
        card?.querySelector(".comment-submit-form input")?.focus();
      });
    });

    container.querySelectorAll(".share-post-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const orig = posts.find((p) => p.id === btn.dataset.postId);
        if (!orig) return;
        if (String(orig.id).startsWith("db-")) {
          persistPost(orig, "share", { visibility: currentUser.defaultVisibility });
          return showToast("تمت مشاركة المنشور في يومياتك");
        }
        posts.unshift({
          id: `p-${Date.now()}`,
          author: currentUser.name,
          time: "الآن",
          groupId: "",
          visibility: currentUser.defaultVisibility,
          text: "",
          mediaUrl: orig.mediaUrl || "",
          sharedFrom: { author: orig.author, text: orig.text },
          reactions: { like: 0, love: 0, care: 0, haha: 0, wow: 0, sad: 0 },
          userReaction: null,
          comments: []
        });
        renderPosts();
        showToast("تمت مشاركة المنشور في يومياتك");
      });
    });

    container.querySelectorAll(".comment-submit-form").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = form.querySelector("input");
        const text = (input?.value || "").trim();
        if (!text) return;
        const post = posts.find((p) => p.id === form.dataset.postId);
        if (!post) return;
        post.comments.push({
          id: `c-${Date.now()}`,
          author: currentUser.name,
          text,
          replies: []
        });
        renderPosts();
        persistPost(post, "comments", { text });
      });
    });

    container.querySelectorAll(".reply-toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const wrap = $(`reply-wrap-${btn.dataset.postId}-${btn.dataset.commentId}`);
        wrap?.classList.toggle("hidden");
        wrap?.querySelector("input")?.focus();
      });
    });

    container.querySelectorAll(".reply-submit-form").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = form.querySelector("input");
        const text = (input?.value || "").trim();
        if (!text) return;
        const post = posts.find((p) => p.id === form.dataset.postId);
        const comment = post?.comments.find((c) => c.id === form.dataset.commentId);
        if (!comment) return;
        comment.replies = comment.replies || [];
        comment.replies.push({
          id: `r-${Date.now()}`,
          author: currentUser.name,
          text
        });
        renderPosts();
        persistPost(post, "comments", { text, parent: comment.id.slice(4) });
      });
    });

    container.querySelectorAll(".copy-comment-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const txt = btn.dataset.text || "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).catch(() => {});
        }
        showToast("تم نسخ التعليق");
      });
    });

    container.querySelectorAll(".edit-comment-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const post = posts.find((p) => p.id === btn.dataset.postId);
        const comment = post?.comments.find((c) => c.id === btn.dataset.commentId);
        if (!comment) return;
        const updated = prompt("تعديل التعليق:", comment.text);
        if (updated && updated.trim()) {
          comment.text = updated.trim();
          sendComment(comment, "", { text: comment.text });
          renderPosts();
          showToast("تم تعديل التعليق");
        }
      });
    });

    container.querySelectorAll(".delete-comment-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const post = posts.find((p) => p.id === btn.dataset.postId);
        if (!post) return;
        const target = post.comments.find((c) => c.id === btn.dataset.commentId);
        if (target) sendComment(target, "/delete", {});
        post.comments = post.comments.filter((c) => c.id !== btn.dataset.commentId);
        renderPosts();
        showToast("تم حذف التعليق");
      });
    });
  }
  document.addEventListener("click", () => {
    document.querySelectorAll(".reaction-picker").forEach((p) => p.classList.add("hidden"));
  });

  if ($("searchInput")) {
    $("searchInput").addEventListener("input", () => renderPosts());
  }

  function openProfileComposer() {
    $("profileSection")?.classList.add("hidden");
    $("profileComposerView")?.classList.remove("hidden");
    selectedPcOption = "photo";
    selectedPcTag = "";
    if ($("pcExtraFields")) $("pcExtraFields").classList.add("hidden");
    if ($("pcExtraInput")) $("pcExtraInput").value = "";
    if ($("pcTagBadge")) {
      $("pcTagBadge").textContent = "";
      $("pcTagBadge").classList.add("hidden");
    }
    if ($("pcAudienceSelect")) $("pcAudienceSelect").value = currentUser.defaultVisibility || "public";
    $("pcTextInput")?.focus();
  }

  $("openProfileComposerBtn")?.addEventListener("click", openProfileComposer);
  $("openProfileComposerSideBtn")?.addEventListener("click", openProfileComposer);

  $("backFromProfileComposerBtn")?.addEventListener("click", () => {
    $("profileComposerView")?.classList.add("hidden");
    $("profileSection")?.classList.remove("hidden");
    renderProfileTab();
  });

  document.querySelectorAll(".pc-option-btn[data-pc-opt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const opt = btn.dataset.pcOpt;
      selectedPcOption = opt;
      if (opt === "photo" || opt === "reel") {
        $("pcExtraFields")?.classList.remove("hidden");
        if ($("pcExtraInput")) {
          $("pcExtraInput").placeholder = opt === "photo" ? "ضع رابط الصورة..." : "ضع عنوان أو رابط الريل...";
          $("pcExtraInput").focus();
        }
      } else if (opt === "sticker") {
        selectedPcTag = "ملصق: ✨ نجمة الصحراء";
        if ($("pcTagBadge")) {
          $("pcTagBadge").textContent = selectedPcTag;
          $("pcTagBadge").classList.remove("hidden");
        }
        showToast("تم اختيار ملصق");
      } else if (opt === "status") {
        selectedPcTag = "الحالة: في رحلة إبداع";
        if ($("pcTagBadge")) {
          $("pcTagBadge").textContent = selectedPcTag;
          $("pcTagBadge").classList.remove("hidden");
        }
        showToast("تم تحديد الحالة");
      } else if (opt === "emoji") {
        if ($("pcTextInput")) {
          $("pcTextInput").value = `${$("pcTextInput").value} 🌟🐪✨`.trim();
          $("pcTextInput").focus();
        }
      } else if (opt === "mention") {
        const friendName = prompt("اكتب اسم الصديق للإشارة إليه:", "سارة");
        if (friendName && friendName.trim()) {
          selectedPcTag = `إشارة إلى: @${friendName.trim()}`;
          if ($("pcTagBadge")) {
            $("pcTagBadge").textContent = selectedPcTag;
            $("pcTagBadge").classList.remove("hidden");
          }
          if ($("pcTextInput")) {
            $("pcTextInput").value = `${$("pcTextInput").value} @${friendName.trim()}`.trim();
          }
        }
      }
    });
  });

  $("submitProfileComposerBtn")?.addEventListener("click", async () => {
    const textVal = ($("pcTextInput")?.value || "").trim();
    const extraVal = ($("pcExtraInput")?.value || "").trim();
    const audience = $("pcAudienceSelect")?.value || "public";
    const fullText = [textVal, selectedPcTag].filter(Boolean).join(" • ");

    if (!fullText && !extraVal) {
      showToast("اكتب شيئاً أو اختر وسائط أولاً");
      return;
    }

    if (selectedPcOption === "photo" && extraVal) {
      profilePhotos.unshift({ id: `ph-${Date.now()}`, url: extraVal, title: textVal || "صورة" });
    } else if (selectedPcOption === "reel" && (textVal || extraVal)) {
      profileReels.unshift({
        id: `rl-${Date.now()}`,
        author: currentUser.name,
        title: textVal || extraVal,
        meta: "مقطع قصير • جديد",
        url: extraVal,
        liked: false,
        likesCount: 0,
        sharesCount: 0,
        comments: []
      });
      activeReelIndex = 0;
      renderReelsPlayer();
    }

    const postVis = audience === "friends" ? "friends" : "public";
    const saved = await syncPostToBackend({
      author_name: currentUser.name,
      content: fullText || extraVal,
      media_url: selectedPcOption === "photo" ? extraVal : "",
      visibility: postVis
    });

    if (!saved) {
      showToast("تعذّر النشر، حاول مجدداً");
      return;
    }

    posts.unshift(saved || {
      id: `p-${Date.now()}`,
      author: currentUser.name,
      time: "الآن",
      groupId: "",
      visibility: postVis,
      text: fullText || extraVal,
      mediaUrl: selectedPcOption === "photo" ? extraVal : "",
      sharedFrom: null,
      reactions: { like: 0, love: 0, care: 0, haha: 0, wow: 0, sad: 0 },
      userReaction: null,
      comments: []
    });

    if ($("pcTextInput")) $("pcTextInput").value = "";
    if ($("pcExtraInput")) $("pcExtraInput").value = "";
    selectedPcTag = "";

    $("profileComposerView")?.classList.add("hidden");
    $("profileSection")?.classList.remove("hidden");
    renderPosts();
    renderProfileTab();
    showToast("تم النشر في ملفك الشخصي");
  });

  function renderProfileTab() {
    const box = $("profileTabContent");
    if (!box) return;
    const myPosts = posts.filter((p) => p.author === currentUser.name);

    if (activeProfileTab === "about") {
      box.innerHTML = `
        <div class="glass-card">
          <h3 style="margin-bottom:8px;">نبذة تعريفية</h3>
          <p style="line-height:1.7;">${escapeHtml(currentUser.bio)}</p>
          <p class="time" style="margin-top:8px;">البريد الإلكتروني: ${escapeHtml(currentUser.email)}</p>
        </div>
      `;
      return;
    }

    if (activeProfileTab === "photos") {
      const postPhotos = posts
        .filter((p) => p.author === currentUser.name && p.mediaUrl)
        .map((p) => ({ url: p.mediaUrl, title: p.text || "صورة" }));
      const allPhotos = [...profilePhotos, ...postPhotos];

      box.innerHTML = `
        <div class="glass-card">
          <h3 style="margin-bottom:10px;">الصور والوسائط</h3>
          <div class="media-grid">
            ${allPhotos.length
              ? allPhotos.map((m) => `<img src="${escapeHtml(m.url)}" alt="${escapeHtml(m.title)}" style="width:100%;height:160px;object-fit:cover;border-radius:10px;" />`).join("")
              : `<p class="time">لا توجد صور منشورة في ملفك بعد.</p>`}
          </div>
        </div>
      `;
      return;
    }

    if (activeProfileTab === "reels") {
      box.innerHTML = `
        <div class="glass-card">
          <h3 style="margin-bottom:10px;">ريلز fanec</h3>
          <div class="media-grid">
            ${profileReels.map((r) => `
              <div class="reel-card">
                <strong>${escapeHtml(r.title)}</strong>
                <span class="time">${escapeHtml(r.meta)}</span>
              </div>
            `).join("")}
          </div>
        </div>
      `;
      return;
    }

    if (activeProfileTab === "friends") {
      box.innerHTML = `
        <div class="glass-card">
          <h3 style="margin-bottom:10px;">قائمة الأصدقاء</h3>
          ${friendsList.map((f) => `
            <div class="group-item">
              <div style="display:flex;align-items:center;gap:10px;">
                <div class="avatar small">${escapeHtml(f.name.charAt(0))}</div>
                <div>
                  <strong>${escapeHtml(f.name)}</strong>
                  <div class="time">${escapeHtml(f.status)}</div>
                </div>
              </div>
              <button type="button" class="btn-ghost friend-chat-btn" data-friend-id="${escapeHtml(f.id)}">دردشة</button>
            </div>
          `).join("")}
        </div>
      `;

      box.querySelectorAll(".friend-chat-btn").forEach((btn) => {
        btn.addEventListener("click", () => openChatInPage(btn.dataset.friendId));
      });
      return;
    }

    box.innerHTML = myPosts.length
      ? myPosts.map((p) => `
          <div class="glass-card">
            <div class="time">${escapeHtml(p.time)}</div>
            <p class="post-text">${escapeHtml(p.text || "مشاركة وسائط")}</p>
            ${p.mediaUrl ? `<img class="post-media" loading="lazy" src="${escapeHtml(p.mediaUrl)}" alt="وسائط" />` : ""}
          </div>
        `).join("")
      : `<div class="glass-card"><p class="time">لم تنشر أي يوميات بعد. ابدأ بنشر منشورك الأول من الصفحة الرئيسية!</p></div>`;
  }

  document.querySelectorAll(".profile-tab[data-ptab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".profile-tab[data-ptab]").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeProfileTab = tab.dataset.ptab;
      renderProfileTab();
    });
  });

  document.querySelectorAll(".settings-v-item[data-stab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openSettingsSubpage(btn.dataset.stab);
    });
  });

  $("backToSettingsMenuBtn")?.addEventListener("click", () => {
    showSettingsMenuOnly();
  });

  if ($("saveAccountBtn")) {
    $("saveAccountBtn").addEventListener("click", () => {
      showToast("تعديل الاسم والبريد غير متاح حالياً");
    });
  }

  function readDirectImageFile(inputEl, onLoaded) {
    const file = inputEl?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onLoaded(String(reader.result || ""));
      inputEl.value = "";
    };
    reader.readAsDataURL(file);
  }

  async function saveProfile(data, message) {
    try {
      const res = await fetch("/api/me/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error();
      Object.assign(currentUser, await res.json());
      renderAvatars();
      renderPosts();
      if (message) showToast(message);
    } catch (_) {
      showToast("تعذّر الحفظ");
    }
  }

  // تصغير الصورة قبل رفعها
  function pickImage(input, maxSide, key, message) {
    input?.addEventListener("change", () => {
      const file = input.files?.[0];
      if (!file) return;
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(img.src);
        input.value = "";
        saveProfile({ [key]: canvas.toDataURL("image/jpeg", 0.82) }, message);
      };
      img.onerror = () => showToast("تعذّرت قراءة الصورة");
      img.src = URL.createObjectURL(file);
    });
  }
  pickImage($("avatarFileInput"), 320, "avatar", "تم حفظ الصورة الشخصية");
  pickImage($("coverFileInput"), 1100, "cover", "تم حفظ صورة الغلاف");

  $("setGender")?.addEventListener("change", (e) => {
    document.documentElement.classList.toggle("theme-male", e.target.value === "male");
    saveProfile({ gender: e.target.value }, "تم تغيير لون الواجهة");
  });

  async function sendComment(comment, suffix, data) {
    if (!String(comment.id).startsWith("dbc-")) return;
    const res = await fetch(`/api/comments/${comment.id.slice(4)}${suffix}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
    }).catch(() => null);
    if (!res?.ok) showToast("غير مسموح أو تعذّر الحفظ");
    await loadPostsFromBackend();
  }

  // الإشعارات من الخادم، وحالة القراءة محفوظة في هذا المتصفح
  const readKey = () => `fanec_read_${currentUser.name}`;
  function readIds() {
    try { return JSON.parse(localStorage.getItem(readKey())) || []; } catch (_) { return []; }
  }
  async function loadNotifications() {
    const res = await fetch("/api/notifications").catch(() => null);
    if (!res?.ok) return;
    const seen = readIds();
    notifications = (await res.json()).notifications.map((n) => ({ ...n, time: " ", unread: !seen.includes(n.id) }));
    renderNotificationsPage();
  }

  $("changePasswordBtn")?.addEventListener("click", async () => {
    const res = await fetch("/api/me/password", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current: $("setCurrentPassword").value, new: $("setNewPassword").value })
    }).catch(() => null);
    if (!res?.ok) return showToast((await res?.json().catch(() => null))?.error || "تعذّر التغيير");
    $("setCurrentPassword").value = $("setNewPassword").value = "";
    showToast("تم تغيير كلمة المرور");
  });

  async function loadMyProfile() {
    try {
      const res = await fetch("/api/me/profile");
      if (!res.ok) return;
      Object.assign(currentUser, await res.json());
      if ($("setGender")) $("setGender").value = currentUser.gender || "";
      renderAvatars();
      renderPosts();
      const section = location.hash.slice(1);
      if (section === "profile") renderProfileTab();
    } catch (_) {}
  }

  async function openUserPage(name) {
    if (name === currentUser.name) return switchSection("profile");
    const res = await fetch(`/api/users/${encodeURIComponent(name)}`).catch(() => null);
    if (!res?.ok) return showToast("هذا حساب تجريبي أو غير موجود");
    const u = await res.json();
    $("userPage")?.remove();
    history.replaceState(null, "", `#user/${encodeURIComponent(name)}`);
    const page = document.createElement("div");
    page.id = "userPage";
    page.style.cssText = "position:fixed;inset:0;z-index:1000;overflow:auto;padding:12px;";
    const labels = { none: "إضافة صديق", sent: "أُرسل الطلب", incoming: "قبول الطلب", friend: "مراسلة", blocked: "إلغاء الحظر" };
    page.innerHTML = `
      <div style="max-width:600px;margin:auto;">
        <button type="button" class="chat-page-contact-chip" data-close>رجوع</button>
        <div class="glass-card" style="padding:0 0 14px;overflow:hidden;margin-top:8px;text-align:center;">
          <div class="profile-cover">${u.cover ? `<img src="${escapeHtml(u.cover)}" alt="">` : ""}</div>
          <div class="profile-avatar-big" style="margin:-44px auto 8px;position:relative;">${u.avatar ? `<img src="${escapeHtml(u.avatar)}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">` : escapeHtml(u.name.charAt(0))}</div>
          <h2>${escapeHtml(u.name)}</h2>
          <p style="margin:6px 12px 10px;">${escapeHtml(u.bio)}</p>
          <button type="button" class="chat-page-contact-chip" data-friend ${u.status === "sent" ? "disabled" : ""}>${labels[u.status]}</button>
          ${u.status === "blocked" ? "" : `<button type="button" class="chat-page-contact-chip" data-block>حظر</button>`}
          <button type="button" class="chat-page-contact-chip" data-report>إبلاغ</button>
        </div>
        ${u.posts.map((p) => `
          <div class="glass-card" style="margin-top:10px;">
            <p>${escapeHtml(p.text)}</p>
            ${/^(https:|data:image)/.test(p.mediaUrl) ? `<img src="${escapeHtml(p.mediaUrl)}" alt="" loading="lazy" style="max-width:100%;">` : ""}
            <div class="time">تفاعلات: ${Object.values(p.reactions).reduce((a, b) => a + b, 0)} • تعليقات: ${p.comments.length}</div>
          </div>`).join("") || `<p class="time">لا توجد منشورات ظاهرة لك</p>`}
      </div>`;
    document.body.append(page);
    page.querySelector("[data-close]").addEventListener("click", () => {
      page.remove();
      history.replaceState(null, "", "#feed");
    });
    const post = (path, data) => fetch(path, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
    });
    const toggleBlock = async () => {
      if (!(await post(`/api/block/${u.id}`, {})).ok) return showToast("تعذّرت العملية");
      await loadFriends();
      await loadPostsFromBackend();
      openUserPage(u.name);
    };
    page.querySelector("[data-block]")?.addEventListener("click", toggleBlock);
    page.querySelector("[data-report]").addEventListener("click", async () => {
      const reason = (prompt("سبب الإبلاغ:") || "").trim();
      if (!reason) return;
      showToast((await post(`/api/report/${u.id}`, { reason })).ok ? "تم إرسال البلاغ" : "تعذّر الإرسال");
    });
    page.querySelector("[data-friend]").addEventListener("click", async () => {
      if (u.status === "blocked") return toggleBlock();
      if (u.status === "friend") {
        page.remove();
        await loadFriends();
        return openChatInPage(String(u.id));
      }
      const done = await fetch(`/api/friends/${u.id}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: "{}"
      });
      if (!done.ok) return showToast("تعذّرت العملية");
      await loadFriends();
      openUserPage(u.name);
    });
  }

  // الضغط على صورة مستخدم أو اسمه يفتح صفحته
  document.addEventListener("click", (e) => {
    const el = e.target.closest(".avatar, .comment-author, .post-user strong, [data-user]");
    if (!el || el.closest(".chat-page-contact-chip") ||
        ["composerAvatar", "profileBarAvatar", "chatPageAvatar"].includes(el.id)) return;
    const postId = el.closest("[data-post-id]")?.dataset.postId;
    const name = el.dataset.user ||
      el.closest(".comment-item")?.querySelector(".comment-author")?.textContent ||
      posts.find((p) => String(p.id) === postId)?.author;
    if (name) openUserPage(name.trim());
  });

  if ($("saveProfileMediaBtn")) {
    $("saveProfileMediaBtn").addEventListener("click", () => {
      currentUser.bio = ($("setBio")?.value || "").trim();
      saveProfile({ bio: currentUser.bio }, "تم حفظ النبذة");
      renderProfileTab();
    });
  }

  if ($("editBioIconBtn")) {
    $("editBioIconBtn").addEventListener("click", () => {
      const updated = prompt("تعديل النبذة التعريفية:", currentUser.bio);
      if (updated !== null) {
        currentUser.bio = updated.trim();
        saveProfile({ bio: currentUser.bio });
        renderAvatars();
        renderProfileTab();
        showToast("تم تحديث النبذة التعريفية");
      }
    });
  }

  if ($("savePrivacyBtn")) {
    $("savePrivacyBtn").addEventListener("click", () => {
      currentUser.defaultVisibility = $("setDefaultVisibility")?.value || "public";
      if ($("postVisibilitySelect")) $("postVisibilitySelect").value = currentUser.defaultVisibility;
      if ($("setNewPassword")) $("setNewPassword").value = "";
      showToast("تم حفظ إعدادات الخصوصية");
    });
  }

  if ($("submitReportBtn")) {
    $("submitReportBtn").addEventListener("click", () => {
      const details = ($("reportDetails")?.value || "").trim();
      if (!details) {
        showToast("يرجى كتابة تفاصيل البلاغ");
        return;
      }
      if ($("reportDetails")) $("reportDetails").value = "";
      showToast("تم إرسال بلاغك بنجاح");
    });
  }

  if ($("sendSupportBtn")) {
    $("sendSupportBtn").addEventListener("click", () => {
      const msg = ($("supportMessage")?.value || "").trim();
      if (!msg) {
        showToast("يرجى كتابة رسالة الدعم");
        return;
      }
      if ($("supportMessage")) $("supportMessage").value = "";
      showToast("تم إرسال رسالتك إلى الدعم");
    });
  }

  $("openLogoutModalBtn")?.addEventListener("click", () => {
    $("logoutModal")?.classList.remove("hidden");
  });

  $("cancelLogoutBtn")?.addEventListener("click", () => {
    $("logoutModal")?.classList.add("hidden");
  });

  $("logoutModal")?.addEventListener("click", (e) => {
    if (e.target === $("logoutModal")) {
      $("logoutModal")?.classList.add("hidden");
    }
  });

  $("confirmLogoutBtn")?.addEventListener("click", async () => {
    try {
      const res = await fetch("/api/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (!res.ok) throw new Error();
    } catch (_) {
      showToast("تعذّر تسجيل الخروج");
      return;
    }
    localStorage.removeItem("fanec_user_name");
    localStorage.removeItem("fanec_user_email");
    $("logoutModal")?.classList.add("hidden");
    showToast("تم تسجيل الخروج...");
    setTimeout(() => {
      window.location.href = "/login";
    }, 250);
  });

  function renderNotificationsPage() {
    const badge = $("notifBadge");
    const list = $("notificationsPageList");
    const unreadCount = notifications.filter((n) => n.unread).length;
    if (badge) {
      badge.textContent = String(unreadCount);
      badge.classList.toggle("hidden", unreadCount === 0);
    }
    if (list) {
      list.innerHTML = notifications.map((n) => `
        <div class="notif-page-item ${n.unread ? "unread" : ""}" data-notif-id="${n.id}">
          <div>
            <strong>${escapeHtml(n.text)}</strong>
            <div class="time" style="margin-top:3px;">${escapeHtml(n.time || "الآن")}</div>
          </div>
          <span class="time">${n.unread ? "جديد" : "مقروء"}</span>
        </div>
      `).join("");

      list.querySelectorAll(".notif-page-item").forEach((item) => {
        item.addEventListener("click", () => {
          const target = notifications.find((x) => String(x.id) === item.dataset.notifId);
          if (target) {
            target.unread = false;
            try { localStorage.setItem(readKey(), JSON.stringify([...readIds(), target.id])); } catch (_) {}
            renderNotificationsPage();
          }
        });
      });
    }
  }

  if ($("markAllReadBtn")) {
    $("markAllReadBtn").addEventListener("click", () => {
      notifications = notifications.map((n) => ({ ...n, unread: false }));
      renderNotificationsPage();
    });
  }

  async function loadContactMessages(contactId) {
    if (!contactId) return;
    try {
      const res = await fetch(`/api/chat/${encodeURIComponent(contactId)}`);
      if (!res.ok) return;
      const data = await res.json();
      const pending = (chatThreads[contactId] || []).filter((m) => !m._fromDb);
      const next = [
        ...data.messages.map((m) => ({ from: m.mine ? "me" : "friend", text: m.text, _fromDb: true })),
        ...pending
      ];
      if (JSON.stringify(next) !== JSON.stringify(chatThreads[contactId] || [])) {
        chatThreads[contactId] = next;
        renderChatPage();
      }
    } catch (_) {}
  }

  // الأصدقاء الحقيقيون وطلبات الصداقة من الخادم
  let peopleSnapshot = "";
  async function loadFriends() {
    try {
      const res = await fetch("/api/state");
      if (!res.ok) return;
      const { people } = await res.json();
      const snapshot = JSON.stringify(people);
      if (snapshot === peopleSnapshot) return;
      peopleSnapshot = snapshot;
      friendsList.splice(0, friendsList.length, ...people
        .filter((p) => p.status === "friend")
        .map((p) => ({ id: String(p.id), name: p.name, status: p.bio || "صديق", online: false })));
      if (!friendsList.some((f) => f.id === activeChatContact?.id)) activeChatContact = null;
      renderPeople(people.filter((p) => p.status !== "friend"));
      renderContacts();
      renderChatPage();
    } catch (_) {}
  }

  function renderPeople(others) {
    const box = $("peopleBox");
    if (!box) return;
    const labels = { none: "إضافة صديق", sent: "أُرسل الطلب", incoming: "قبول الطلب", blocked: "إلغاء الحظر" };
    box.innerHTML = others.map((p) => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;">
        <span data-user="${escapeHtml(p.name)}" style="cursor:pointer;">${escapeHtml(p.name)}</span>
        <button type="button" class="chat-page-contact-chip" data-person="${p.id}" data-status="${p.status}" ${p.status === "sent" ? "disabled" : ""}>${labels[p.status]}</button>
      </div>
    `).join("");
    box.querySelectorAll("[data-person]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        try {
          const res = await fetch(`/api/${btn.dataset.status === "blocked" ? "block" : "friends"}/${btn.dataset.person}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{}"
          });
          if (!res.ok) throw new Error();
          await loadFriends();
        } catch (_) {
          btn.disabled = false;
          showToast("تعذّرت العملية");
        }
      });
    });
  }

  function renderChatPage() {
    const chipsBox = $("chatPageContacts");
    if (chipsBox) {
      chipsBox.innerHTML = friendsList.map((c) => `
        <button type="button" class="chat-page-contact-chip ${activeChatContact && activeChatContact.id === c.id ? "active" : ""}" data-chat-cid="${escapeHtml(c.id)}">
          <span class="avatar mini">${escapeHtml(c.name.charAt(0))}</span>
          <span>${escapeHtml(c.name)}</span>
        </button>
      `).join("");

      chipsBox.querySelectorAll(".chat-page-contact-chip").forEach((chip) => {
        chip.addEventListener("click", async () => {
          const found = friendsList.find((x) => x.id === chip.dataset.chatCid);
          if (found) {
            activeChatContact = found;
            renderChatPage();
            await loadContactMessages(found.id);
          }
        });
      });
    }

    if (activeChatContact) {
      if ($("chatPageWithName")) $("chatPageWithName").textContent = activeChatContact.name;
      if ($("chatPageAvatar")) $("chatPageAvatar").textContent = activeChatContact.name.charAt(0);
      if ($("chatPageStatus")) $("chatPageStatus").textContent = activeChatContact.status;
    }

    const msgBox = $("chatPageMessages");
    if (!activeChatContact) {
      if ($("chatPageWithName")) $("chatPageWithName").textContent = "اختر محادثة";
      if ($("chatPageAvatar")) $("chatPageAvatar").textContent = "";
      if ($("chatPageStatus")) $("chatPageStatus").textContent = "";
      if (msgBox) msgBox.innerHTML = "";
    }
    if (msgBox && activeChatContact) {
      const msgs = chatThreads[activeChatContact.id] || [];
      msgBox.innerHTML = msgs.map((m) => `
        <div class="msg ${m.from === "me" ? "me" : "friend"}">${escapeHtml(m.text)}</div>
      `).join("");
      msgBox.scrollTop = msgBox.scrollHeight;
    }
  }

  async function openChatInPage(contactId) {
    const contact = friendsList.find((c) => c.id === contactId);
    if (!contact) return;
    activeChatContact = contact;
    switchSection("chat");
    await loadContactMessages(contact.id);
    $("chatPageInput")?.focus();
  }

  function renderContacts() {
    const box = $("contactsList");
    if (!box) return;
    box.innerHTML = friendsList.map((c) => `
      <div class="contact" data-contact-id="${escapeHtml(c.id)}">
        <div class="avatar mini">${escapeHtml(c.name.charAt(0))}</div>
        <span>${escapeHtml(c.name)}</span>
        ${c.online ? `<span class="dot"></span>` : ""}
      </div>
    `).join("");

    box.querySelectorAll(".contact").forEach((row) => {
      row.addEventListener("click", () => openChatInPage(row.dataset.contactId));
    });
  }

  if ($("chatPageForm")) {
    $("chatPageForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!activeChatContact) return;
      const input = $("chatPageInput");
      const text = (input?.value || "").trim();
      if (!text) return;

      const cid = activeChatContact.id;
      const msg = { from: "me", text };
      (chatThreads[cid] ||= []).push(msg);
      if (input) input.value = "";
      renderChatPage();

      try {
        const res = await fetch(`/api/chat/${encodeURIComponent(cid)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text })
        });
        if (!res.ok) throw new Error();
        msg._fromDb = true;
      } catch (_) {
        showToast("تعذّر إرسال الرسالة");
      }
    });
  }

  renderAvatars();
  renderStories();
  renderGroups();
  renderPosts();
  renderReelsPlayer();
  renderNotificationsPage();
  renderChatPage();
  renderContacts();
  loadPostsFromBackend();
  const startSection = location.hash.slice(1);
  if (startSection.startsWith("user/")) openUserPage(decodeURIComponent(startSection.slice(5)));
  $("profileAvatarBig")?.addEventListener("click", () => $("avatarFileInput")?.click());
  if (["reels", "notifications", "chat", "profile", "settings"].includes(startSection)) switchSection(startSection);
  loadMyProfile();
  loadFriends();
  loadNotifications();
  loadStories();
  setInterval(loadStories, 60000);
  setInterval(loadNotifications, 30000);
  setInterval(() => {
    if (document.hidden) return;
    loadFriends();
    if (!$("chatSection")?.classList.contains("hidden")) loadContactMessages(activeChatContact?.id);
  }, 5000);
});
