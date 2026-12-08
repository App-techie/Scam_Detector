chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "aletro-scan-selection",
    title: "Scan selected text with ALETRO",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === "aletro-scan-selection" && info.selectionText) {
    chrome.storage.local.set(
      {
        aletroPendingScan: {
          text: info.selectionText,
          sourceUrl: info.pageUrl || "",
          savedAt: Date.now()
        }
      },
      () => {
        if (chrome.action && chrome.action.openPopup) {
          chrome.action.openPopup().catch(() => {});
        }
      }
    );
  }
});