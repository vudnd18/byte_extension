// cookies.js - TikTok cookie handling

// Function to refresh TikTok cookies
function refreshTikTokCookies(callbacks) {
  console.log("[DEBUG] Refreshing TikTok cookies");

  if (callbacks.onStartRefresh) {
    callbacks.onStartRefresh();
  }

  chrome.runtime.sendMessage(
    { action: "GET_TIKTOK_COOKIES" },
    function (response) {
      console.log("[DEBUG] Get TikTok cookies response:", response);
      debugger;
      if (response && response.success) {
        if (response.cookieObject) {
          // Save cookie object to storage
          chrome.storage.sync.set(
            { tiktokCookieObject: response.cookieObject },
            function () {
              console.log("[DEBUG] TikTok cookie object saved to storage");
            }
          );

          if (callbacks.onCookieObjectReceived) {
            callbacks.onCookieObjectReceived(response.cookieObject);
          }
        } else if (response.cookies) {
          // Save cookies to storage
          chrome.storage.sync.set(
            { tiktokCookies: response.cookies },
            function () {
              console.log("[DEBUG] TikTok cookies saved to storage");
            }
          );

          if (callbacks.onCookiesReceived) {
            callbacks.onCookiesReceived(response.cookies);
          }
        }
      } else {
        const errorMessage =
          response && response.error
            ? response.error
            : "Failed to fetch cookies";

        if (callbacks.onError) {
          callbacks.onError(errorMessage);
        }
      }
    }
  );
}

// Function to make a payment redirect request
async function makePaymentRequest(
  cookieObject,
  callbacks,
  tiktok_ads_id,
  amount
) {
  try {
    // Create cookie string from the cookie object
    const cookieString = Object.entries(cookieObject)
      .map(([key, value]) => `${key}=${value}`)
      .join("; ");

    // Set up the request URL and data
    const url = `https://ads.tiktok.com/api/v3/i18n/payment/redirect/?aadvid=${tiktok_ads_id}&req_src=bidding&msToken=${cookieObject.msToken}`;

    const headers = {
      accept: "application/json, text/plain, */*",
      "accept-language": "en-US,en;q=0.9,vi;q=0.8",
      "cache-control": "no-cache",
      "content-type": "application/json",
      cookie: cookieString,
      origin: "https://ads.tiktok.com",
      pragma: "no-cache",
      priority: "u=1, i",
      referer: `https://ads.tiktok.com/i18n/account/payment?aadvid=${tiktok_ads_id}`,
      "sec-ch-ua":
        '"Not A(Brand";v="8", "Chromium";v="132", "Google Chrome";v="132"',
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": '"macOS"',
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "same-origin",
      "trace-log-adv-id": `${tiktok_ads_id}`,
      "user-agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36",
      "x-csrftoken": cookieObject.csrftoken,
    };

    const data = {
      amount: amount.toString(),
      risk_info: {
        cookie_enabled: false,
        screen_width: 2560,
        screen_height: 1440,
        browser_language: "en-US",
        browser_platform: "MacIntel",
        browser_name: "Mozilla",
        browser_version:
          "5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36",
        browser_online: true,
        timezone_name: "Asia/Saigon",
        device_platform: "web",
      },
      upay_route: 1,
      use_sdk: 1,
      ad_channel: "TTAM_PAYMENT_PAGE",
    };

    console.log("[DEBUG] Making POST request to TikTok Ads API");
    console.log("[DEBUG] Headers:", headers);
    console.log("[DEBUG] Data:", data);

    if (callbacks.onRequestStart) {
      callbacks.onRequestStart();
    }

    // Make the POST request using axios if available, otherwise use fetch
    let response;

    if (typeof axios !== "undefined") {
      // Use axios if available
      console.log("[DEBUG] Using axios for the request");
      response = await axios.post(url, data, { headers });
    } else {
      // Fallback to fetch API
      console.log("[DEBUG] Axios not available, using fetch API");
      const fetchResponse = await fetch(url, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(data),
      });

      if (!fetchResponse.ok) {
        throw new Error(`HTTP error! Status: ${fetchResponse.status}`);
      }

      const responseData = await fetchResponse.json();
      // Create a response object similar to axios response
      response = { data: responseData };
    }

    // Check if the response contains form_html URL
    if (
      response.data &&
      response.data.code === 0 &&
      response.data.data &&
      response.data.data.form_html
    ) {
      // Get the form_html URL
      const formHtmlUrl = response.data.data.form_html;
      console.log("[DEBUG] Opening form_html URL:", formHtmlUrl);

      // Open the form_html URL in a new tab
      chrome.tabs.create({ url: formHtmlUrl });

      if (callbacks.onFormHtmlSuccess) {
        callbacks.onFormHtmlSuccess(formHtmlUrl);
      }
    } else {
      if (callbacks.onSuccess) {
        callbacks.onSuccess(response.data);
      }
    }

    return response.data;
  } catch (error) {
    console.error("[DEBUG] Error making TikTok Ads API request:", error);

    if (callbacks.onError) {
      callbacks.onError(error.response?.data?.message || error.message);
    }

    throw error;
  }
}

// Function to check if essential cookies are present
function checkEssentialCookies(cookieObject) {
  const essentialCookies = ["sessionid_ads", "csrftoken", "ttwid", "msToken"];
  const missingCookies = essentialCookies.filter((name) => !cookieObject[name]);

  return {
    hasAllEssential: missingCookies.length === 0,
    missingCookies: missingCookies,
  };
}

// Export functions
window.Cookies = {
  refreshTikTokCookies,
  makePaymentRequest,
  checkEssentialCookies,
};
