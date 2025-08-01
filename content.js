chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
  // Handle different message types
  switch (message.type) {
    case "AUTH_STATUS_CHANGED":
      handleAuthStatusChanged(message.data);
      break;
    // Add more message handlers as needed
  }
});

chrome.runtime.sendMessage({ action: "GET_AUTH_STATE" }, function (response) {
  console.log("[DEBUG] Current auth state from background:", response);
});

function handleAuthStatusChanged(data) {
  console.log("[DEBUG] Auth status changed:", data);
}

function makeAuthenticatedRequest(url, method, body, headers) {
  console.log("[DEBUG] Content script making authenticated request:", {
    url,
    method,
  });

  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(
      {
        action: "MAKE_AUTHENTICATED_REQUEST",
        data: {
          url,
          method,
          body,
          headers,
        },
      },
      function (response) {
        console.log("[DEBUG] Authenticated request response:", response);
        if (response && response.error) {
          reject(new Error(response.error));
        } else {
          resolve(response);
        }
      }
    );
  });
}

function addButtonToPage() {
  console.log("[DEBUG] Adding button to page");
  // Only add the button if it doesn't already exist
  if (!document.getElementById("byte-extension-button")) {
    const button = document.createElement("button");
    button.id = "byte-extension-button";
    button.textContent = "Byte Extension";
    button.style.position = "fixed";
    button.style.bottom = "20px";
    button.style.right = "20px";
    button.style.zIndex = "9999";
    button.style.padding = "10px 15px";
    button.style.backgroundColor = "#4285f4";
    button.style.color = "white";
    button.style.border = "none";
    button.style.borderRadius = "4px";
    button.style.cursor = "pointer";

    button.addEventListener("click", function () {
      console.log("[DEBUG] Extension button clicked");
      // Example: Make an authenticated request when button is clicked
      chrome.runtime.sendMessage(
        { action: "GET_AUTH_STATE" },
        function (authState) {
          console.log("[DEBUG] Auth state for button click:", authState);
          if (authState.isAuthenticated) {
            alert("You are logged in as: " + authState.user.email);
          } else {
            alert(
              "You are not logged in. Please log in through the extension popup."
            );
          }
        }
      );
    });

    document.body.appendChild(button);
    console.log("[DEBUG] Button added to page");
  }
}
