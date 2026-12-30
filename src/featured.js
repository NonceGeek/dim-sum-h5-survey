import "./style.css";
import { supabase } from "./supabase.js";

const ADMIN_COOKIE = "liwan_admin_password";
const ADMIN_COOKIE_DAYS = 7;
const ADMIN_HASH = String(import.meta.env.VITE_ADMIN_PASSWORD_SHA256 || "")
  .trim()
  .toLowerCase();
const PHOTO_BUCKET = "liwan-photo";
const FEATURED_EVENT_ID = "liwan_featured";
const FEATURED_MAX = 9;
const SAMPLE_FEATURED = [
  {
    id: "awesome-1",
    content: {
      title: "恩宁路8号骑楼",
      author: "周宗宁",
      story:
        "捕捉恩宁路8号骑楼正立面的经典气韵。画面以平正的视角展现其繁复精致的立面装饰，后期强化了画面的清晰度与质感反差。从精美的山花雕饰到通透的窗棂，细节处尽显中西合璧的岭南建筑精髓，力图还原历史建筑在今日阳光下的从容与生机。",
      photoUrl: "/awesome-pics/1.jpg",
    },
  },
  {
    id: "awesome-2",
    content: {
      title: "多宝路238号",
      author: "何欣",
      story:
        "多宝路238号是一处具有民国时期风貌的传统建筑，见证了西关地区近代居住文化的发展。建筑以青灰色砖墙为主，整体布局简洁规整，深色木质门窗、带有几何装饰的窗框以及通透的阳台栏杆，展现出岭南建筑朴实而细腻的审美特点。建筑在传统广府居住形式中融入近代装饰元素，体现了广东人务实、开放、兼容并蓄的生活态度。",
      photoUrl: "/awesome-pics/2.jpg",
    },
  },
  {
    id: "awesome-3",
    content: {
      title: "恩宁路13号转角骑楼",
      author: "黄思宁、郑晓彤、邓丽群",
      story:
        "恩宁路13号是恩宁路骑楼街转角处的西关建筑代表。三层青砖立面配圆弧转角，铁艺阳台与蓝底满洲窗相映成趣，楼顶弯月雕塑极具辨识度。底层骑楼柱廊下开凉茶糖水铺，楼上设西关旧物微博物馆，百年老街的中西合璧风貌与市井烟火在此交融。",
      photoUrl: "/awesome-pics/3.jpg",
    },
  },
  {
    id: "awesome-4",
    content: {
      title: "恩宁路140号骑楼",
      author: "黄思宁、郑晓彤、邓丽群",
      story:
        "这是广州恩宁路140号西关骑楼，是中西交融的近代岭南建筑。干净洁白的外立面，装饰着精致的欧式卷草浮雕、科林斯柱头与拱形花窗，优雅复古。它延续骑楼下商上居的传统格局，旧建筑经过活化修缮，古韵犹存，静静诉说着西关老城的历史风情。",
      photoUrl: "/awesome-pics/4.jpg",
    },
  },
  {
    id: "awesome-5",
    content: {
      title: "泮塘五约外街门楼",
      author: "黄诗涵",
      story: "荔湾区昌华街道泮塘路泮塘五约外街84号旁。",
      photoUrl: "/awesome-pics/5.jpg",
    },
  },
  {
    id: "awesome-6",
    content: {
      title: "泮塘五约直街118号民居",
      author: "黄诗涵",
      story:
        "泮塘五约直街118号民居，静卧在荔湾湖旁的西关老巷之中。青砖墙面浸染岁月，暖阳落在石阶上，门神色彩鲜活依旧。本组照片记录民居正、侧立面，琉璃宝瓶栏杆、门楣山水彩绘相映成趣，处处藏着老广州的市井暖意，留住岭南民居沉淀下来的生活诗意。",
      photoUrl: "/awesome-pics/6.jpg",
    },
  },
  {
    id: "awesome-7",
    content: {
      title: "建筑群",
      author: "吴思睿、叶康馨",
      story:
        "内巷建筑群是西关商住片区居住一侧的典型遗存。红砖清水墙、木框窗、硬山瓦顶与后期加建层叠并存，窄巷与临街骑楼商业街形成鲜明反差，延续“前店后宅”格局，保留老城真实生活肌理。",
      photoUrl: "/awesome-pics/7.jpg",
    },
  },
  {
    id: "awesome-8",
    content: {
      title: "下九路102号",
      author: "吴思睿、叶康馨",
      story:
        "下九路102号骑楼，上下九—第十甫历史文化街区登录建筑，约建于20世纪二三十年代。立面为灰色抹灰，顶部轮廓高低起伏，两组竖向装饰框夹一段弧形檐口，框面人字纹与圆形灰塑徽饰；楼身以方壁柱与竖向线脚分格，二层设满洲窗三樘，格心与彩玻各异，宝瓶栏杆阳台三处错落。满洲窗、宝瓶栏杆与几何化装饰并置，是西关骑楼中西合璧的样本。铺面临街，墙面斑驳，支架、缆线与新旧招牌交叠，留存着西关骑楼的真实状态。",
      photoUrl: "/awesome-pics/8.jpg",
    },
  },
  {
    id: "awesome-9",
    content: {
      title: "珠玑路161-163-165号",
      author: "范家辉、赖韵蓉",
      story:
        "珠玑路原名珠巷，喺清代系广州银钱业嘅核心地带。银行会馆（相当于当时嘅银行同业公会）喺康熙十四年（1675年）已经设喺呢度，见证住十三行贸易下面庞大嘅白银流动。\n“珠巷买屐”嘅市井记忆：喺成为金融中心之前或者同时，呢度亦曾经系木屐嘅集中销售地，有“屐店林立”嘅景象，系老西关一份独特嘅市井生活记忆。",
      photoUrl: "/awesome-pics/9.jpg",
    },
  },
];

