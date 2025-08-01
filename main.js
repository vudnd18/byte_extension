document.addEventListener("DOMContentLoaded", function () {
  // Check if current URL is allowed
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    if (tabs[0] && tabs[0].url) {
      const url = new URL(tabs[0].url);
      const allowedDomains = ["ads.tiktok.com", "business.tiktok.com"];
      const hasAadvid = url.searchParams.has("aadvid");

      if (!allowedDomains.includes(url.hostname) || !hasAadvid) {
        // Hide all sections
        const loginSection = document.getElementById("login-section");
        const userSection = document.getElementById("user-section");
        const container = document.getElementById("not-valid");

        // Delete both sections
        if (loginSection) loginSection.remove();
        if (userSection) userSection.remove();

        // Remove any existing error message
        const existingError = container.querySelector(".error-message");
        if (existingError) {
          existingError.remove();
        }

        // Show error message
        const errorDiv = document.createElement("div");
        errorDiv.className = "";
        errorDiv.style.textAlign = "center";
        errorDiv.style.padding = "20px";
        errorDiv.style.lineHeight = "1.4";
        errorDiv.setAttribute(
          "data-translate",
          !allowedDomains.includes(url.hostname) ? "invalidUrl" : "noAadvid"
        );
        container.appendChild(errorDiv);

        // Initial translation
        translate(
          !allowedDomains.includes(url.hostname) ? "invalidUrl" : "noAadvid"
        ).then((text) => {
          errorDiv.textContent = text;
        });
        return;
      }
    }
  });

  // Language translations
  const translations = {
    vi: {
      emailPlaceholder: "Nhập email",
      passwordPlaceholder: "Nhập mật khẩu",
      email: "Email",
      password: "Mật khẩu",
      welcome: "Xin chào,",
      credits: "Byte Coins còn lại:",
      currentTikTokAds: "TikTok Ads ID hiện tại",
      tiktokAdsList: "Danh sách tài khoản TikTok Ads IDs",
      noTikTokAds:
        "Không có tài khoản TikTok Ads IDs. Hãy liên hệ quản trị viên để được hỗ trợ.",
      paymentAmount: "Nhập số tiền",
      selfPayment: "Thanh toán",
      // minPayment: "Số tiền thanh toán tối thiểu: 500,000",
      processing: "Đang xử lý...",
      login: "Đăng nhập",
      logout: "Đăng xuất",
      loginError: "Email hoặc password không đúng. Vui lòng thử lại.",
      accountDisabled:
        "Tài khoản của bạn đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên để được hỗ trợ.",
      noTikTokAdsId:
        "Không tìm thấy TikTok Ads ID. Vui lòng truy cập vào ads.tiktok.com và chọn 1 tài khoản.",
      noTikTokCookie: "Không tìm thấy cookie TikTok. Vui lòng đăng nhập lại.",
      noCredits:
        "Tài khoản của bạn đã hết tín dụng. Vui lòng liên hệ quản trị viên để được hỗ trợ.",
      creditError:
        "Lỗi khi lấy thông tin tín dụng. Vui lòng liên hệ quản trị viên để được hỗ trợ.",
      invalidTikTokAdsId:
        "TikTok Ads ID hiện tại không tồn tại trong danh sách của bạn. Vui lòng liên hệ admin để add thêm tk Tiktok.",
      paymentError:
        "Có lỗi xảy ra, không tạo được link tự nạp tiền. Hãy kiểm tra lại số tiền và thử lại ",
      invalidUrl: "Vui lòng mở extension này trên ads.tiktok.com",
      noAadvid:
        "Vui lòng chọn một tài khoản TikTok Ads trước khi sử dụng extension này",
    },
    en: {
      emailPlaceholder: "Enter email",
      passwordPlaceholder: "Enter password",
      email: "Email",
      password: "Password",
      welcome: "Hello,",
      credits: "Remaining Byte Coin:",
      currentTikTokAds: "Current TikTok Ads ID",
      tiktokAdsList: "List of TikTok Ads IDs",
      noTikTokAds:
        "No TikTok Ads IDs available. Please contact administrator for support.",
      paymentAmount: "Enter amount",
      selfPayment: "Check out",
      // minPayment: "Minimum payment amount: 500,000",
      processing: "Processing...",
      login: "Log In",
      logout: "Logout",
      emailPlaceholder: "Email",
      passwordPlaceholder: "Enter password",
      loginError: "Invalid email or password. Please try again.",
      accountDisabled:
        "Your account has been disabled. Please contact administrator for support.",
      noTikTokAdsId:
        "No TikTok Ads ID found. Please visit ads.tiktok.com and select an account.",
      noTikTokCookie: "No TikTok cookie found. Please login again.",
      noCredits:
        "Your account has no credits left. Please contact administrator for support.",
      creditError:
        "Error fetching credit information. Please contact administrator for support.",
      invalidTikTokAdsId:
        "Current TikTok Ads ID does not exist in your list. Please contact admin to add TikTok account.",
      paymentError:
        "An error occurred, could not create payment link. Please check the amount and try again.",
      invalidUrl: "Please open this extension on ads.tiktok.com",
      noAadvid:
        "Please select a TikTok Ads account before using this extension",
    },
  };

  // Language handling functions
  function getCurrentLanguage() {
    return new Promise((resolve) => {
      chrome.storage.local.get(["language"], function (result) {
        resolve(result.language || "vi");
      });
    });
  }

  function setLanguage(lang) {
    chrome.storage.local.set({ language: lang }, function () {
      updateUIWithLanguage(lang);
    });
  }

  function translate(key, params = {}) {
    return getCurrentLanguage().then((lang) => {
      let text = translations[lang][key];
      for (const [param, value] of Object.entries(params)) {
        text = text.replace(`{${param}}`, value);
      }
      return text;
    });
  }

  function updateUIWithLanguage(lang) {
    // Update all text elements with new language
    const elements = document.querySelectorAll("[data-translate]");
    elements.forEach(async (element) => {
      const key = element.getAttribute("data-translate");
      const params = JSON.parse(element.getAttribute("data-params") || "{}");
      element.textContent = await translate(key, params);
    });

    // Update all placeholder translations
    const placeholderElements = document.querySelectorAll(
      "[data-translate-placeholder]"
    );
    placeholderElements.forEach(async (element) => {
      const key = element.getAttribute("data-translate-placeholder");
      element.placeholder = await translate(key);
    });
  }

  // Initialize language selectors
  const languageSelects = document.querySelectorAll(".language-dropdown");
  languageSelects.forEach((languageSelect) => {
    getCurrentLanguage().then((lang) => {
      languageSelect.value = lang;
    });

    languageSelect.addEventListener("change", function (e) {
      setLanguage(e.target.value);
    });
  });

  // Update error messages with translations
  const errorMessages = document.querySelectorAll(".error-message");
  errorMessages.forEach((errorMessage) => {
    const translateKey = errorMessage.getAttribute("data-translate");
    if (translateKey) {
      translate(translateKey).then((text) => {
        errorMessage.textContent = text;
      });
    }
  });

  const paymentErrorMessage = document.getElementById("payment-error-message");
  if (paymentErrorMessage) {
    const translateKey = paymentErrorMessage.getAttribute("data-translate");
    if (translateKey) {
      translate(translateKey).then((text) => {
        paymentErrorMessage.textContent = text;
      });
    }
  }

  // Initialize language selector

  const userLoginDiv = document.getElementById("login-section");
  const loginForm = document.getElementById("login-form");
  const loginError = document.getElementById("login-error");
  const submitBtn = loginForm.querySelector(".btn-signin");

  // Logged in section
  const divUserLoggedDiv = document.getElementById("user-section");
  const userWelcomeDiv = document.querySelector(".user-welcome");
  const authErrorDiv = document.getElementById("auth-error");
  const userCreditDiv = document.querySelector(".user-credit-container");
  const currentActiveTikTokAdsDiv = document.querySelector(
    ".current-active-tiktok-ads-section"
  );
  const tikTokAdsListDiv = document.querySelector(".tiktok-ads-section");
  const adsIdsList = document.getElementById("tiktok-ads-ids-list");
  const paymentSection = document.querySelector(".payment-section");
  const paymentButton = document.getElementById("payment-button");
  const logoutBtn = document.getElementById("logout-btn");

  function setActiveTikTokAdsId(adsId) {
    chrome.storage.local.set({ activeTikTokAdsId: adsId }, function () {
      displayActiveTikTokAds(adsId);
    });
  }

  function extractAadvidFromUrl(url) {
    try {
      const urlObj = new URL(url);
      return urlObj.searchParams.get("aadvid");
    } catch (error) {
      console.error("[DEBUG] Error extracting aadvid from URL:", error);
      return null;
    }
  }

  function showUserLogin() {
    getCurrentLanguage();
    userLoginDiv.classList.remove("hidden");
    divUserLoggedDiv.classList.add("hidden");
    loginForm.reset();
    setTimeout(() => {
      const emailInput = document.getElementById("email");
      if (emailInput) emailInput.focus();
    }, 300);
    chrome.storage.local.remove(["token", "tiktokCookieObject"], function () {
      console.log("[DEBUG] Token and TikTok cookie object cleared");
    });

    const passwordToggle = document.getElementById("password-toggle");
    const passwordInput = document.getElementById("password");

    if (passwordToggle && passwordInput) {
      passwordToggle.addEventListener("click", function () {
        const type =
          passwordInput.getAttribute("type") === "password"
            ? "text"
            : "password";
        passwordInput.setAttribute("type", type);

        // Update the icon based on password visibility
        const eyeIcon = this.querySelector("svg");
        if (type === "text") {
          eyeIcon.innerHTML =
            '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><line x1="1" y1="1" x2="23" y2="23"></line>';
        } else {
          eyeIcon.innerHTML =
            '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
        }
      });
    }
  }

  function showUserLogged() {
    userLoginDiv.classList.add("hidden");
    divUserLoggedDiv.classList.remove("hidden");
    loginForm.reset();
  }

  function resetButtonLogin() {
    if (submitBtn) {
      submitBtn.innerHTML = "Đăng nhập";
      submitBtn.disabled = false;
    }
  }

  function showUserWelcome(user) {
    const welcomeSpan = userWelcomeDiv.querySelector("span");
    const welcomeText = userWelcomeDiv.querySelector(
      'p[data-translate="welcome"]'
    );

    if (welcomeSpan) {
      welcomeSpan.innerHTML = user.email;
      translate("welcome").then((text) => {
        welcomeText.textContent = text;
      });
      userWelcomeDiv.classList.remove("hidden");
    }
  }

  async function showUserCredit(userCredit) {
    const creditSpan = document.querySelector('span[data-translate="credits"]');
    if (creditSpan) {
      translate("credits").then((text) => {
        creditSpan.textContent = text;
      });
    }
    userCreditDiv.textContent = userCredit.quantity;
  }

  function displayActiveTikTokAds(currentTikTokAds) {
    currentActiveTikTokAdsDiv.classList.remove("hidden");
    const activeAdsId = document.querySelector(".active-ads-id");
    activeAdsId.textContent = currentTikTokAds;
  }

  function formatNumber(input) {
    let value = input.value.replace(/[^\d]/g, "");
    let formattedValue = new Intl.NumberFormat("en-US").format(value);
    input.value = formattedValue;
    if (paymentButton) {
      const numericValue = parseInt(value.replace(/,/g, ""));
      paymentButton.disabled = !numericValue;
    }
  }

  function showPaymentSection(token, currentActiveTikTokAds) {
    paymentSection.classList.remove("hidden");
    const paymentAmount = document.getElementById("payment-amount");
    if (paymentAmount) {
      paymentAmount.addEventListener("input", function () {
        formatNumber(this);
      });
    }
    paymentButton.addEventListener("click", async function () {
      const amount = paymentAmount.value.replace(/,/g, "");

      const numericAmount = parseInt(amount);
      try {
        const result = await Auth.useCredit(
          token,
          currentActiveTikTokAds,
          numericAmount
        );
        console.log("numericAmount", numericAmount);

        paymentButton.disabled = true;
        translate("processing").then((text) => {
          paymentButton.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${text}`;
        });

        Cookies.makePaymentRequest(
          {
            onFormHtmlSuccess: (formHtmlUrl) => {
              console.log("[DEBUG] Form HTML URL received:", formHtmlUrl);
              paymentButton.disabled = false;
              translate("selfPayment").then((text) => {
                paymentButton.innerHTML = text;
              });
            },
            onSuccess: (data) => {
              console.log("[DEBUG] Payment request successful:", data);
              paymentButton.disabled = false;
              translate("selfPayment").then((text) => {
                paymentButton.innerHTML = text;
              });
            },
            onError: (error) => {
              console.error("[DEBUG] Payment request error:", error);
              translate("paymentError").then((text) => {
                paymentErrorMessage.textContent = text;
                paymentErrorMessage.setAttribute(
                  "data-translate",
                  "paymentError"
                );
              });
              paymentButton.disabled = false;
              translate("selfPayment").then((text) => {
                paymentButton.innerHTML = text;
              });
            },
          },
          currentActiveTikTokAds,
          numericAmount
        ).then(async (data) => {
          if (data.code !== 0) {
            await Auth.refundCredit(
              token,
              currentActiveTikTokAds,
              numericAmount,
              data
            );
            translate("paymentError").then((text) => {
              paymentErrorMessage.textContent = text;
              paymentErrorMessage.setAttribute(
                "data-translate",
                "paymentError"
              );
            });
            paymentButton.disabled = false;
            translate("selfPayment").then((text) => {
              paymentButton.innerHTML = text;
            });
          }
          const userLocalStorage = await chrome.storage.local.get(["user"]);
          const user = userLocalStorage.user;
          if (user && user.type === "paying") {
            const userCredit = await Auth.getCredit(token);
            showUserCredit(userCredit);
          }
        });
      } catch (err) {
        console.error("[DEBUG] Error using credit:", err);
        translate("paymentError").then((text) => {
          paymentErrorMessage.textContent = text;
          paymentErrorMessage.setAttribute("data-translate", "paymentError");
        });
        paymentButton.disabled = false;
        translate("selfPayment").then((text) => {
          paymentButton.innerHTML = text;
        });
      }
    });
  }

  function showTikTokAdsIds(tikTokAdsIds) {
    tikTokAdsListDiv.classList.remove("hidden");
    const tikTokAdsListTitle = document.querySelector(".tiktok-ads-list-title");
    if (tikTokAdsIds.length > 0) {
      translate("tiktokAdsList").then((text) => {
        tikTokAdsListTitle.textContent = text;
      });
      adsIdsList.innerHTML = "";
      tikTokAdsIds.forEach((tikTokAdsId) => {
        const tag = document.createElement("span");
        tag.className = "tiktok-ads-tag";
        tag.textContent = tikTokAdsId.tiktok_ads_id;
        adsIdsList.appendChild(tag);
      });
    } else {
      translate("noTikTokAds").then((text) => {
        tikTokAdsListTitle.textContent = text;
      });
    }
  }

  // Login form submit
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const identifier = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    if (!identifier || !password) {
      if (!identifier || !password) {
        translate("loginError").then((text) => {
          loginError.textContent = text;
        });
        return;
      }
    }
    const submitBtn = loginForm.querySelector(".btn-signin");
    if (submitBtn) {
      translate("processing").then((text) => {
        submitBtn.innerHTML = `<div class="loading-spinner"></div> ${text}`;
      });
      submitBtn.disabled = true;
    }
    Auth.handleLogin(identifier, password, {
      onLoginSuccess: async function (user, token) {
        resetButtonLogin();

        if (user.enabled === false) {
          translate("accountDisabled").then((text) => {
            loginError.textContent = text;
            loginError.setAttribute("data-translate", "accountDisabled");
          });
          Auth.handleLogout(function () {
            showUserLogin();
          });
        }
        showUserLogged();
        showUserWelcome(user);
        let userCredit;
        if (user.type === "paying") {
          try {
            userCredit = await Auth.getCredit(token);
            showUserCredit(userCredit);
          } catch (err) {
            translate("creditError").then((text) => {
              authErrorDiv.textContent = text;
              authErrorDiv.setAttribute("data-translate", "creditError");
            });
          }
        }
        const result = await chrome.storage.local.get(["activeTikTokAdsId"]);
        const currentTikTokAds = result.activeTikTokAdsId;

        if (currentTikTokAds) {
          displayActiveTikTokAds(currentTikTokAds);
        } else {
          translate("noTikTokAdsId").then((text) => {
            authErrorDiv.textContent = text;
            authErrorDiv.setAttribute("data-translate", "noTikTokAdsId");
          });
          return;
        }
        const tikTokAdsIds = await Auth.getTikTokAdsIds(token);
        if (tikTokAdsIds.length == 0) {
          return;
        }

        const currentTikTokAdsExists = tikTokAdsIds.some(
          (item) => item.tiktok_ads_id === currentTikTokAds
        );
        if (!currentTikTokAdsExists) {
          translate("invalidTikTokAdsId").then((text) => {
            authErrorDiv.textContent = text;
            authErrorDiv.setAttribute("data-translate", "invalidTikTokAdsId");
          });
          return;
        }

        if (user.type === "paying" && userCredit.quantity == 0) {
          translate("noCredits").then((text) => {
            authErrorDiv.textContent = text;
          });
          return;
        }

        const refreshButton = document.createElement("button");
        refreshButton.id = "refresh-cookies-btn";
        refreshButton.textContent = "Refresh Cookies";
        authErrorDiv.parentNode.insertBefore(
          refreshButton,
          authErrorDiv.nextSibling
        );

        refreshButton.addEventListener("click", () => {
          Cookies.refreshTikTokCookies(
            {
              onCookieObjectReceived: (cookieObject) => {
                showPaymentSection(token, currentTikTokAds);
              },
              onError: (error) => {
                authErrorDiv.textContent = error;
              },
            },
            currentTikTokAds
          );
        });

        const cookieKey = "tiktokCookieObject_" + currentTikTokAds;
        const resultTiktokCookie = await chrome.storage.local.get([cookieKey]);
        if (!resultTiktokCookie[cookieKey]) {
          translate("noTikTokCookie").then((text) => {
            authErrorDiv.textContent = text;
            authErrorDiv.setAttribute("data-translate", "noTikTokCookie");
          });
          return;
        }
        showPaymentSection(
          token,
          currentTikTokAds,
          resultTiktokCookie.tiktokCookieObject
        );
      },
      onLoginError: function (error) {
        // Reset button state
        resetButtonLogin();
        if (loginError) {
          translate("loginError").then((text) => {
            loginError.textContent = text;
            loginError.setAttribute("data-translate", "loginError");
          });
        }
      },
    });
  });
  Auth.checkAuthState({
    onAuthenticated: async function (authState) {
      const { token } = authState;
      const user = await Auth.getMe(token);

      if (user.enabled === false || user.blocked === true) {
        translate("accountDisabled").then((text) => {
          loginError.textContent = text;
          loginError.setAttribute("data-translate", "accountDisabled");
        });
        Auth.handleLogout(function () {
          showUserLogin();
        });
      }
      showUserLogged();
      showUserWelcome(user);

      if (!token) {
        translate("noTikTokCookie").then((text) => {
          authErrorDiv.textContent = text;
          authErrorDiv.setAttribute("data-translate", "noTikTokCookie");
        });
      }

      let userCredit;
      if (user.type === "paying") {
        try {
          userCredit = await Auth.getCredit(token);
          showUserCredit(userCredit);
        } catch (err) {
          translate("creditError").then((text) => {
            authErrorDiv.textContent = text;
            authErrorDiv.setAttribute("data-translate", "creditError");
          });
        }
      }

      const result = await chrome.storage.local.get(["activeTikTokAdsId"]);
      const currentTikTokAds = result.activeTikTokAdsId;

      if (currentTikTokAds) {
        displayActiveTikTokAds(currentTikTokAds);
      } else {
        translate("noTikTokAdsId").then((text) => {
          authErrorDiv.textContent = text;
          authErrorDiv.setAttribute("data-translate", "noTikTokAdsId");
        });
        return;
      }
      const tikTokAdsIds = await Auth.getTikTokAdsIds(token);
      if (tikTokAdsIds.length == 0) {
        return;
      }

      const currentTikTokAdsExists = tikTokAdsIds.some(
        (item) => item.tiktok_ads_id === currentTikTokAds
      );
      if (!currentTikTokAdsExists) {
        translate("invalidTikTokAdsId").then((text) => {
          authErrorDiv.textContent = text;
          authErrorDiv.setAttribute("data-translate", "invalidTikTokAdsId");
        });
        return;
      }

      if (user.type === "paying" && userCredit.quantity == 0) {
        translate("noCredits").then((text) => {
          authErrorDiv.textContent = text;
          authErrorDiv.setAttribute("data-translate", "noCredits");
        });
        return;
      }

      const refreshButton = document.createElement("button");
      refreshButton.id = "refresh-cookies-btn";
      refreshButton.textContent = "Refresh Cookies";
      authErrorDiv.parentNode.insertBefore(
        refreshButton,
        authErrorDiv.nextSibling
      );

      refreshButton.addEventListener("click", () => {
        Cookies.refreshTikTokCookies(
          {
            onCookieObjectReceived: (cookieObject) => {
              showPaymentSection(token, currentTikTokAds);
            },
            onError: (error) => {
              authErrorDiv.textContent = error;
            },
          },
          currentTikTokAds
        );
      });

      const cookieKey = "tiktokCookieObject_" + currentTikTokAds;
      const resultTiktokCookie = await chrome.storage.local.get([cookieKey]);

      if (!resultTiktokCookie[cookieKey]) {
        translate("noTikTokCookie").then((text) => {
          authErrorDiv.textContent = text;
          authErrorDiv.setAttribute("data-translate", "noTikTokCookie");
        });
        return;
      }
      showPaymentSection(token, currentTikTokAds);
    },
    onNotAuthenticated: function () {
      showUserLogin();
    },
  });

  chrome.tabs.onUpdated.addListener(function (tabId, changeInfo, tab) {
    if (changeInfo.status === "complete" && tab.url) {
      if (tab.url.includes("ads.tiktok.com")) {
        const aadvid = extractAadvidFromUrl(tab.url);
        if (aadvid) {
          setActiveTikTokAdsId(aadvid);
        }
      }
    }
  });

  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    if (tabs[0] && tabs[0].url && tabs[0].url.includes("ads.tiktok.com")) {
      const aadvid = extractAadvidFromUrl(tabs[0].url);
      if (aadvid) {
        setActiveTikTokAdsId(aadvid);
      }
    }
  });

  logoutBtn.addEventListener("click", function () {
    Auth.handleLogout(function () {
      showUserLogin();
    });
  });

  // Update all text elements with data-translate attributes
  document.querySelectorAll("[data-translate]").forEach((element) => {
    debugger;
    const key = element.getAttribute("data-translate");
    const params = JSON.parse(element.getAttribute("data-params") || "{}");
    translate(key, params).then((text) => {
      element.textContent = text;
    });
    const placeholderElements = document.querySelectorAll(
      "[data-translate-placeholder]"
    );

    placeholderElements.forEach(async (element) => {
      const key = element.getAttribute("data-translate-placeholder");
      element.placeholder = await translate(key);
    });
  });
});
