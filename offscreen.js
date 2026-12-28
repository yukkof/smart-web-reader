/* Offscreen WebSpeech runner for Input Panel */
(function(){
  if (globalThis.__OFFS_TTS__) return; globalThis.__OFFS_TTS__=true;

  function log(evt, detail){
    try{
      chrome.storage.local.get(['ttsTraceLogs'], d=>{
        const a = Array.isArray(d.ttsTraceLogs)? d.ttsTraceLogs: [];
        a.push({timestamp:new Date().toISOString(), evt:'ip.off.'+evt, detail});
        while(a.length>30000) a.shift();
        chrome.storage.local.set({ttsTraceLogs:a});
      });
    }catch(e){}
  }

  // 通知background.js播放状态变化
  function notifyStateChange(state) {
    try {
      chrome.runtime.sendMessage({
        type: "tts_state_change",
        state: state
      });
    } catch (e) {
      console.error('Offscreen: Failed to notify state change:', e);
    }
  }

  const ss = window.speechSynthesis;
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse)=>{
    if (!msg) return;
    if (msg.type === 'ip.off.speak'){
      const { text, voiceName, rate=1, pitch=1, volume=1, sid } = msg;
      try{ ss.cancel(); }catch(_){}
      const u = new SpeechSynthesisUtterance(text);
      if (voiceName){
        const v = (ss.getVoices()||[]).find(v=>v.name===voiceName);
        if (v) u.voice = v;
      }
      u.rate = rate; u.pitch = pitch; u.volume = volume;
      u.onstart = () => {
        log('start',{sid,len:text.length});
        notifyStateChange('playing');
      };
      u.onend = () => {
        log('end',{sid});
        notifyStateChange('stopped');
      };
      u.onerror = (e) => {
        log('error',{sid,err:String(e && e.error || 'error')});
        notifyStateChange('stopped');
      };
      try{ ss.speak(u); }catch(e){ log('throw',{sid,err:String(e)}); }
      sendResponse && sendResponse({ok:true});
      return true;
    }
    if (msg.type === 'ip.off.stop'){
      try{ ss.cancel(); }catch(_){}
      log('stop',{});
      notifyStateChange('stopped');
      sendResponse && sendResponse({ok:true});
      return true;
    }
  });
})();