const loginBtn = document.getElementById("adminLoginBtn");
const logoutBtn = document.getElementById("adminLogoutBtn");
const addBtn = document.getElementById("adminAddFeaturedBtn");
const statusEl = document.getElementById("adminStatus");
const modal = document.getElementById("adminModal");
const closeBtn = document.getElementById("adminModalClose");
const form = document.getElementById("adminLoginForm");
const passwordInput = document.getElementById("adminPassword");
const errorEl = document.getElementById("adminPasswordError");
const submitBtn = document.getElementById("adminLoginSubmit");

const featuredList = document.getElementById("featuredList");
const featuredEmpty = document.getElementById("featuredEmpty");
const addModal = document.getElementById("featuredAddModal");
const addCloseBtn = document.getElementById("featuredAddClose");
const addForm = document.getElementById("featuredAddForm");
const addFileInput = document.getElementById("featuredAddFile");
const addTile = document.getElementById("featuredAddTile");
const addTitleInput = document.getElementById("featuredAddTitleInput");
const addStoryInput = document.getElementById("featuredAddStory");
const addFileError = document.getElementById("featuredAddFileError");
const addError = document.getElementById("featuredAddError");
const addSubmitBtn = document.getElementById("featuredAddSubmit");
const detailModal = document.getElementById("featuredDetailModal");
const detailCloseBtn = document.getElementById("featuredDetailClose");
const detailImg = document.getElementById("featuredDetailImg");
const detailTitle = document.getElementById("featuredDetailTitle");
const detailName = document.getElementById("featuredDetailName");
const detailAuthor = document.getElementById("featuredDetailAuthor");
const detailStory = document.getElementById("featuredDetailStory");

let lastFocus = null;
let addLastFocus = null;
let addPreviewUrl = "";
let featuredItems = [];
let detailLastFocus = null;
let detailOpenedAt = 0;

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function getCookie(name) {
  const prefix = `${name}=`;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const item = part.trim();
    if (item.startsWith(prefix)) {
      return decodeURIComponent(item.slice(prefix.length));
    }
  }
  return "";
}

function setCookie(name, value, days) {
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax${secure}`;
}

function clearCookie(name) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax${secure}`;
}

async function passwordMatches(password) {
  if (!password || !ADMIN_HASH) return false;
  const hash = await sha256Hex(password);
  return hash === ADMIN_HASH;
}

function setAdminMode(on) {
  document.body.classList.toggle("is-admin", on);
  if (loginBtn) loginBtn.hidden = on;
  if (statusEl) statusEl.hidden = !on;
}

function closeModal() {
  if (!modal) return;
  modal.hidden = true;
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (form) form.reset();
  if (errorEl) errorEl.textContent = "";
  if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
}

