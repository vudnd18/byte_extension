const API_BASE_URL = "https://byte.xclabs.io";

function validateToken(token) {
  return fetch(`${API_BASE_URL}/api/users/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then((response) => {
      return response.ok;
    })
    .catch((error) => {
      return false;
    });
}

// Initialize authentication state
let authState = {
  isAuthenticated: false,
  token: null,
  user: null,
  tiktokCookies: null,
  tiktokCookieObject: null,
};

console.log("[DEBUG] Background script initialized");

// Check if user is already logged in when extension starts
chrome.storage.local.get(
  ["token", "user", "tiktokCookies", "tiktokCookieObject"],
  function (result) {
    if (result.token && result.user) {
      validateToken(result.token)
        .then((isValid) => {
          console.log("[DEBUG] Token validation result:", isValid);
          if (isValid) {
            authState = {
              isAuthenticated: true,
              token: result.token,
              user: result.user,
              tiktokCookies: result.tiktokCookies || null,
              tiktokCookieObject: result.tiktokCookieObject || null,
            };
            console.log("[DEBUG] User authenticated on startup:", result.user);
          } else {
            // Token is invalid, clear storage
            chrome.storage.local.remove([
              "token",
              "user",
              "tiktokCookies",
              "tiktokCookieObject",
            ]);
            console.log("[DEBUG] Invalid token on startup, cleared storage");
          }
        })
        .catch((error) => {
          console.error("[DEBUG] Error validating token on startup:", error);
        });
    } else {
      console.log("[DEBUG] No auth data found in storage");
    }
  }
);

// Listen for messages from popup or content scripts
chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
  switch (message.action) {
    case "LOGIN":
      handleLogin(message.data);
      // After login, get TikTok cookies
      getTikTokCookies()
        .then((result) => {
          authState.tiktokCookies = result.cookies;
          authState.tiktokCookieObject = result.cookieObject;
          // Store cookies in local storage
          chrome.storage.local.set({
            tiktokCookies: result.cookies,
            tiktokCookieObject: result.cookieObject,
          });
          sendResponse({
            success: true,
            tiktokCookies: result.cookies,
            tiktokCookieObject: result.cookieObject,
          });
        })
        .catch((error) => {
          sendResponse({ success: true, tiktokCookiesError: error.message });
        });
      return true; // Required for async sendResponse
      break;
    case "LOGOUT":
      handleLogout();
      sendResponse({ success: true });
      break;
    case "GET_AUTH_STATE":
      sendResponse(authState);
      break;
    case "GET_TIKTOK_COOKIES":
      getTikTokCookies()
        .then((result) => {
          authState.tiktokCookies = result.cookies;
          authState.tiktokCookieObject = result.cookieObject;
          chrome.storage.local.set({
            tiktokCookies: result.cookies,
            tiktokCookieObject: result.cookieObject,
          });
          sendResponse({
            success: true,
            cookies: result.cookies,
            cookieObject: result.cookieObject,
          });
        })
        .catch((error) => {
          console.error("[DEBUG] Error getting TikTok cookies:", error);
          sendResponse({ success: false, error: error.message });
        });
      break;
    case "TIKTOK_COOKIES_EXTRACTED":
      handleExtractedCookies(message.cookies);
      sendResponse({ success: true });
      break;
  }
});

// Get TikTok cookies and format them into the specified object schema
async function getTikTokCookies() {
  try {
    const cookies = await chrome.cookies.getAll({ domain: "ads.tiktok.com" });
    debugger;
    // Format cookies into the specified object schema
    const cookieObject = {};

    // List of cookie names we're interested in (based on the provided schema)
    const cookieNames = [
      "tta_attr_id_mirror",
      "pre_country",
      "lang_type",
      "csrftoken",
      "passport_csrf_token",
      "passport_csrf_token_default",
      "d_ticket_ads",
      "i18next",
      "tta_attr_id",
      "_ga",
      "FPAU",
      "_fbp",
      "part",
      "FPID",
      "_ttp",
      "_tt_enable_cookie",
      "FPLC",
      "s_v_web_id",
      "sso_uid_tt_ads",
      "sso_uid_tt_ss_ads",
      "sso_user_ads",
      "sso_user_ss_ads",
      "sid_ucp_sso_v1_ads",
      "ssid_ucp_sso_v1_ads",
      "sid_guard_ads",
      "uid_tt_ads",
      "uid_tt_ss_ads",
      "sid_tt_ads",
      "sessionid_ads",
      "sessionid_ss_ads",
      "sid_ucp_v1_ads",
      "ssid_ucp_v1_ads",
      "ac_csrftoken",
      "_ga_Y2RSHPPW88",
      "ks_theme",
      "_ga_ER02CH5NW5",
      "_ga_HV1FL86553",
      "ttwid",
      "msToken",
      "odin_tt",
    ];

    // Populate the cookie object with available cookies
    cookies.forEach((cookie) => {
      if (cookieNames.includes(cookie.name)) {
        cookieObject[cookie.name] = cookie.value;
      }
    });

    // Check if we have the essential cookies
    const essentialCookies = ["sessionid_ads", "csrftoken", "ttwid", "msToken"];
    const missingEssentialCookies = essentialCookies.filter(
      (name) => !cookieObject[name]
    );

    if (missingEssentialCookies.length > 0) {
      console.warn(
        `[DEBUG] Missing essential cookies: ${missingEssentialCookies.join(
          ", "
        )}`
      );

      // Add a note about the CSP issue if we're missing cookies
      if (cookies.length === 0) {
        console.warn(
          "[DEBUG] No cookies found. This might be due to CSP restrictions."
        );
        console.warn(
          "[DEBUG] Try visiting ads.tiktok.com manually first and log in."
        );
      }
    }
    return {
      cookies: cookies,
      cookieObject: cookieObject,
    };
  } catch (error) {
    console.error("[DEBUG] Error retrieving TikTok cookies:", error);

    // Check if the error is related to CSP
    if (error.message && error.message.includes("Content Security Policy")) {
      console.error(
        "[DEBUG] CSP error detected. This is likely due to TikTok's security restrictions."
      );
      throw new Error(
        "TikTok's Content Security Policy is blocking cookie access. Try visiting ads.tiktok.com manually first."
      );
    }

    throw error;
  }
}

// Handle login
function handleLogin(data) {
  authState = {
    isAuthenticated: true,
    token: data.token,
    user: data.user,
    tiktokCookies: authState.tiktokCookies,
    tiktokCookieObject: authState.tiktokCookieObject,
  };

  // Store auth data in local storage
  chrome.storage.local.set({
    token: data.token,
    user: data.user,
  });
}

// Handle logout
function handleLogout() {
  console.log("[DEBUG] Handling logout");
  authState = {
    isAuthenticated: false,
    token: null,
    user: null,
    tiktokCookies: null,
    tiktokCookieObject: null,
  };
  // Clear auth data from storage
  chrome.storage.local.remove([
    "token",
    "user",
    "tiktokCookies",
    "tiktokCookieObject",
  ]);
  console.log("[DEBUG] User logged out");
}

// Handle cookies extracted by content script
function handleExtractedCookies(extractedCookies) {
  // Convert extracted cookies to our cookie object format
  const cookieObject = {};

  // List of cookie names we're interested in (based on the provided schema)
  const cookieNames = [
    "tta_attr_id_mirror",
    "pre_country",
    "lang_type",
    "csrftoken",
    "passport_csrf_token",
    "passport_csrf_token_default",
    "d_ticket_ads",
    "i18next",
    "tta_attr_id",
    "_ga",
    "FPAU",
    "_fbp",
    "part",
    "FPID",
    "_ttp",
    "_tt_enable_cookie",
    "FPLC",
    "s_v_web_id",
    "sso_uid_tt_ads",
    "sso_uid_tt_ss_ads",
    "sso_user_ads",
    "sso_user_ss_ads",
    "sid_ucp_sso_v1_ads",
    "ssid_ucp_sso_v1_ads",
    "sid_guard_ads",
    "uid_tt_ads",
    "uid_tt_ss_ads",
    "sid_tt_ads",
    "sessionid_ads",
    "sessionid_ss_ads",
    "sid_ucp_v1_ads",
    "ssid_ucp_v1_ads",
    "ac_csrftoken",
    "_ga_Y2RSHPPW88",
    "ks_theme",
    "_ga_ER02CH5NW5",
    "_ga_HV1FL86553",
    "ttwid",
    "msToken",
    "odin_tt",
  ];

  // Populate the cookie object with available cookies
  for (const name of cookieNames) {
    if (extractedCookies[name]) {
      cookieObject[name] = extractedCookies[name];
    }
  }

  // Merge with existing cookie object if available
  if (authState.tiktokCookieObject) {
    for (const name of cookieNames) {
      if (!cookieObject[name] && authState.tiktokCookieObject[name]) {
        cookieObject[name] = authState.tiktokCookieObject[name];
      }
    }
  }
  // Update auth state and storage
  authState.tiktokCookieObject = cookieObject;
  chrome.storage.local.set({ tiktokCookieObject: cookieObject });

  // Notify any open popups about the updated cookies
  chrome.runtime.sendMessage({
    action: "TIKTOK_COOKIES_UPDATED",
    cookieObject: cookieObject,
  });
}
