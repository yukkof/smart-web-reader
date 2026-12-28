async function loadLogs(){
  if (chrome.runtime && chrome.runtime.id) {
    const data = await chrome.storage.local.get(['debugLogs']);
    const logs = data.debugLogs || [];
    const box = document.getElementById('logBox');
    box.textContent = JSON.stringify(logs, null, 2);
  } else {
    console.log('Extension context not available, skipping debug logs loading');
  }
}

async function clearLogs(){
  if (chrome.runtime && chrome.runtime.id) {
    await chrome.storage.local.set({debugLogs: []});
    loadLogs();
  } else {
    console.log('Extension context not available, skipping debug logs clearing');
  }
}

function downloadLogs(){
  if (chrome.runtime && chrome.runtime.id) {
    chrome.storage.local.get(['debugLogs'], data=>{
      const logs = data.debugLogs || [];
      const blob = new Blob([JSON.stringify(logs,null,2)], {type:"application/json"});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href=url;
      a.download='tts_debug_logs.json';
      a.click();
      URL.revokeObjectURL(url);
    });
  } else {
    console.log('Extension context not available, skipping debug logs download');
  }
}

document.getElementById('refreshBtn').addEventListener('click', loadLogs);
document.getElementById('clearBtn').addEventListener('click', clearLogs);
document.getElementById('downloadBtn').addEventListener('click', downloadLogs);

loadLogs();

function copyLogs(){
  const box = document.getElementById('logBox');
  if(navigator.clipboard && box){
    navigator.clipboard.writeText(box.textContent || "");
  }
}

document.getElementById('copyBtn').addEventListener('click', copyLogs);
