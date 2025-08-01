// ui.js - UI manipulation functions

// Function to show login section
function showLoginSection(loginSection, userSection, loginForm) {
  console.log("[DEBUG] Showing login section");
  loginSection.classList.remove("hidden");
  userSection.classList.add("hidden");
  loginForm.reset();

  // Focus on email input after a short delay (for animation)
  setTimeout(() => {
    const emailInput = document.getElementById("email");
    if (emailInput) emailInput.focus();
  }, 300);
}

// Function to show user section
function showUserSection(loginSection, userSection, userName, user) {
  console.log("[DEBUG] Showing user section for:", user);
  loginSection.classList.add("hidden");
  userSection.classList.remove("hidden");
  userName.textContent = user.name || user.email || "User";
}

// Function to display TikTok cookie object
function displayTikTokCookieObject(
  cookieObject,
  tiktokCookiesStatus,
  tiktokCookiesList,
  buttonContainer
) {
  console.log("[DEBUG] Displaying TikTok cookie object:", cookieObject);

  if (!cookieObject || Object.keys(cookieObject).length === 0) {
    tiktokCookiesStatus.textContent =
      "No TikTok cookies found. Try visiting ads.tiktok.com first.";
    tiktokCookiesList.innerHTML = "";
    tiktokCookiesList.appendChild(buttonContainer);
    return;
  }

  tiktokCookiesStatus.textContent = `Found ${
    Object.keys(cookieObject).length
  } TikTok cookies`;
  tiktokCookiesList.innerHTML = "";

  // Add the TikTok buttons at the top
  tiktokCookiesList.appendChild(buttonContainer);

  // Create a formatted display of the cookie object
  const cookieObjectDisplay = document.createElement("div");
  cookieObjectDisplay.className = "cookie-object";

  // Add a copy button
  const copyButton = document.createElement("button");
  copyButton.className = "btn btn-small";
  copyButton.textContent = "Copy Cookie Object";
  copyButton.addEventListener("click", function () {
    const cookieObjectString = JSON.stringify(cookieObject, null, 2);
    navigator.clipboard
      .writeText(cookieObjectString)
      .then(() => {
        copyButton.textContent = "Copied!";
        setTimeout(() => {
          copyButton.textContent = "Copy Cookie Object";
        }, 2000);
      })
      .catch((err) => {
        console.error("[DEBUG] Error copying to clipboard:", err);
        copyButton.textContent = "Copy Failed";
        setTimeout(() => {
          copyButton.textContent = "Copy Cookie Object";
        }, 2000);
      });
  });
  tiktokCookiesList.appendChild(copyButton);

  // Display each cookie in the object
  Object.entries(cookieObject).forEach(([name, value]) => {
    const cookieItem = document.createElement("div");
    cookieItem.className = "cookie-item";

    const cookieName = document.createElement("div");
    cookieName.className = "cookie-name";
    cookieName.textContent = name;

    const cookieValue = document.createElement("div");
    cookieValue.className = "cookie-value";
    // Truncate long cookie values
    cookieValue.textContent =
      value.length > 30 ? value.substring(0, 30) + "..." : value;

    cookieItem.appendChild(cookieName);
    cookieItem.appendChild(cookieValue);
    tiktokCookiesList.appendChild(cookieItem);
  });

  // Add a note about CSP if we're missing essential cookies
  const cookieCheck = Cookies.checkEssentialCookies(cookieObject);
  if (!cookieCheck.hasAllEssential) {
    const noteDiv = document.createElement("div");
    noteDiv.className = "cookie-note";
    noteDiv.textContent = `Note: Some essential cookies are missing (${cookieCheck.missingCookies.join(
      ", "
    )}). Try visiting TikTok Ads directly.`;
    tiktokCookiesList.appendChild(noteDiv);
  }
}

// Function to display TikTok cookies
function displayTikTokCookies(
  cookies,
  tiktokCookiesStatus,
  tiktokCookiesList,
  buttonContainer
) {
  console.log("[DEBUG] Displaying TikTok cookies:", cookies);

  if (!cookies || cookies.length === 0) {
    tiktokCookiesStatus.textContent =
      "No TikTok cookies found. Try visiting ads.tiktok.com first.";
    tiktokCookiesList.innerHTML = "";
    tiktokCookiesList.appendChild(buttonContainer);
    return;
  }

  tiktokCookiesStatus.textContent = `Found ${cookies.length} TikTok cookies`;
  tiktokCookiesList.innerHTML = "";

  // Add the TikTok buttons at the top
  tiktokCookiesList.appendChild(buttonContainer);

  cookies.forEach((cookie) => {
    const cookieItem = document.createElement("div");
    cookieItem.className = "cookie-item";

    const cookieName = document.createElement("div");
    cookieName.className = "cookie-name";
    cookieName.textContent = cookie.name;

    const cookieValue = document.createElement("div");
    cookieValue.className = "cookie-value";
    // Truncate long cookie values
    cookieValue.textContent =
      cookie.value.length > 30
        ? cookie.value.substring(0, 30) + "..."
        : cookie.value;

    cookieItem.appendChild(cookieName);
    cookieItem.appendChild(cookieValue);
    tiktokCookiesList.appendChild(cookieItem);
  });
}

