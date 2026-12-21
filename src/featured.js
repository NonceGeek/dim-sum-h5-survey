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
const SAMPLE_FEATURED = [1, 2, 3, 4].map((n) => ({
  id: `sample-${n}`,
  content: {
    title: `示例 ${n}`,
    story: "荔湾历史建筑示例照片。",
    photoUrl: `https://dimsum-utils.oss-cn-guangzhou.aliyuncs.com/building-pics/${n}.jpg`,
  },
}));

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

detailCloseBtn?.addEventListener("click", closeDetailModal);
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
