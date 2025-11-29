// js/app.js

console.log("App page loaded");

// من firebase-config.js
const auth = window.firebaseAuth;
const {
  db,
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  deleteDoc,
  updateDoc,
  serverTimestamp,
} = window.firestore;

// عناصر الصفحة
const userNameSpan = document.getElementById("current-user-name");
const logoutBtn = document.getElementById("logout-btn");
const langToggleBtn = document.getElementById("lang-toggle");
const langArSpan = document.getElementById("lang-ar");
const langEnSpan = document.getElementById("lang-en");

const addForm = document.getElementById("add-bookmark-form");
const nameInput = document.getElementById("bookmark-name");
const urlInput = document.getElementById("bookmark-url");
const categoryInput = document.getElementById("bookmark-category");
const appError = document.getElementById("app-error");

const categoriesContainer = document.getElementById("categories");
const bookmarksListEl = document.getElementById("bookmarks-list");

const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");

// فلتر التصنيفات + بحث + ترتيب
let activeCategory = "all";
let currentBookmarks = [];
let searchQuery = "";
let sortOption = "latest";

// ----------------------------
// تعدد اللغات (بسيط لصفحة التطبيق)
// ----------------------------
const translations = {
  ar: {
    logo: "Bookmark Saver",
    title: "روابطك في مكان واحد",
    subtitle:
      "أضف الروابط المهمة لك، صنّفها بأي أسماء تحب (تعليم، أدوات، ترفيه، مشاريع...).",
    f1: "حفظ الروابط في قاعدة بيانات سحابية (Firestore).",
    f2: "عرض الروابط بشكل منظّم حسب التصنيف.",
    f3: "إمكانية حذف وتعديل الروابط بسهولة.",
    addTitle: "إضافة رابط جديد",
    labelName: "اسم الرابط",
    labelUrl: "الرابط (URL)",
    labelCategory: "التصنيف",
    categoryHint:
      "يمكنك كتابة أي اسم تصنيف، مثلاً: تعليم، مشاريع، وظائف، أدوات...",
    saveBtn: "حفظ الرابط",
    listTitle: "روابطك المحفوظة",
    filterLabel: "تصفية حسب التصنيف",
    filterHint:
      'اضغط على أي تصنيف لعرض روابطه فقط. تصنيف "الكل" يعرض كل الروابط.',
  contactTitle: "للتواصل مع المطوّر",
contactEmail: "إرسال بريد",

    },
  en: {
    logo: "Bookmark Saver",
    title: "All your links in one place",
    subtitle:
      "Save your important links and organize them into categories (Learning, Tools, Entertainment, Projects...).",
    f1: "Store your links securely in Firestore.",
    f2: "View your links organized by category.",
    f3: "Easily edit and delete your links.",
    addTitle: "Add new bookmark",
    labelName: "Bookmark name",
    labelUrl: "Link (URL)",
    labelCategory: "Category",
    categoryHint:
      "You can type any category name, e.g. Learning, Projects, Jobs, Tools...",
    saveBtn: "Save bookmark",
    listTitle: "Your saved bookmarks",
    filterLabel: "Filter by category",
    filterHint:
      'Click a category to filter its links. "All" shows all bookmarks.',
  contactTitle: "Contact the Developer",
contactEmail: "Send Email",

    },
};

let currentLang = localStorage.getItem("bookmark_lang") || "ar";

function applyLanguage() {
  const dict = translations[currentLang] || translations.ar;

  // لغة واتجاه الصفحة
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";

  // تحديث شكل زر AR | EN
  if (langArSpan && langEnSpan) {
    if (currentLang === "ar") {
      langArSpan.classList.add("active");
      langEnSpan.classList.remove("active");
    } else {
      langEnSpan.classList.add("active");
      langArSpan.classList.remove("active");
    }
  }

  // ترجمة النصوص التي تحتوي data-i18n
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
}


langToggleBtn.addEventListener("click", () => {
  currentLang = currentLang === "ar" ? "en" : "ar";
  localStorage.setItem("bookmark_lang", currentLang);
  applyLanguage();
});