// Function to show TikTok cookies error
function showTikTokCookiesError(
  error,
  tiktokCookiesStatus,
  tiktokCookiesList,
  buttonContainer
) {
  console.error("[DEBUG] TikTok cookies error:", error);
  tiktokCookiesStatus.textContent = "Error fetching TikTok cookies: " + error;
  tiktokCookiesList.innerHTML = "";
  tiktokCookiesList.appendChild(buttonContainer);

  // Add a note about CSP if the error mentions it
  if (error.includes("Content Security Policy")) {
    const cspNote = document.createElement("div");
    cspNote.className = "cookie-note csp-error";
    cspNote.innerHTML =
      "TikTok's Content Security Policy is preventing direct cookie access. <br><br>Please click the button above to open TikTok Ads in a new tab, log in there, and then return to this extension.";
    tiktokCookiesList.appendChild(cspNote);
  }
}

// Function to create a message element
function createMessage(
  type,
  text,
  parent,
  autoRemove = true,
  removeDelay = 3000
) {
  const messageElement = document.createElement("div");
  messageElement.className =
    type === "error"
      ? "cookie-note csp-error"
      : type === "loading"
      ? "loading-message"
      : "success-message";
  messageElement.textContent = text;

  if (parent) {
    parent.prepend(messageElement);
  }

  if (autoRemove) {
    setTimeout(() => {
      if (messageElement.parentNode) {
        messageElement.parentNode.removeChild(messageElement);
      }
    }, removeDelay);
  }

  return messageElement;
}

// Function to create TikTok buttons
function createTikTokButtons() {
  // Create a button container
  const buttonContainer = document.createElement("div");
  buttonContainer.className = "button-container";

  // Add a button to open TikTok Ads
  const openTikTokBtn = document.createElement("button");
  openTikTokBtn.className = "btn btn-small btn-tiktok";
  openTikTokBtn.textContent = "Open TikTok Ads";
  openTikTokBtn.style.marginBottom = "10px";

  // Add a button for payment redirect request
  const paymentRedirectBtn = document.createElement("button");
  paymentRedirectBtn.className = "btn btn-small btn-payment";
  paymentRedirectBtn.textContent = "Make Payment Request";
  paymentRedirectBtn.style.marginBottom = "10px";
  paymentRedirectBtn.style.marginLeft = "5px";

  buttonContainer.appendChild(openTikTokBtn);
  buttonContainer.appendChild(paymentRedirectBtn);

  return {
    container: buttonContainer,
    openTikTokBtn,
    paymentRedirectBtn,
  };
}

// Function to setup login form interactions
function setupLoginAnimations() {
  // Setup password visibility toggle
  const passwordToggle = document.getElementById("password-toggle");
  const passwordInput = document.getElementById("password");

  if (passwordToggle && passwordInput) {
    passwordToggle.addEventListener("click", function () {
      const type =
        passwordInput.getAttribute("type") === "password" ? "text" : "password";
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

  // Setup remember me checkbox
  const rememberMeCheckbox = document.getElementById("remember-me");
  if (rememberMeCheckbox) {
    // Check if there's a saved preference
    chrome.storage.local.get(["rememberMe"], function (result) {
      if (result.rememberMe) {
        rememberMeCheckbox.checked = true;
      }
    });

    // Save preference when changed
    rememberMeCheckbox.addEventListener("change", function () {
      chrome.storage.local.set({ rememberMe: this.checked });
      console.log("[DEBUG] Remember me preference saved:", this.checked);
    });
  }

  // Setup Google sign-in button
  const googleSignInBtn = document.querySelector(".btn-google");
  if (googleSignInBtn) {
    googleSignInBtn.addEventListener("click", function () {
      console.log("[DEBUG] Google sign-in clicked");
      // This would typically open a Google OAuth flow
      // For now, just show a message
      const loginError = document.getElementById("login-error");
      if (loginError) {
        loginError.textContent =
          "Google sign-in is not implemented in this demo.";
        setTimeout(() => {
          loginError.textContent = "";
        }, 3000);
      }
    });
  }

  // Setup sign-up link
  const signupLink = document.querySelector(".signup-link");
  if (signupLink) {
    signupLink.addEventListener("click", function (e) {
      e.preventDefault();
      console.log("[DEBUG] Sign up link clicked");
      // This would typically navigate to a sign-up page
      // For now, just show a message
      const loginError = document.getElementById("login-error");
      if (loginError) {
        loginError.textContent = "Sign up is not implemented in this demo.";
        setTimeout(() => {
          loginError.textContent = "";
        }, 3000);
      }
    });
  }

  // Setup forgot password link
  const forgotPasswordLink = document.querySelector(".forgot-password");
  if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener("click", function (e) {
      e.preventDefault();
      console.log("[DEBUG] Forgot password link clicked");
      // This would typically navigate to a password reset page
      // For now, just show a message
      const loginError = document.getElementById("login-error");
      if (loginError) {
        loginError.textContent =
          "Password reset is not implemented in this demo.";
        setTimeout(() => {
          loginError.textContent = "";
        }, 3000);
      }
    });
  }
}

// Export functions
window.UI = {
  showLoginSection,
  showUserSection,
  displayTikTokCookieObject,
  displayTikTokCookies,
  showTikTokCookiesError,
  createMessage,
  createTikTokButtons,
  setupLoginAnimations,
};
