async function loadTraceLogs(){
  if (chrome.runtime && chrome.runtime.id) {
    const data = await chrome.storage.local.get(['ttsTraceLogs']);
    const logs = data.ttsTraceLogs || [];
    const box = document.getElementById('logBox');
    box.textContent = JSON.stringify(logs, null, 2);
  } else {
    console.log('Extension context not available, skipping TTS trace logs loading');
  }
}

async function clearLogs(){
  if (chrome.runtime && chrome.runtime.id) {
    await chrome.storage.local.set({ttsTraceLogs: []});
    loadTraceLogs();
  } else {
    console.log('Extension context not available, skipping TTS trace logs clearing');
  }
}

function downloadLogs(){
  if (chrome.runtime && chrome.runtime.id) {
    chrome.storage.local.get(['ttsTraceLogs'], data=>{
      const logs = data.ttsTraceLogs || [];
      const blob = new Blob([JSON.stringify(logs,null,2)], {type:"application/json"});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href=url;
      a.download='tts_trace_logs.json';
      a.click();
      URL.revokeObjectURL(url);
    });
  } else {
    console.log('Extension context not available, skipping TTS trace logs download');
  }
}

function copyLogs(){
  const box = document.getElementById('logBox');
  if(navigator.clipboard && box){
    navigator.clipboard.writeText(box.textContent || "");
  }
}

document.getElementById('refreshBtn').addEventListener('click', loadTraceLogs);
document.getElementById('clearBtn').addEventListener('click', clearLogs);
document.getElementById('downloadBtn').addEventListener('click', downloadLogs);
document.getElementById('copyBtn').addEventListener('click', copyLogs);

loadTraceLogs();
