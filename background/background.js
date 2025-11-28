chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.set({ autoDetect: true });
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    const legalKeywords = ['privacy', 'terms', 'legal', 'policy', 'agreement'];
    const isLegal = legalKeywords.some(kw => tab.url.toLowerCase().includes(kw));

    if (isLegal) {
      chrome.action.setBadgeText({ text: "ON", tabId: tabId });
      chrome.action.setBadgeBackgroundColor({ color: "#2dd4bf", tabId: tabId });
    } else {
      chrome.action.setBadgeText({ text: "", tabId: tabId });
    }
  }
});