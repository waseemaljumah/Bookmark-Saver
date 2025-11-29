// js/auth.js

console.log("auth.js loaded");

// من firebase-config.js
const auth = window.firebaseAuth;
const createUser = window.firebaseCreateUser;
const signIn = window.firebaseSignIn;
const onAuthStateChanged = window.firebaseOnAuthStateChanged;
const firebaseSignOut = window.firebaseSignOut;
const updateProfile = window.firebaseUpdateProfile;
const resetPassword = window.firebaseResetPassword;
const googleProvider = window.firebaseGoogleProvider;
const signInWithPopup = window.firebaseSignInWithPopup;

// عناصر التبويبات
const loginTab = document.getElementById("login-tab");
const registerTab = document.getElementById("register-tab");

// الفورمات
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

// روابط النصوص
const goRegisterLink = document.getElementById("go-register");
const goLoginLink = document.getElementById("go-login");
const forgotPasswordLink = document.getElementById("forgot-password");
const googleBtn = document.getElementById("google-btn");

// الأخطاء
const loginError = document.getElementById("login-error");
const registerError = document.getElementById("register-error");

// زر اللغة في صفحة الأوث
const langToggleBtn = document.getElementById("lang-toggle");
const langArSpan = document.getElementById("lang-ar");
const langEnSpan = document.getElementById("lang-en");

// حقول نستخدمها للـ placeholders
const registerNameInput = document.getElementById("register-name");
const registerEmailInput = document.getElementById("register-email");
const registerPasswordInput = document.getElementById("register-password");
const loginEmailInput = document.getElementById("login-email");
const loginPasswordInput = document.getElementById("login-password");

// ----------------------------
// الترجمة لصفحة تسجيل الدخول/إنشاء حساب
// ----------------------------
const translationsAuth = {
  ar: {
    authSubtitle:
      "سجّل دخول بحسابك واحفظ روابطك تحت تصنيفات مختلفة، وارجع لها من أي متصفح.",
    authFeature1: "تسجيل دخول بحسابك الشخصي.",
    authFeature2: "حفظ الروابط في قاعدة بيانات سحابية.",
    authFeature3: "تصنيفات مرنة (تعليم، أدوات، ترفيه...).",

    registerTab: "إنشاء حساب",
    loginTab: "تسجيل دخول",

    nameLabel: "الاسم",
    emailLabel: "الإيميل",
    passwordLabel: "كلمة المرور",

    registerBtn: "إنشاء حساب",
    loginBtn: "دخول",
    googleLogin: "تسجيل الدخول بحساب Google",

    haveAccountText: "عندك حساب بالفعل؟",
    goLogin: "سجّل دخول",

    noAccountText: "ما عندك حساب؟",
    goRegister: "أنشئ واحد الآن",

    forgotText: "نسيت كلمة السر؟",
    resetPassword: "إعادة تعيين كلمة المرور",
  },
  en: {
    authSubtitle:
      "Log in with your account and save your bookmarks under different categories, and access them from any browser.",
    authFeature1: "Log in with your personal account.",
    authFeature2: "Store your bookmarks securely in the cloud.",
    authFeature3: "Flexible categories (Learning, Tools, Entertainment...).",

    registerTab: "Create Account",
    loginTab: "Log In",

    nameLabel: "Name",
    emailLabel: "Email",
    passwordLabel: "Password",

    registerBtn: "Create Account",
    loginBtn: "Log In",
    googleLogin: "Sign in with Google",

    haveAccountText: "Already have an account?",
    goLogin: "Log in",

    noAccountText: "Don't have an account?",
    goRegister: "Create one now",

    forgotText: "Forgot your password?",
    resetPassword: "Reset password",
  },
};

// نفس المفتاح المستخدم في app.js
let currentLang = localStorage.getItem("bookmark_lang") || "ar";

function applyAuthLanguage() {
  const dict = translationsAuth[currentLang] || translationsAuth.ar;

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

  // تطبيق النصوص حسب data-i18n
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  // تحديث placeholders حسب اللغة (اختياري لكن جميل)
  if (currentLang === "ar") {
    if (registerNameInput)
      registerNameInput.placeholder = "اسمك الكامل";
    if (registerEmailInput)
      registerEmailInput.placeholder = "example@gmail.com";
    if (registerPasswordInput)
      registerPasswordInput.placeholder = "على الأقل 6 أحرف";
    if (loginEmailInput)
      loginEmailInput.placeholder = "example@gmail.com";
    if (loginPasswordInput)
      loginPasswordInput.placeholder = "••••••••";
  } else {
    if (registerNameInput)
      registerNameInput.placeholder = "Your full name";
    if (registerEmailInput)
      registerEmailInput.placeholder = "example@gmail.com";
    if (registerPasswordInput)
      registerPasswordInput.placeholder = "At least 6 characters";
    if (loginEmailInput)
      loginEmailInput.placeholder = "example@gmail.com";
    if (loginPasswordInput)
      loginPasswordInput.placeholder = "••••••••";
  }
}

// زر تغيير اللغة
if (langToggleBtn) {
  langToggleBtn.addEventListener("click", () => {
    currentLang = currentLang === "ar" ? "en" : "ar";
    localStorage.setItem("bookmark_lang", currentLang);
    applyAuthLanguage();
  });
}