// ----------------------------
// التأكد من أن المستخدم مسجّل دخول
// ----------------------------
window.firebaseOnAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  console.log("App: user is logged in:", user.email);

  // إظهار الاسم لو موجود، وإلا الإيميل
  const displayName = user.displayName || user.email || "";
  userNameSpan.textContent = displayName;

  applyLanguage();

  // الاشتراك في الروابط الخاصة بهذا المستخدم
  subscribeToBookmarks(user.uid);
});

// الاشتراك في Firestore لروابط المستخدم
function subscribeToBookmarks(userId) {
  const bookmarksRef = collection(db, "bookmarks");
  const q = query(
    bookmarksRef,
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

  onSnapshot(
    q,
    (snapshot) => {
      currentBookmarks = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      renderCategories(currentBookmarks);
      renderBookmarks();
    },
    (error) => {
      console.error("Firestore snapshot error:", error);
      appError.textContent = "حدث خطأ أثناء جلب الروابط.";
    }
  );
}

// رسم التصنيفات
function renderCategories(bookmarks) {
  const categories = new Set();
  bookmarks.forEach((b) => {
    if (b.category) categories.add(b.category);
  });

  categoriesContainer.innerHTML = "";

  // زر "الكل"
  const allBtn = document.createElement("button");
  allBtn.textContent = "الكل";
  allBtn.className = "btn-ghost";
  if (activeCategory === "all") allBtn.style.background = "#111827";
  allBtn.addEventListener("click", () => {
    activeCategory = "all";
    renderCategories(currentBookmarks);
    renderBookmarks();
  });
  categoriesContainer.appendChild(allBtn);

  // باقي التصنيفات
  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.textContent = cat;
    btn.className = "btn-ghost";
    if (activeCategory === cat) btn.style.background = "#111827";
    btn.addEventListener("click", () => {
      activeCategory = cat;
      renderCategories(currentBookmarks);
      renderBookmarks();
    });
    categoriesContainer.appendChild(btn);
  });
}

