# Byte Extension

A Chrome extension that connects to a backend for authentication and user management, and provides functionality for retrieving and using TikTok Ads cookies.

## Features

- User authentication (login/logout)
- Secure token storage
- Background service for maintaining authentication state
- Content script for interacting with web pages
- TikTok Ads cookie retrieval and formatting
- TikTok Ads API request functionality

## Installation

1. Clone this repository:
   ```
   git clone https://github.com/yourusername/byte_extension.git
   ```

2. Open Chrome and navigate to `chrome://extensions/`

3. Enable "Developer mode" by toggling the switch in the top right corner

4. Click "Load unpacked" and select the directory containing this extension

5. The extension should now be installed and visible in your Chrome toolbar

## Backend Requirements

This extension expects a backend server with the following API endpoints:

- `POST /api/auth/login` - For user authentication
  - Request body: `{ email: string, password: string }`
  - Response: `{ token: string, user: { id: string, email: string, name?: string } }`

- `GET /api/auth/validate` - For token validation
  - Headers: `Authorization: Bearer <token>`
  - Response: 200 OK if valid, 401 Unauthorized if invalid

## TikTok Ads Integration

The extension provides functionality for working with TikTok Ads:

### Cookie Retrieval

- Automatically retrieves cookies from the `ads.tiktok.com` domain
- Formats cookies into a specific object schema
- Provides a "Copy Cookie Object" button for easy access
- Handles Content Security Policy (CSP) restrictions using a content script

### Payment API Requests

- Provides a "Make Payment Request" button to send a POST request to the TikTok Ads payment redirect API
- Uses the retrieved cookies for authentication
- Automatically opens the payment page in a new tab when the API returns a form_html URL
- Displays success or error messages for the request
- Logs detailed request and response information to the console

## Usage

1. Click the extension icon in the Chrome toolbar
2. Log in with your credentials
3. Click "Open TikTok Ads" to visit the TikTok Ads site and ensure cookies are set
4. Return to the extension and click "Refresh Cookies" to retrieve the latest cookies
5. Use the "Make Payment Request" button to send a request to the TikTok Ads API
6. If the request is successful, a new tab will automatically open with the payment page
7. Use the "Copy Cookie Object" button to copy the formatted cookies to your clipboard

## Configuration

By default, the extension connects to `http://localhost:3000` for backend communication. To change this:

1. Update the `host_permissions` in `manifest.json`
2. Update the API URLs in `popup.js` and `background.js`

## Development

### Project Structure

- `manifest.json` - Extension configuration
- `popup.html` - Extension popup UI
- `popup.js` - Popup functionality
- `styles.css` - Styles for the popup
- `background.js` - Background service worker
- `content.js` - Content script for web page interaction
- `content-tiktok.js` - Content script specifically for TikTok Ads
- `DEBUGGING.md` - Detailed debugging guide
- `icons/` - Extension icons

### Building for Production

For production use, you may want to:

1. Minify JavaScript files
2. Optimize images
3. Update the backend URL to your production server

## Troubleshooting

See `DEBUGGING.md` for detailed troubleshooting steps and information about:
- Content Security Policy (CSP) issues
- Cookie retrieval problems
- API request errors
- And more

## License

MIT