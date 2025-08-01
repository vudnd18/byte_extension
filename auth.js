const API_BASE_URL = "https://topup.bytemedia.vn";

function handleLogin(identifier, password, callbacks) {
  fetch(`${API_BASE_URL}/api/auth/local`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ identifier, password }),
  })
    .then((response) => {
      if (!response.ok) {
        return response.json().then((errorData) => {
          const errorMessage = errorData.error?.message || "Login failed";
          throw new Error(errorMessage);
        });
      }
      return response.json();
    })
    .then((data) => {
      const expirationTime = 30 * 24 * 60 * 60 * 1000;
      chrome.storage.sync.set(
        {
          token: data.jwt,
          user: data.user,
          loginTime: new Date().getTime(),
          tokenExpiration: new Date().getTime() + expirationTime,
        },
        function () {
          chrome.runtime.sendMessage(
            {
              action: "LOGIN",
              data: {
                token: data.jwt,
                user: data.user,
                password: password,
                tokenExpiration: new Date().getTime() + expirationTime,
              },
            },
            function (response) {
              if (callbacks && callbacks.onLoginSuccess) {
                callbacks.onLoginSuccess(data.user, data.jwt);
              }
            }
          );
        }
      );
    })
    .catch((error) => {
      if (callbacks && callbacks.onLoginError) {
        callbacks.onLoginError(error);
      }
    });
}

// Promise-based login function for direct use
function login(identifier, password) {
  console.log("[DEBUG] Direct login called with:", identifier);
  return new Promise((resolve, reject) => {
    fetch(`${API_BASE_URL}/api/auth/local`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ identifier, password }),
    })
      .then((response) => {
        if (!response.ok) {
          return response.json().then((errorData) => {
            const errorMessage = errorData.error?.message || "Login failed";
            throw new Error(errorMessage);
          });
        }
        return response.json();
      })
      .then((data) => {
        console.log("[DEBUG] Login API response:", data);
        resolve(data);
      })
      .catch((error) => {
        console.error("[DEBUG] Login API error:", error);
        reject(error);
      });
  });
}

function handleLogout(callback) {
  chrome.storage.sync.remove(
    ["token", "user", "loginTime", "tiktokCookies", "tiktokCookieObject"],
    function () {
      chrome.runtime.sendMessage({
        action: "LOGOUT",
      });

      if (callback) {
        callback();
      }
    }
  );
}

function checkAuthState(callbacks) {
  chrome.runtime.sendMessage(
    { action: "GET_AUTH_STATE" },
    function (authState) {
      if (authState && authState.isAuthenticated && authState.user) {
        if (!authState.token && authState.isAuthenticated) {
          chrome.storage.sync.get(["token"], function (result) {
            if (result.token) {
              authState.token = result.token;
            }
            if (callbacks.onAuthenticated) {
              callbacks.onAuthenticated(authState);
            }
          });
        } else {
          if (callbacks.onAuthenticated) {
            callbacks.onAuthenticated(authState);
          }
        }
      } else {
        chrome.storage.sync.get(
          ["token", "user", "tiktokCookies", "tiktokCookieObject"],
          function (result) {
            if (result.token && result.user) {
              validateToken(result.token)
                .then((isValid) => {
                  if (isValid) {
                    chrome.runtime.sendMessage(
                      {
                        action: "LOGIN",
                        data: { token: result.token, user: result.user },
                      },
                      function (response) {
                        if (callbacks.onAuthenticated) {
                          callbacks.onAuthenticated({
                            token: result.token,
                            user: result.user,
                            tiktokCookieObject: result.tiktokCookieObject,
                            tiktokCookies: result.tiktokCookies,
                            response: response,
                          });
                        }
                      }
                    );
                  } else {
                    chrome.storage.sync.remove([
                      "token",
                      "user",
                      "tiktokCookies",
                      "tiktokCookieObject",
                    ]);
                    if (callbacks.onNotAuthenticated) {
                      callbacks.onNotAuthenticated();
                    }
                  }
                })
                .catch((error) => {
                  if (callbacks.onNotAuthenticated) {
                    callbacks.onNotAuthenticated();
                  }
                });
            } else {
              if (callbacks.onNotAuthenticated) {
                callbacks.onNotAuthenticated();
              }
            }
          }
        );
      }
    }
  );
}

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

function getMe(token) {
  return fetch(`${API_BASE_URL}/api/users/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then((response) => {
      return response.json();
    })
    .catch((error) => {
      throw error;
    });
}

function getCredit(token) {
  return fetch(`${API_BASE_URL}/api/credits/current-credit`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Failed to fetch credit: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      return data;
    })
    .catch((error) => {
      throw error;
    });
}

function getTikTokAdsIds(token) {
  return fetch(`${API_BASE_URL}/api/tiktoks`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then((response) => {
      return response.json();
    })
    .catch((error) => {
      throw error;
    });
}

function useCredit(token, tiktok_ads_id, amount) {
  return fetch(`${API_BASE_URL}/api/credits/use-credit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ tiktok_ads_id, amount }),
  })
    .then((response) => {
      return response.json();
    })
    .catch((error) => {
      throw error;
    });
}

function refundCredit(token, tiktok_ads_id, amount, logs) {
  return fetch(`${API_BASE_URL}/api/credits/refund-credit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ tiktok_ads_id, amount, logs }),
  })
    .then((response) => {
      return response.json();
    })
    .catch((error) => {
      throw error;
    });
}

window.Auth = {
  handleLogin,
  login,
  handleLogout,
  logout: handleLogout,
  checkAuthState,
  validateToken,
  getCredit,
  getTikTokAdsIds,
  getMe,
  useCredit,
  refundCredit,
};