// رسم الروابط حسب الفلاتر
function renderBookmarks() {
  bookmarksListEl.innerHTML = "";

  let list = currentBookmarks.slice();

  // فلتر التصنيف
  if (activeCategory !== "all") {
    list = list.filter((b) => b.category === activeCategory);
  }

  // فلتر البحث
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter((b) => {
      const name = (b.name || "").toLowerCase();
      const url = (b.url || "").toLowerCase();
      const cat = (b.category || "").toLowerCase();
      return name.includes(q) || url.includes(q) || cat.includes(q);
    });
  }

  // الترتيب
  list.sort((a, b) => {
    if (sortOption === "name") {
      return (a.name || "").localeCompare(b.name || "");
    }

    const ta = a.createdAt && a.createdAt.toMillis
      ? a.createdAt.toMillis()
      : 0;
    const tb = b.createdAt && b.createdAt.toMillis
      ? b.createdAt.toMillis()
      : 0;

    if (sortOption === "oldest") return ta - tb; // الأقدم أولاً
    // default: latest
    return tb - ta; // الأحدث أولاً
  });

  if (list.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "لا يوجد روابط حتى الآن.";
    empty.style.fontSize = "0.9rem";
    empty.style.color = "#9ca3af";
    bookmarksListEl.appendChild(empty);
    return;
  }

  list.forEach((b) => {
    const item = document.createElement("div");
    item.className = "bookmark-item";
    item.dataset.id = b.id;

    const info = document.createElement("div");
    info.className = "bookmark-info";

    const nameEl = document.createElement("div");
    nameEl.className = "bookmark-name";
    nameEl.textContent = b.name || "رابط بدون اسم";

    const metaEl = document.createElement("div");
    metaEl.className = "bookmark-meta";
    metaEl.textContent = b.category ? `التصنيف: ${b.category}` : "";

    const linkEl = document.createElement("a");
    linkEl.className = "bookmark-url";
    linkEl.href = b.url;
    linkEl.target = "_blank";
    linkEl.rel = "noopener noreferrer";
    linkEl.textContent = b.url;

    info.appendChild(nameEl);
    info.appendChild(metaEl);
    info.appendChild(linkEl);

    const actions = document.createElement("div");
    actions.className = "actions";

    const openBtn = document.createElement("button");
    openBtn.className = "btn-open";
    openBtn.textContent = "🔗";
    openBtn.addEventListener("click", () => {
      window.open(b.url, "_blank", "noopener");
    });

    const copyBtn = document.createElement("button");
    copyBtn.className = "btn-copy";
copyBtn.textContent = "📋";
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(b.url);
        appError.style.color = "#10b981";
        appError.textContent = "تم نسخ الرابط.";
        setTimeout(() => (appError.textContent = ""), 2000);
      } catch (err) {
        console.error("Copy error:", err);
        appError.style.color = "#f97373";
        appError.textContent = "تعذر نسخ الرابط.";
      }
    });

    const editBtn = document.createElement("button");
    editBtn.className = "btn-edit";
    editBtn.textContent = "📝";
    editBtn.addEventListener("click", async () => {
      const newName = prompt("اسم الرابط:", b.name || "");
      if (newName === null) return;

      const newUrl = prompt("الرابط (URL):", b.url || "");
      if (newUrl === null) return;

      const newCat = prompt("التصنيف:", b.category || "");
      if (newCat === null) return;

      try {
        await updateDoc(doc(db, "bookmarks", b.id), {
          name: newName.trim(),
          url: newUrl.trim(),
          category: newCat.trim(),
        });
      } catch (err) {
        console.error("Edit error:", err);
        appError.style.color = "#f97373";
        appError.textContent = "تعذر تعديل الرابط.";
      }
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "🗑️";
    deleteBtn.addEventListener("click", async () => {
      const ok = confirm("هل أنت متأكد من حذف هذا الرابط؟");
      if (!ok) return;

      try {
        await deleteDoc(doc(db, "bookmarks", b.id));
      } catch (err) {
        console.error("Delete error:", err);
        appError.style.color = "#f97373";
        appError.textContent = "تعذر حذف الرابط.";
      }
    });

    actions.appendChild(openBtn);
    actions.appendChild(copyBtn);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    item.appendChild(info);
    item.appendChild(actions);

    bookmarksListEl.appendChild(item);
  });
}

// إضافة رابط جديد
addForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  appError.style.color = "#f97373";
  appError.textContent = "";

  const name = nameInput.value.trim();
  let url = urlInput.value.trim();
  const category = categoryInput.value.trim();

  if (!name || !url || !category) {
    appError.textContent = "رجاءً املأ جميع الحقول.";
    return;
  }

  if (!/^https?:\/\//i.test(url)) {
    url = "https://" + url;
  }

  const user = auth.currentUser;
  if (!user) {
    appError.textContent = "انتهت الجلسة، سجّل دخول مرة أخرى.";
    window.location.href = "index.html";
    return;
  }

  try {
    await addDoc(collection(db, "bookmarks"), {
      userId: user.uid,
      name,
      url,
      category,
      createdAt: serverTimestamp(),
    });

    addForm.reset();
  } catch (err) {
    console.error("Add bookmark error:", err);
    appError.textContent = "تعذر حفظ الرابط، حاول مرة أخرى.";
  }
});

// بحث
searchInput.addEventListener("input", () => {
  searchQuery = searchInput.value.trim();
  renderBookmarks();
});

// ترتيب
sortSelect.addEventListener("change", () => {
  sortOption = sortSelect.value;
  renderBookmarks();
});

// تسجيل خروج
logoutBtn.addEventListener("click", async () => {
  try {
    await window.firebaseSignOut(auth);
    window.location.href = "index.html";
  } catch (err) {
    console.error("Logout error:", err);
    alert("تعذر تسجيل الخروج، حاول لاحقاً.");
  }
});