// نستدعيها أول ما يشتغل الملف
applyAuthLanguage();

// ----------------------------
// التبديل بين النماذج
// ----------------------------
function showLogin() {
  loginTab.classList.add("active");
  registerTab.classList.remove("active");
  loginForm.classList.remove("hidden");
  registerForm.classList.add("hidden");
  loginError.textContent = "";
}

function showRegister() {
  loginTab.classList.remove("active");
  registerTab.classList.add("active");
  loginForm.classList.add("hidden");
  registerForm.classList.remove("hidden");
  registerError.textContent = "";
}

loginTab.addEventListener("click", showLogin);
registerTab.addEventListener("click", showRegister);
goRegisterLink.addEventListener("click", showRegister);
goLoginLink.addEventListener("click", showLogin);

// ----------------------------
// إنشاء حساب
// ----------------------------
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  registerError.style.color = "#f97373";
  registerError.textContent = "";

  const name = document.getElementById("register-name").value.trim();
  const email = document.getElementById("register-email").value.trim();
  const password = document.getElementById("register-password").value.trim();

  if (!name || !email || !password) {
    registerError.textContent = currentLang === "ar"
      ? "رجاءً املأ جميع الحقول."
      : "Please fill in all fields.";
    return;
  }

  try {
    const userCred = await createUser(auth, email, password);
    await updateProfile(userCred.user, { displayName: name });

    window.location.href = "app.html";
  } catch (err) {
    console.error("Register error:", err);
    registerError.textContent = mapFirebaseError(err);
  }
});

// ----------------------------
// تسجيل الدخول
// ----------------------------
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.style.color = "#f97373";
  loginError.textContent = "";

  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value.trim();

  if (!email || !password) {
    loginError.textContent = currentLang === "ar"
      ? "رجاءً اكتب الإيميل وكلمة المرور."
      : "Please enter your email and password.";
    return;
  }

  try {
    await signIn(auth, email, password);
    window.location.href = "app.html";
  } catch (err) {
    console.error("Login error:", err);
    loginError.textContent = mapFirebaseError(err);
  }
});

// ----------------------------
// تسجيل الدخول بواسطة Google
// ----------------------------
googleBtn.addEventListener("click", async () => {
  loginError.textContent = "";
  registerError.textContent = "";

  try {
    await signInWithPopup(auth, googleProvider);
    window.location.href = "app.html";
  } catch (err) {
    console.error("Google sign-in error:", err);
    loginError.textContent = currentLang === "ar"
      ? "تعذر تسجيل الدخول بحساب Google."
      : "Failed to sign in with Google.";
  }
});

// ----------------------------
// نسيت كلمة السر
// ----------------------------
forgotPasswordLink.addEventListener("click", async () => {
  loginError.textContent = "";
  loginError.style.color = "#f97373";

  const emailInput = document.getElementById("login-email");
  const email = emailInput.value.trim();

  if (!email) {
    loginError.textContent = currentLang === "ar"
      ? "رجاءً اكتب الإيميل أولاً ثم اضغط استعادة."
      : "Please enter your email first, then click reset.";
    return;
  }

  try {
    await resetPassword(auth, email);
    loginError.style.color = "#10b981"; // أخضر
    loginError.textContent = currentLang === "ar"
      ? "تم إرسال رابط إعادة تعيين كلمة السر إلى بريدك."
      : "A password reset link has been sent to your email.";
  } catch (err) {
    console.error("Reset password error:", err);
    loginError.style.color = "#f97373";
    loginError.textContent = mapFirebaseError(err);
  }
});

// ----------------------------
// التحقق من حالة المستخدم (اختياري)
// ----------------------------
onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log("User already logged in:", user.email);
  }
});

// ----------------------------
// تحويل أخطاء Firebase لرسائل
// ----------------------------
function mapFirebaseError(error) {
  const code = error.code || "";

  // نرجّع رسائل بالعربي (ممكن نوسّعها لاحقاً للإنجليزي)
  if (code.includes("auth/email-already-in-use"))
    return currentLang === "ar"
      ? "هذا الإيميل مستخدم من قبل."
      : "This email is already in use.";
  if (code.includes("auth/invalid-email"))
    return currentLang === "ar"
      ? "صيغة الإيميل غير صحيحة."
      : "Invalid email format.";
  if (code.includes("auth/weak-password"))
    return currentLang === "ar"
      ? "كلمة المرور ضعيفة."
      : "Password is too weak.";
  if (code.includes("auth/user-not-found"))
    return currentLang === "ar"
      ? "لا يوجد مستخدم بهذا الإيميل."
      : "No user found with this email.";
  if (code.includes("auth/wrong-password"))
    return currentLang === "ar"
      ? "كلمة المرور غير صحيحة."
      : "Incorrect password.";
  if (code.includes("auth/invalid-credential"))
    return currentLang === "ar"
      ? "الإيميل أو كلمة المرور غير صحيحة."
      : "Invalid email or password.";
  if (code.includes("auth/missing-email"))
    return currentLang === "ar"
      ? "رجاءً اكتب الإيميل."
      : "Please enter your email.";

  return currentLang === "ar"
    ? "حدث خطأ غير متوقع."
    : "An unexpected error occurred.";
}
