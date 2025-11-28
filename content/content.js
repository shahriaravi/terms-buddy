// Content script
(function() {
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'extractContent') {
      sendResponse(getPageData());
    }
    return true;
  });

  function getPageData() {
    const selectors = [
      'article', 'main', '[role="main"]',
      '.privacy-policy', '.terms-content', '#content',
      '.entry-content', '.post-content'
    ];

    let content = "";
    
    for (let sel of selectors) {
      const el = document.querySelector(sel);
      if (el && el.innerText.length > 500) {
        content = el.innerText;
        break;
      }
    }

    if (!content) {
      content = document.body.innerText;
    }

    return {
      content: content.substring(0, 50000),
      title: document.title,
      url: window.location.href,
      wordCount: content.split(/\s+/).length
    };
  }
})();