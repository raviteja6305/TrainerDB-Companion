chrome.runtime.onInstalled.addListener(() => {
  console.log("TrainerDB Companion extension installed successfully.");
  chrome.storage.local.set({ shortlistedCoaches: {} });
});