function openModal() {
  if (!modal) return;
  lastFocus = document.activeElement;
  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  if (errorEl) errorEl.textContent = "";
  passwordInput?.focus();
}

function clearAddPreview() {
  if (addPreviewUrl) {
    URL.revokeObjectURL(addPreviewUrl);
    addPreviewUrl = "";
  }
  if (!addTile) return;
  addTile.classList.remove("filled");
  const inner = addTile.querySelector(".ptile-inner");
  if (inner) {
    inner.innerHTML =
      '<span class="plus">＋</span><span class="ptile-label">点击上传</span>';
  }
}

function closeAddModal() {
  if (!addModal) return;
  addModal.hidden = true;
  addModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  addForm?.reset();
  clearAddPreview();
  if (addFileError) addFileError.textContent = "";
  if (addError) addError.textContent = "";
  if (addLastFocus && typeof addLastFocus.focus === "function") addLastFocus.focus();
}

async function openAddModal() {
  if (!(await isAdmin())) {
    setAdminMode(false);
    openModal();
    return;
  }
  if (!addModal) return;
  addLastFocus = document.activeElement;
  addModal.hidden = false;
  addModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  if (addFileError) addFileError.textContent = "";
  if (addError) addError.textContent = "";
  addFileInput?.focus();
}

async function restoreAdminSession() {
  const saved = getCookie(ADMIN_COOKIE);
  if (!saved) {
    setAdminMode(false);
    return;
  }
  const ok = await passwordMatches(saved);
  if (ok) {
    setAdminMode(true);
  } else {
    clearCookie(ADMIN_COOKIE);
    setAdminMode(false);
  }
}

function fileExtension(name, fallback = ".jpg") {
  const match = String(name).match(/(\.[a-zA-Z0-9]+)$/);
  return match ? match[1].toLowerCase() : fallback;
}

function closeDetailModal(fromBackdrop = false) {
  if (!detailModal) return;
  if (fromBackdrop && Date.now() - detailOpenedAt < 350) return;
  detailModal.hidden = true;
  detailModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (detailImg) {
    detailImg.removeAttribute("src");
    detailImg.alt = "";
  }
  if (detailLastFocus && typeof detailLastFocus.focus === "function") {
    detailLastFocus.focus();
  }
}

function openDetailModal(item) {
  if (!detailModal || !item) return;
  const content = item.content || {};
  detailLastFocus = document.activeElement;
  if (detailTitle) detailTitle.textContent = "精选详情";
  if (detailName) detailName.textContent = content.title || "精选照片";
  if (detailAuthor) {
    detailAuthor.textContent = content.author ? `作者：${content.author}` : "";
    detailAuthor.hidden = !content.author;
  }
  if (detailStory) {
    detailStory.textContent = content.story || "暂无故事线索。";
  }
  if (detailImg) {
    detailImg.src = content.photoUrl || "";
    detailImg.alt = content.title || "精选照片";
  }
  detailOpenedAt = Date.now();
  detailModal.hidden = false;
  detailModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  detailCloseBtn?.focus();
}

function renderFeaturedItems(rows) {
  if (!featuredList || !featuredEmpty) return;
  featuredItems = (rows || []).slice(0, FEATURED_MAX);
  featuredList.innerHTML = "";
  if (!featuredItems.length) {
    featuredEmpty.hidden = false;
    return;
  }
  featuredEmpty.hidden = true;
  featuredItems.forEach((row) => {
    const content = row.content || {};
    const card = document.createElement("button");
    card.type = "button";
    card.className = "featured-card";
    card.setAttribute("aria-label", content.title || "查看精选详情");

    if (content.photoUrl) {
      const img = document.createElement("img");
      img.className = "featured-card-img";
      img.src = content.photoUrl;
      img.alt = content.title || "精选照片";
      card.appendChild(img);
    }

    card.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openDetailModal(row);
    });
    featuredList.appendChild(card);
  });
}

async function loadFeaturedItems() {
  const { data, error } = await supabase
    .from("app_lib_h5_survey")
    .select("id, content, created_at")
    .eq("event_id", FEATURED_EVENT_ID)
    .order("created_at", { ascending: false });

  if (error) {
    renderFeaturedItems(SAMPLE_FEATURED);
    return;
  }
  const rows = data && data.length ? data : SAMPLE_FEATURED;
  renderFeaturedItems(rows);
}

