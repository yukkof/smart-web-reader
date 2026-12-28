// =========================
//   Smart Web Reader – background.js
//   修复：音量(vol) 无法传递到 offscreen
//   新增：播放状态图标指示功能
// =========================

// 存储当前播放状态
let isPlaying = false;

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "read_selection",
    title: "朗读选中文本",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "read_selection") {
    chrome.tabs.sendMessage(tab.id, { type: "read_selection" });
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg) return;

  // 处理播放状态更新
  if (msg.type === "tts_state_change") {
    isPlaying = msg.state === 'playing';
    updateIcon(isPlaying);
    sendResponse && sendResponse({ ok: true });
    return true;
  }

  // 来自输入面板的朗读指令
  if (msg.type === "ip.speak") {
    const { text, voiceName, rate, pitch, volume, sid } = msg;

    // 修复关键点：确保 volume 传递到 offscreen
    try {
      chrome.runtime.sendMessage({
        type: "ip.off.speak",
        text,
        voiceName,
        rate,
        pitch,
        volume,   // ← ← ← 关键修复
        sid
      });
    } catch (e) {
      console.error('Background: Failed to send speak message:', e);
    }

    sendResponse && sendResponse({ ok: true });
    return true;
  }

  if (msg.type === "ip.stop") {
    try {
      chrome.runtime.sendMessage({ type: "ip.off.stop" });
    } catch (e) {
      console.error('Background: Failed to send stop message:', e);
    }
    sendResponse && sendResponse({ ok: true });
    return true;
  }
});

// 更新扩展图标
function updateIcon(playing) {
  if (playing) {
    chrome.action.setIcon({
      path: {
        "16": "icons/icon16_playing.png",
        "48": "icons/icon48_playing.png",
        "128": "icons/icon128_playing.png"
      }
    });
  } else {
    chrome.action.setIcon({
      path: {
        "16": "icons/icon16.png",
        "48": "icons/icon48.png",
        "128": "icons/icon128.png"
      }
    });
  }
}
