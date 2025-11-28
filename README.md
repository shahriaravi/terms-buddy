# 🛡️ Terms Buddy

**Your Privacy Guardian.**
Terms Buddy is a browser extension that instantly analyzes Terms of Service and Privacy Policies. It detects hidden risks, checks for your rights, and gives the policy a privacy grade—all running locally on your device without sending data to the cloud.

## ✨ Features

*   **🚫 No API Key Required:** Uses a custom local keyword engine.
*   **🔒 100% Private:** Your browsing data and the text you analyze never leave your browser.
*   **📊 Privacy Grade:** Instantly assigns a score (A+ to F) based on the fairness of the policy.
*   **🚩 Risk Detection:** Highlights specific dangerous clauses like "Selling Data," "Waiving Class Action," or "Indefinite Retention."
*   **✅ Rights Checklist:** Shows you exactly which rights you have (e.g., Right to Delete) and which are missing.
*   **🌗 Dark Mode:** A modern, clean, and responsive UI.

## 🚀 Installation (Free)

Since this is an open-source tool, you can install it manually on Chrome, Brave, Edge, or Opera for free.

### 1. Download the Code
1.  Clone this repository OR download the **ZIP file**.
2.  If you downloaded the ZIP, extract (unzip) it to a folder on your computer.

### 2. Load into Browser
**For Chrome & Brave:**
1.  Open your browser and navigate to `chrome://extensions/`
2.  Toggle **Developer mode** on (top right corner).
3.  Click the **Load unpacked** button (top left).
4.  Select the folder where you extracted the files (select the folder containing `manifest.json`).

**For Microsoft Edge:**
1.  Navigate to `edge://extensions/`
2.  Toggle **Developer mode** on (left sidebar).
3.  Click **Load unpacked**.
4.  Select the extension folder.

## 📖 How to Use

1.  Navigate to any **Privacy Policy** or **Terms of Service** page (e.g., Google, Facebook, or a startup's site).
2.  Terms Buddy will automatically detect the policy and pulse the icon.
3.  Click the **Terms Buddy shield icon** in your toolbar.
4.  Click **Summarize Now**.
5.  View your Privacy Grade, Summary, Risks, and Rights.

## 🛠️ Tech Stack

*   **HTML5 / CSS3** (Modern Flexbox/Grid, CSS Variables for Dark Mode)
*   **JavaScript (ES6)** (Local logic engine, no external dependencies)
*   **Chrome Extension Manifest V3**

## 🕵️ Privacy Policy

Terms Buddy is designed with a "Privacy First" architecture.
*   **No Tracking:** We do not track your usage.
*   **No Servers:** We do not have a backend server.
*   **No Data Transfer:** The text analysis happens entirely within your browser's memory.

## 🤝 Contributing

Contributions are welcome! If you find a new "sneaky clause" that we should detect, feel free to open an Issue or submit a Pull Request adding it to the keyword dictionary in `popup.js`.

---
*Made with 💚 for privacy.*