async function uploadFeaturedPhoto(file) {
  const stamp = Date.now();
  const ext = fileExtension(file.name);
  const path = `${FEATURED_EVENT_ID}/${stamp}${ext}`;
  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type || "image/jpeg",
  });
  if (error) throw error;
  const { data } = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

loginBtn?.addEventListener("click", openModal);
closeBtn?.addEventListener("click", closeModal);
modal?.querySelectorAll("[data-close-admin]").forEach((el) => {
  el.addEventListener("click", closeModal);
});

addBtn?.addEventListener("click", () => {
  openAddModal();
});
addCloseBtn?.addEventListener("click", closeAddModal);
addModal?.querySelectorAll("[data-close-featured-add]").forEach((el) => {
  el.addEventListener("click", closeAddModal);
});

detailCloseBtn?.addEventListener("click", () => closeDetailModal());
detailModal?.querySelectorAll("[data-close-featured-detail]").forEach((el) => {
  el.addEventListener("click", () => closeDetailModal(true));
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (modal && !modal.hidden) closeModal();
  if (addModal && !addModal.hidden) closeAddModal();
  if (detailModal && !detailModal.hidden) closeDetailModal();
});

addFileInput?.addEventListener("change", () => {
  clearAddPreview();
  const file = addFileInput.files?.[0];
  if (!file || !addTile) return;
  addPreviewUrl = URL.createObjectURL(file);
  addTile.classList.add("filled");
  const inner = addTile.querySelector(".ptile-inner");
  if (inner) {
    inner.innerHTML = `<img class="ptile-thumb" src="${addPreviewUrl}" alt="预览" />`;
  }
  if (addFileError) addFileError.textContent = "";
});

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const password = (passwordInput?.value || "").trim();
  if (errorEl) errorEl.textContent = "";

  if (!password) {
    if (errorEl) errorEl.textContent = "请输入管理员密码";
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "校验中...";
  }

  try {
    const ok = await passwordMatches(password);
    if (!ok) {
      if (errorEl) errorEl.textContent = "密码不正确";
      return;
    }
    setCookie(ADMIN_COOKIE, password, ADMIN_COOKIE_DAYS);
    setAdminMode(true);
    closeModal();
  } catch {
    if (errorEl) errorEl.textContent = "校验失败，请稍后重试";
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "确认";
    }
  }
});

addForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (addFileError) addFileError.textContent = "";
  if (addError) addError.textContent = "";

  if (!(await isAdmin())) {
    closeAddModal();
    setAdminMode(false);
    openModal();
    return;
  }

  if (featuredItems.length >= FEATURED_MAX) {
    if (addError) addError.textContent = "精选照片最多 9 张";
    return;
  }

  const file = addFileInput?.files?.[0];
  if (!file) {
    if (addFileError) addFileError.textContent = "请上传精选照片";
    return;
  }

  if (addSubmitBtn) {
    addSubmitBtn.disabled = true;
    addSubmitBtn.textContent = "发布中...";
  }

  try {
    const uploaded = await uploadFeaturedPhoto(file);
    const { data, error } = await supabase
      .from("app_lib_h5_survey")
      .insert({
        phone: null,
        event_id: FEATURED_EVENT_ID,
        content: {
          title: (addTitleInput?.value || "").trim() || null,
          story: (addStoryInput?.value || "").trim() || null,
          photoUrl: uploaded.url,
          photoPath: uploaded.path,
          photoName: file.name,
        },
      })
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("记录未写入，请检查数据表权限");
    closeAddModal();
    await loadFeaturedItems();
  } catch (err) {
    if (addError) {
      addError.textContent = "发布失败，请稍后重试：" + (err.message || err);
    }
  } finally {
    if (addSubmitBtn) {
      addSubmitBtn.disabled = false;
      addSubmitBtn.textContent = "发布精选";
    }
  }
});

logoutBtn?.addEventListener("click", () => {
  clearCookie(ADMIN_COOKIE);
  setAdminMode(false);
});

restoreAdminSession();
loadFeaturedItems();

export function getAdminPassword() {
  return getCookie(ADMIN_COOKIE);
}

export async function isAdmin() {
  return passwordMatches(getCookie(ADMIN_COOKIE));
}
