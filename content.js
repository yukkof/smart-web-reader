// content.js v2.4
class TTSReader {
  constructor() {
    this.state = 'stopped';
    this.paragraphs = [];
    this.currentIndex = -1;
    this.speech = window.speechSynthesis;
    this.voices = [];
    this.currentSelectionCache = "";
    this.voiceTimeoutTimer = null;

    // dragging float
    this.dragging = false;
    this.dragOffsetX = 0;
    this.dragOffsetY = 0;

    // dragging / resizing input panel
    this.dragInputMoving = false;
    this.dragInputResizing = false;
    this.dragInputOffsetX = 0;
    this.dragInputOffsetY = 0;
    this.dragInputEdge   = "";

    // references
    this.floatWindow   = null;
    this.highlightedEl = null;
    this.drawerOpen    = false;
    this.inputPanel    = null;

    this.I18N = {
      zh: {
        title: "智能朗读助手",
        status_stopped: "已停止",
        status_playing: "正在朗读",
        status_paused: "已暂停",
        status_error: "朗读出错",
        net_warn: "⚠ 网络连接异常，语音功能可能无法正常工作",
        voice_warn: "⚠ 语音引擎未响应，可能是网络或语音不可用",
        rate_warn: "⚠ 语速过快，可能影响听感",

        lang_status_prefix: "当前识别: ",
        lang_status_voice: " / 语音: ",

        drawer_more: "▲ 更多设置",
        drawer_less: "▼ 收起设置",

        theme_light: "白天风格",
        theme_dark: "黑暗风格",

        mode_single: "本段",
        mode_cont: "连续",

        pin_btn: "固定",
        pinned_btn: "固定✓",
        mini_btn: "迷你/完整",
        close_btn: "关闭",

        language_mode_label: "语言模式",
        language_mode_off: "固定语音",
        language_mode_zh_en: "中英自动",
        language_mode_intl: "国际自动",

        rate_label: "语速",
        pitch_label: "音调",
        volume_label: "音量",

        highlight_label: "高亮模式",
        highlight_auto: "自动",
        highlight_light: "亮底色",
        highlight_dark: "暗底色",
        highlight_off: "关闭",

        input_panel_title: "输入面板",
        input_toolbar_font: "字号",
        input_toolbar_font_decrease: "减小字号",
        input_toolbar_font_increase: "增大字号",
        input_toolbar_line: "行距",
        input_toolbar_line_decrease: "减小行距",
        input_toolbar_line_increase: "增大行距",
        input_toolbar_textcolor: "文字色",
        input_toolbar_bgcolor: "背景色",
        input_toolbar_encoding: "文本编码",
        encoding_auto: "自动",
    input_toolbar_paste: "粘贴剪贴板",
        input_toolbar_clear: "清除",
        input_toolbar_read: "朗读",
        input_toolbar_pause: "暂停",
        input_toolbar_stop: "停止",
        input_toolbar_prev: "上一段",
        input_toolbar_next: "下一段",
        input_toolbar_open: "打开文件",
        input_toolbar_min: "最小化",
        input_toolbar_max: "最大化",
        input_toolbar_restore: "还原",
        input_toolbar_close: "关闭"
      },
      en: {
        title: "Smart Reading Assistant",
        status_stopped: "Stopped",
        status_playing: "Reading",
        status_paused: "Paused",
        status_error: "Error",
        net_warn: "⚠ Network issue, voice may not work",
        voice_warn: "⚠ Speech not responding (network / voice unavailable)",
        rate_warn: "⚠ High rate may sound unnatural",

        lang_status_prefix: "Detected: ",
        lang_status_voice: " / Voice: ",

        drawer_more: "▲ More Settings",
        drawer_less: "▼ Hide Settings",

        theme_light: "Light Mode",
        theme_dark: "Dark Mode",

        mode_single: "Single",
        mode_cont: "Continuous",

        pin_btn: "Pin",
        pinned_btn: "Pinned✓",
        mini_btn: "Mini/Full",
        close_btn: "Close",

        language_mode_label: "Language Mode",
        language_mode_off: "Fixed",
        language_mode_zh_en: "ZH/EN Auto",
        language_mode_intl: "Intl Auto",

        rate_label: "Rate",
        pitch_label: "Pitch",
        volume_label: "Volume",

        highlight_label: "Highlight",
        highlight_auto: "Auto",
        highlight_light: "Light BG",
        highlight_dark: "Dark BG",
        highlight_off: "Off",

        input_panel_title: "Input Panel",
        input_toolbar_font: "Font",
        input_toolbar_font_decrease: "Decrease Font",
        input_toolbar_font_increase: "Increase Font",
        input_toolbar_line: "Line",
        input_toolbar_line_decrease: "Decrease Line",
        input_toolbar_line_increase: "Increase Line",
        input_toolbar_textcolor: "Text",
        input_toolbar_bgcolor: "BG",
        input_toolbar_encoding: "Encoding",
        encoding_auto: "Auto",
    input_toolbar_paste: "Paste",
        input_toolbar_clear: "Clear",
        input_toolbar_read: "Read",
        input_toolbar_pause: "Pause",
        input_toolbar_stop: "Stop",
        input_toolbar_prev: "Previous",
        input_toolbar_next: "Next",
        input_toolbar_open: "Open File",
        input_toolbar_min: "Min",
        input_toolbar_max: "Max",
        input_toolbar_restore: "Restore",
        input_toolbar_close: "Close"
      }
    };

    this.config = {
      masterEnabled: true,
      readingMode: 'continuous',
      displayStrategy: 'while_reading',

      autoLanguageMode: 'zh_en',
      autoLanguage: true,

      defaultVoice: '',
      chineseVoice: '',
      englishVoice: '',
      rate: 1.0,
      pitch: 1.0,
      volume: 1.0,

      pinFloat: false,
      keepOnPause: true,
      miniFloat: false,
      theme: 'dark',

      floatX: null,
      floatY: null,

      highlightMode: 'auto',
      highlightLightColor: '#fff3cd',
      highlightDarkColor: '#b4b4b4',
      highlightOffColor: 'transparent',

      followAcrossTabs: true,

      lang: 'zh',
      uiCurrentLang: '?',
      uiCurrentVoice: '?'
    };

    this.inputPanelConfig = {
      x: 80,
      y: 80,
      w: 400,
      h: 260,
      minimized: false,
      maximized: false,
      visible: false,
      fontSize: 16,
      lineHeight: 1.5,
      textColor: "#ffffff",
      bgColor: "#1e1e1e",
      encoding: 'auto'
    };

    this.init();
  }

  async init() {
    await this.loadConfig();
    this.initVoices();
    this.createFloatingWindow();
    this.bindPageEvents();
    this.setupMessageListener();
    this.registerCurrentTab();
    this.setupTabSyncListener();
    this.handleDisplayStrategyChange();
    this.checkNetworkStatus();
    this.updateRateWarning();
    this.applyTheme();

    // 不再自动显示输入面板，避免刷新页面后显示旧面板
    // if (this.inputPanelConfig.visible) {
    //   this.showInputPanel();
    // }

    chrome.storage.onChanged.addListener(changes=>{
      Object.keys(changes).forEach(k=>{
        this.config[k] = changes[k].newValue;
      });
      
      // 处理总开关状态变化
      if ('masterEnabled' in changes) {
        if (!changes.masterEnabled.newValue && (this.state === 'playing' || this.state === 'paused')) {
          // 如果总开关被关闭且当前正在播放或暂停，则停止语音
          this.stop();
        }
      }
      
      if ('inputPanelX' in changes) this.inputPanelConfig.x = changes.inputPanelX.newValue;
      if ('inputPanelY' in changes) this.inputPanelConfig.y = changes.inputPanelY.newValue;
      if ('inputPanelW' in changes) this.inputPanelConfig.w = changes.inputPanelW.newValue;
      if ('inputPanelH' in changes) this.inputPanelConfig.h = changes.inputPanelH.newValue;
      if ('inputPanelMinimized' in changes) this.inputPanelConfig.minimized = changes.inputPanelMinimized.newValue;
      if ('inputPanelMaximized' in changes) this.inputPanelConfig.maximized = changes.inputPanelMaximized.newValue;
      if ('inputPanelVisible' in changes) {
        this.inputPanelConfig.visible = changes.inputPanelVisible.newValue;
        // 根据inputPanelVisible的值实际显示或隐藏面板
        if (changes.inputPanelVisible.newValue) {
          // 显示面板
          this.showInputPanel();
        } else {
          // 隐藏面板
          this.hideInputPanel();
        }
      }
      if ('inputPanelFontSize' in changes) this.inputPanelConfig.fontSize = changes.inputPanelFontSize.newValue;
      if ('inputPanelLineHeight' in changes) this.inputPanelConfig.lineHeight = changes.inputPanelLineHeight.newValue;
      if ('inputPanelTextColor' in changes) this.inputPanelConfig.textColor = changes.inputPanelTextColor.newValue;
      if ('inputPanelBgColor' in changes) this.inputPanelConfig.bgColor = changes.inputPanelBgColor.newValue;

      this.syncFloatFromConfig();
      this.updateRateWarning();
      if (changes.lang) {
        this.updateUITexts();
      }
      this.applyTheme();
    });

    document.addEventListener('selectionchange', ()=>{
      const sel = window.getSelection();
      if(!sel) return;
      const txt = sel.toString().trim();
      this.currentSelectionCache = txt;
    });

    setInterval(() => this.checkNetworkStatus(), 30000);
  }

  async loadConfig() {
    const data = await chrome.storage.local.get([
      'masterEnabled','readingMode','displayStrategy',
      'autoLanguage','autoLanguageMode',
      'defaultVoice','chineseVoice','englishVoice',
      'rate','pitch','volume',
      'pinFloat','keepOnPause','miniFloat','theme',
      'floatX','floatY',
      'highlightMode','highlightLightColor','highlightDarkColor','highlightOffColor',
      'followAcrossTabs',
      'lang','uiCurrentLang','uiCurrentVoice',
      'inputPanelX','inputPanelY','inputPanelW','inputPanelH',
      'inputPanelMinimized','inputPanelMaximized','inputPanelVisible',
      'inputPanelFontSize','inputPanelLineHeight',
      'inputPanelTextColor','inputPanelBgColor'
    ]);
    
    // 确保data对象存在
    if (data) {
      Object.assign(this.config, data);
      if(!this.config.autoLanguageMode){
        this.config.autoLanguageMode = this.config.autoLanguage ? 'zh_en' : 'off';
      }

      if (data.inputPanelX != null) this.inputPanelConfig.x = data.inputPanelX;
      if (data.inputPanelY != null) this.inputPanelConfig.y = data.inputPanelY;
      if (data.inputPanelW != null) this.inputPanelConfig.w = data.inputPanelW;
      if (data.inputPanelH != null) this.inputPanelConfig.h = data.inputPanelH;
      if (data.inputPanelMinimized != null) this.inputPanelConfig.minimized = data.inputPanelMinimized;
      if (data.inputPanelMaximized != null) this.inputPanelConfig.maximized = data.inputPanelMaximized;
      if (data.inputPanelVisible != null) this.inputPanelConfig.visible = data.inputPanelVisible;
      if (data.inputPanelFontSize != null) this.inputPanelConfig.fontSize = data.inputPanelFontSize;
      if (data.inputPanelLineHeight != null) this.inputPanelConfig.lineHeight = data.inputPanelLineHeight;
      if (data.inputPanelTextColor) this.inputPanelConfig.textColor = data.inputPanelTextColor;
      if (data.inputPanelBgColor)   this.inputPanelConfig.bgColor   = data.inputPanelBgColor;
    }
  }

initVoices() {
  // DO NOT immediately stuff cached voices into this.voices because cached
  // entries lose the real SpeechSynthesisVoice prototype after being stored.
  // That caused "undefined" items in dropdown and also made playback impossible.
  if (chrome.runtime && chrome.runtime.id) {
    chrome.storage.local.get(["cachedVoicesInfo"], data=>{
      if(data && Array.isArray(data.cachedVoicesInfo) && data.cachedVoicesInfo.length){
        // keep only for reference / popup fallback, but don't push into this.voices
        this.cachedVoicesInfo = data.cachedVoicesInfo;
        this.logEvent('initVoices-cacheInfo-load',{count:this.cachedVoicesInfo.length});
      }
    });
  }

  const grabAndCacheReal = ()=>{
    let arr=[];
    try{
      arr = this.speech.getVoices() || [];
    }catch(e){
      arr = [];
    }
    // only keep valid voices that actually have .name
    const valid = (arr||[]).filter(v=>v && v.name);
    if(valid.length>0){
      this.voices = valid;
      // store a light-weight serializable snapshot for popup
      const info = valid.map(v=>({
        name: v.name,
        lang: v.lang || '',
        voiceURI: v.voiceURI || '',
        default: !!v.default
      }));
      this.cachedVoicesInfo = info;
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({cachedVoicesInfo:info});
      }
      this.logEvent('initVoices-browser-load',{count:valid.length});
      return true;
    }
    return false;
  };

  // try now
  if(!grabAndCacheReal()){
    // poll until browser actually exposes voices
    const retry=()=>{
      if(grabAndCacheReal()){
        return;
      }
      // watchdog log when still empty
      this.logEvent('voices-watchdog-empty',{});
      setTimeout(retry,400);
    };
    retry();
  }

  // also update whenever Chrome fires voiceschanged
  this.speech.onvoiceschanged = ()=>{
    if(grabAndCacheReal()){
      this.logEvent('onvoiceschanged',{count:(this.voices||[]).length});
    }else{
      this.logEvent('onvoiceschanged-empty',{});
    }
  };
}

forceRefreshVoices() {
  // Manually pull fresh voices from browser.
  let list=[];
  try{
    list = this.speech.getVoices() || [];
  }catch(e){
    list = [];
  }
  const valid = (list||[]).filter(v=>v && v.name);
  if(valid.length>0){
    this.voices = valid;
    const info = valid.map(v=>({
      name: v.name,
      lang: v.lang || '',
      voiceURI: v.voiceURI || '',
      default: !!v.default
    }));
    this.cachedVoicesInfo = info;
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({cachedVoicesInfo:info});
    }
    this.logEvent('forceRefreshVoices-success',{count:valid.length});
  }else{
    this.logEvent('forceRefreshVoices-empty',{});
  }
  // return a safe serializable array back to popup
  return (this.cachedVoicesInfo||[]).filter(v=>v && v.name).map(v=>({
    name:v.name,
    lang:v.lang||''
  }));
}



  isGoogleVoice(v){
    if(!v || !v.name) return false;
    return v.name.toLowerCase().includes('google');
  }
  getRateForVoice(v){
    if(this.isGoogleVoice(v) && this.config.rate>1.5) return 1.5;
    return this.config.rate;
  }

  // ---------- Floating Window ----------
  createFloatingWindow() {
    if (this.floatWindow) this.floatWindow.remove();
    if (this.config.displayStrategy === 'no_float') return;

    const t = this.I18N[this.config.lang] || this.I18N.zh;

    const fw = document.createElement('div');
    fw.id = 'tts-float';
    if (this.config.theme === 'light') fw.classList.add('tts-light');
    if (this.config.miniFloat) fw.classList.add('tts-mini');

    fw.innerHTML = `      <div class="tts-header" id="tts-drag-handle">
        <div class="tts-mini-inline-controls">
  <button class="tts-mini-play tts-icon-btn" title="Play">▶</button>
  <button class="tts-mini-pause tts-icon-btn" title="Pause">❚❚</button>
  <button class="tts-mini-stop tts-icon-btn" title="Stop">■</button>
  <button class="tts-mini-prev tts-icon-btn" title="Prev">←</button>
  <button class="tts-mini-next tts-icon-btn" title="Next">→</button>
  <button class="tts-mini-pin tts-icon-btn" title="${t.pin_btn}">📍</button>
  <button class="tts-mini-shape tts-icon-btn" title="${t.mini_btn}">⬒</button>
  <button class="tts-mini-inputpanel tts-icon-btn" title="${t.input_panel_title}">📝</button>
  <button class="tts-mini-close tts-icon-btn" title="${t.close_btn}">✕</button>
</div>

        <div class="tts-header-left">
          <span id="tts-header-title"></span>
        </div>

        <div class="tts-head-actions">
          <button class="tts-icon-btn tts-pin-btn" title="${t.pin_btn}">📍</button>
          <button class="tts-icon-btn tts-shape-toggle-btn" title="${t.mini_btn}">⬒</button>
          <button class="tts-icon-btn tts-inputpanel-btn" title="${t.input_panel_title}">📝</button>
          <button class="tts-icon-btn tts-close-btn" title="${t.close_btn}">✕</button>
        </div>
      </div>

      <div class="tts-main">

        <div class="tts-lang-status" id="tts-lang-status">
          ${t.lang_status_prefix}${this.config.uiCurrentLang}${t.lang_status_voice}${this.config.uiCurrentVoice}
        </div>

        <div class="tts-controls">
          <button class="tts-play"  title="Play">▶</button>
          <button class="tts-pause" title="Pause">❚❚</button>
          <button class="tts-stop"  title="Stop">■</button>
          <button class="tts-prev"  title="Prev">←</button>
          <button class="tts-next"  title="Next">→</button>
        </div>

        <div class="tts-status" id="tts-status-text">${t.status_stopped}</div>

        <div class="tts-network-warning" id="tts-network-warning">${t.net_warn}</div>
        <div class="tts-voice-warning" id="tts-voice-warning">${t.voice_warn}</div>
        <div class="tts-rate-warning" id="tts-rate-warning">${t.rate_warn}</div>

        <div class="tts-drawer-wrapper">
          <div class="tts-drawer-inner">
            <div class="tts-setting-row">
              <label>${t.language_mode_label}
                <select id="float-auto-language" style="margin-left:6px;">
                  <option value="off">${t.language_mode_off}</option>
                  <option value="zh_en">${t.language_mode_zh_en}</option>
                  <option value="intl">${t.language_mode_intl}</option>
                </select>
              </label>
            </div>

            <div class="tts-setting-row">
              <label>${t.rate_label} <span id="float-rate-value"></span></label>
              <input type="range" id="float-rate" min="0.1" max="5" step="0.1">
            </div>

            <div class="tts-setting-row">
              <label>${t.pitch_label} <span id="float-pitch-value"></span></label>
              <input type="range" id="float-pitch" min="0.1" max="2" step="0.1">
            </div>

            <div class="tts-setting-row">
              <label>${t.volume_label} <span id="float-volume-value"></span></label>
              <input type="range" id="float-volume" min="0" max="1" step="0.1">
            </div>

            <div class="tts-setting-row">
              <label>${t.highlight_label}
                <select id="float-highlight-mode" style="margin-left:6px;">
                  <option value="auto">${t.highlight_auto}</option>
                  <option value="light">${t.highlight_light}</option>
                  <option value="dark">${t.highlight_dark}</option>
                  <option value="off">${t.highlight_off}</option>
                </select>
              </label>
            </div>

            <div class="tts-mode-row">
              <label><input type="radio" name="float-mode" value="single"> <span>${t.mode_single}</span></label>
              <label><input type="radio" name="float-mode" value="continuous" checked> <span>${t.mode_cont}</span></label>
              <button class="tts-theme-toggle">${this.config.theme === 'light' ? t.theme_dark : t.theme_light}</button>
            </div>
          </div>
        </div>

        <div class="tts-drawer-handle" id="tts-drawer-toggle">
          ${t.drawer_more}
        </div>
      </div>
`;

    document.body.appendChild(fw);
    this.floatWindow = fw;
    fw.classList.add('tts-hide');

    this.restoreFloatPosition();
    this.syncFloatFromConfig();
    this.bindFloatEvents();
  }

restoreFloatPosition(){
  if(!this.floatWindow) return;
  if(this.config.floatX==null || this.config.floatY==null) return;
  const fw = this.floatWindow;
  const rectW = fw.offsetWidth;
  const rectH = fw.offsetHeight;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = Math.max(0, Math.min(this.config.floatX, vw-rectW));
  let top  = Math.max(0, Math.min(this.config.floatY, vh-rectH));
  fw.style.left = left+'px';
  fw.style.top  = top +'px';
  fw.style.right='auto';
  fw.style.bottom='auto';
}

clampAndSavePosition(x,y){
  const fw = this.floatWindow;
  if(!fw) return;
  const rectW = fw.offsetWidth;
  const rectH = fw.offsetHeight;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = Math.max(0, Math.min(x, vw-rectW));
  let top  = Math.max(0, Math.min(y, vh-rectH));
  fw.style.left = left+'px';
  fw.style.top  = top +'px';
  fw.style.right='auto';
  fw.style.bottom='auto';
  // 添加扩展上下文检查
  try {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({floatX:left,floatY:top}, () => {
        if (chrome.runtime.lastError) {
          if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
            console.log('Content.js: Extension context invalidated during float position save');
            return;
          }
          console.log('Content.js: Chrome storage error during float position save:', chrome.runtime.lastError);
        }
      });
    } else {
      console.log('Content.js: Chrome extension context not available during float position save');
    }
  } catch (e) {
    console.log('Content.js: Error during float position save:', e);
  }
}


  syncFloatFromConfig(){
    if(!this.floatWindow) return;
    const fw = this.floatWindow;

    if(this.config.theme === 'light'){ fw.classList.add('tts-light'); }
    else{ fw.classList.remove('tts-light'); }

    if(this.config.miniFloat){ fw.classList.add('tts-mini'); }
    else{ fw.classList.remove('tts-mini'); }

    const modeSel = fw.querySelector('#float-auto-language');
    if(modeSel){
      modeSel.value = this.config.autoLanguageMode || 'zh_en';
    }

    const rs = fw.querySelector('#float-rate');
    const ps = fw.querySelector('#float-pitch');
    const vs = fw.querySelector('#float-volume');
    rs.value = this.config.rate;
    ps.value = this.config.pitch;
    vs.value = this.config.volume;
    fw.querySelector('#float-rate-value').textContent  = this.config.rate.toFixed(1);
    fw.querySelector('#float-pitch-value').textContent = this.config.pitch.toFixed(1);
    fw.querySelector('#float-volume-value').textContent= this.config.volume.toFixed(1);

    // 更新模式按钮状态
    const singleRadio = fw.querySelector('input[name="float-mode"][value="single"]');
    const contRadio = fw.querySelector('input[name="float-mode"][value="continuous"]');
    
    if (this.config.readingMode === 'single') {
      singleRadio.checked = true;
      contRadio.checked = false;
    } else {
      singleRadio.checked = false;
      contRadio.checked = true;
    }

    fw.querySelector('#float-highlight-mode').value = this.config.highlightMode || 'auto';

    this.updatePinButtonUI();

    const themeBtn = fw.querySelector('.tts-theme-toggle');
    const t = this.I18N[this.config.lang] || this.I18N.zh;
    if(themeBtn){
      themeBtn.textContent = (this.config.theme === 'light') ? t.theme_dark : t.theme_light;
    }

    this.refreshLangVoiceStatus();
  }

  updatePinButtonUI(){
    if(!this.floatWindow) return;
    const pinBtn1 = this.floatWindow.querySelector('.tts-pin-btn');
    const pinBtn2 = this.floatWindow.querySelector('.tts-mini-pin');
    const pinned = !!this.config.pinFloat;
    if(pinBtn1){
      pinBtn1.classList.toggle('pinned', pinned);
      pinBtn1.textContent = pinned ? "📌" : "📍";
    }
    if(pinBtn2){
      pinBtn2.classList.toggle('pinned', pinned);
      pinBtn2.textContent = pinned ? "📌" : "📍";
    }
  }

  getCurrentVoiceForCheck(){
    const pickByName = (name)=> this.voices.find(v=>v.name===name);
    if(this.config.defaultVoice){
      const v = pickByName(this.config.defaultVoice);
      if(v) return v;
    }
    if(this.config.chineseVoice){
      const v = pickByName(this.config.chineseVoice);
      if(v) return v;
    }
    if(this.config.englishVoice){
      const v = pickByName(this.config.englishVoice);
      if(v) return v;
    }
    return this.voices[0] || null;
  }

  updateRateWarning(){
    if(!this.floatWindow) return;
    const rateWarn = this.floatWindow.querySelector('#tts-rate-warning');
    if(!rateWarn) return;
    const v = this.getCurrentVoiceForCheck();
    const t = this.I18N[this.config.lang] || this.I18N.zh;
    if (v && this.isGoogleVoice(v) && parseFloat(this.config.rate)>1.5){
      rateWarn.textContent = t.rate_warn;
      rateWarn.style.display='block';
    }else{
      rateWarn.style.display='none';
    }
  }


bindFloatEvents(){
  const fw = this.floatWindow;
  if(!fw) return;

  const dragHandle = fw.querySelector('#tts-drag-handle');
  dragHandle.addEventListener('mousedown', e=>{
    this.dragging = true;
    const rect = fw.getBoundingClientRect();
    this.dragOffsetX = e.clientX-rect.left;
    this.dragOffsetY = e.clientY-rect.top;
    e.preventDefault();
    this.logEvent('float-drag-start',{});
  });
  document.addEventListener('mousemove', e=>{
    if(!this.dragging) return;
    this.clampAndSavePosition(e.clientX-this.dragOffsetX, e.clientY-this.dragOffsetY);
  });
  document.addEventListener('mouseup', ()=>{
    if(this.dragging){
      this.logEvent('float-drag-end',{
        x:this.config.floatX,
        y:this.config.floatY
      });
    }
    this.dragging=false;
  });

  const closeMain = fw.querySelector('.tts-close-btn');
  if(closeMain){
    closeMain.addEventListener('click', ()=>{
      this.stop();
      this.hideFloat(true);
      this.logEvent('float-close-main',{});
    });
  }
  const closeMini = fw.querySelector('.tts-mini-close');
  if(closeMini){
    closeMini.addEventListener('click', ()=>{
      this.stop();
      this.hideFloat(true);
      this.logEvent('float-close-mini',{});
    });
  }

  const applyMiniShapeToggle = ()=>{
    this.config.miniFloat = !this.config.miniFloat;
    // 添加扩展上下文检查
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({miniFloat:this.config.miniFloat}, () => {
          if (chrome.runtime.lastError) {
            if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
              console.log('Content.js: Extension context invalidated during mini shape toggle');
              return;
            }
            console.log('Content.js: Chrome storage error during mini shape toggle:', chrome.runtime.lastError);
          }
        });
      } else {
        console.log('Content.js: Chrome extension context not available during mini shape toggle');
      }
    } catch (e) {
      console.log('Content.js: Error during mini shape toggle:', e);
    }
    this.restoreFloatPosition();
    this.logEvent('float-shape-toggle',{mini:this.config.miniFloat});
  };

  const shapeBtn = fw.querySelector('.tts-shape-toggle-btn');
  if(shapeBtn){
    shapeBtn.addEventListener('click', applyMiniShapeToggle);
  }
  const miniShapeBtn = fw.querySelector('.tts-mini-shape');
  if(miniShapeBtn){
    miniShapeBtn.addEventListener('click', applyMiniShapeToggle);
  }

  const togglePinned = ()=>{
    this.config.pinFloat = !this.config.pinFloat;
    // 添加扩展上下文检查
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({pinFloat:this.config.pinFloat}, () => {
          if (chrome.runtime.lastError) {
            if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
              console.log('Content.js: Extension context invalidated during pin toggle');
              return;
            }
            console.log('Content.js: Chrome storage error during pin toggle:', chrome.runtime.lastError);
          }
        });
      } else {
        console.log('Content.js: Chrome extension context not available during pin toggle');
      }
    } catch (e) {
      console.log('Content.js: Error during pin toggle:', e);
    }
    this.updatePinButtonUI();
    this.logEvent('float-pin-toggle',{pinned:this.config.pinFloat});
  };
  const pinBtn1 = fw.querySelector('.tts-pin-btn');
  if(pinBtn1) pinBtn1.addEventListener('click', togglePinned);
  const pinBtn2 = fw.querySelector('.tts-mini-pin');
  if(pinBtn2) pinBtn2.addEventListener('click', togglePinned);

  // open / close 输入面板
  const ipBtn1 = fw.querySelector('.tts-inputpanel-btn');
  if(ipBtn1){
    ipBtn1.addEventListener('click', ()=>{
      this.toggleInputPanel();
      this.logEvent('inputPanel-toggle-header',{visible:this.inputPanelConfig.visible});
    });
  }
  const ipBtn2 = fw.querySelector('.tts-mini-inputpanel');
  if(ipBtn2){
    ipBtn2.addEventListener('click', ()=>{
      this.toggleInputPanel();
      this.logEvent('inputPanel-toggle-mini',{visible:this.inputPanelConfig.visible});
    });
  }

  // playback buttons
  const bindClick = (selector, fnName)=>{
    const el = fw.querySelector(selector);
    if(!el) return;
    el.addEventListener('click', ()=>{
      this[fnName]();
      this.logEvent('click-'+fnName,{});
    });
  };
  bindClick('.tts-mini-play','playCommand');
  bindClick('.tts-mini-pause','pause');
  bindClick('.tts-mini-stop','stop');
  bindClick('.tts-mini-prev','previous');
  bindClick('.tts-mini-next','next');
  bindClick('.tts-play','playCommand');
  bindClick('.tts-pause','pause');
  bindClick('.tts-stop','stop');
  bindClick('.tts-prev','previous');
  bindClick('.tts-next','next');

  // reading mode
  const modeRadios = fw.querySelectorAll('input[name="float-mode"]');
  
  modeRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        this.config.readingMode = radio.value;
        
        // 添加扩展上下文检查
        try {
          if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
            chrome.storage.local.set({readingMode: radio.value}, () => {
              if (chrome.runtime.lastError) {
                if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                  console.log('Content.js: Extension context invalidated during reading mode change');
                  return;
                }
                console.log('Content.js: Chrome storage error during reading mode change:', chrome.runtime.lastError);
              }
            });
          } else {
            console.log('Content.js: Chrome extension context not available during reading mode change');
          }
        } catch (e) {
          console.log('Content.js: Error during reading mode change:', e);
        }
        this.logEvent('readingMode-change',{mode: radio.value});
      }
    });
  });

  // auto language mode
  const autoLangSel = fw.querySelector('#float-auto-language');
  if(autoLangSel){
    autoLangSel.addEventListener('change', e=>{
      this.config.autoLanguageMode = e.target.value;
      this.config.autoLanguage = (e.target.value!=='off');
      // 添加扩展上下文检查
      try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({
            autoLanguageMode:this.config.autoLanguageMode,
            autoLanguage:this.config.autoLanguage
          }, () => {
            if (chrome.runtime.lastError) {
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('Content.js: Extension context invalidated during auto language change');
                return;
              }
              console.log('Content.js: Chrome storage error during auto language change:', chrome.runtime.lastError);
            }
          });
        } else {
          console.log('Content.js: Chrome extension context not available during auto language change');
        }
      } catch (e) {
        console.log('Content.js: Error during auto language change:', e);
      }
      this.logEvent('autoLanguage-change',{
        mode:this.config.autoLanguageMode,
        auto:this.config.autoLanguage
      });
    });
  }

  // sliders
  const rateSlider   = fw.querySelector('#float-rate');
  const pitchSlider  = fw.querySelector('#float-pitch');
  const volumeSlider = fw.querySelector('#float-volume');

  if(rateSlider){
    rateSlider.addEventListener('input', e=>{
      this.config.rate = parseFloat(e.target.value);
      fw.querySelector('#float-rate-value').textContent = this.config.rate.toFixed(1);
      this.updateRateWarning();
      // 添加扩展上下文检查
      try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({rate:this.config.rate}, () => {
            if (chrome.runtime.lastError) {
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('Content.js: Extension context invalidated during rate change');
                return;
              }
              console.log('Content.js: Chrome storage error during rate change:', chrome.runtime.lastError);
            }
          });
        } else {
          console.log('Content.js: Chrome extension context not available during rate change');
        }
      } catch (e) {
        console.log('Content.js: Error during rate change:', e);
      }
      this.logEvent('rate-change',{rate:this.config.rate});
    });
  }
  if(pitchSlider){
    pitchSlider.addEventListener('input', e=>{
      this.config.pitch = parseFloat(e.target.value);
      fw.querySelector('#float-pitch-value').textContent = this.config.pitch.toFixed(1);
      // 添加扩展上下文检查
      try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({pitch:this.config.pitch}, () => {
            if (chrome.runtime.lastError) {
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('Content.js: Extension context invalidated during pitch change');
                return;
              }
              console.log('Content.js: Chrome storage error during pitch change:', chrome.runtime.lastError);
            }
          });
        } else {
          console.log('Content.js: Chrome extension context not available during pitch change');
        }
      } catch (e) {
        console.log('Content.js: Error during pitch change:', e);
      }
      this.logEvent('pitch-change',{pitch:this.config.pitch});
    });
  }
  if(volumeSlider){
    volumeSlider.addEventListener('input', e=>{
      this.config.volume = parseFloat(e.target.value);
      fw.querySelector('#float-volume-value').textContent = this.config.volume.toFixed(1);
      // 添加扩展上下文检查
      try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({volume:this.config.volume}, () => {
            if (chrome.runtime.lastError) {
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('Content.js: Extension context invalidated during volume change');
                return;
              }
              console.log('Content.js: Chrome storage error during volume change:', chrome.runtime.lastError);
            }
          });
        } else {
          console.log('Content.js: Chrome extension context not available during volume change');
        }
      } catch (e) {
        console.log('Content.js: Error during volume change:', e);
      }
      this.logEvent('volume-change',{volume:this.config.volume});
    });
  }

  const hlSel = fw.querySelector('#float-highlight-mode');
  if(hlSel){
    hlSel.addEventListener('change', e=>{
      this.config.highlightMode = e.target.value;
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({highlightMode:this.config.highlightMode});
      }
      this.logEvent('highlightMode-change',{mode:this.config.highlightMode});
    });
  }

  // theme toggle lives in drawer only (not in mini header)
  const themeBtn = fw.querySelector('.tts-theme-toggle');
  if(themeBtn){
    themeBtn.addEventListener('click', ()=>{
      this.config.theme = (this.config.theme === 'light') ? 'dark' : 'light';
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({theme:this.config.theme});
      }
      this.applyTheme();
      const t = this.I18N[this.config.lang] || this.I18N.zh;
      themeBtn.textContent = (this.config.theme === 'light') ? t.theme_dark : t.theme_light;
      this.logEvent('theme-toggle',{theme:this.config.theme});
    });
  }

  const toggleDrawer = fw.querySelector('#tts-drawer-toggle');
  if(toggleDrawer){
    toggleDrawer.addEventListener('click', ()=>{
      const drawer = fw.querySelector('.tts-drawer-wrapper');
      if(!drawer) return;
      
      // 使用classList切换tts-drawer-open类，而不是直接操作style.display
      fw.classList.toggle('tts-drawer-open');
      
      // 更新按钮文本
      const t = this.I18N[this.config.lang] || this.I18N.zh;
      const isOpen = fw.classList.contains('tts-drawer-open');
      toggleDrawer.textContent = isOpen ? '▼ 更多设置' : '▲ 更多设置';
      
      this.logEvent('drawer-toggle',{visible:isOpen});
    });
  }

  if (this.applyInputTheme) {
    this.applyInputTheme();
  }
}



  applyTheme(){
    if(this.floatWindow){
      if(this.config.theme === 'light'){
        this.floatWindow.classList.add('tts-light');
      }else{
        this.floatWindow.classList.remove('tts-light');
      }
      const btn = this.floatWindow.querySelector('.tts-theme-toggle');
      const t = this.I18N[this.config.lang] || this.I18N.zh;
      if(btn){
        btn.textContent = (this.config.theme === 'light') ? t.theme_dark : t.theme_light;
      }
    }

    if (this.applyInputTheme) {
      this.applyInputTheme();
    }
  }

  showFloat(){
    if(!this.floatWindow) this.createFloatingWindow();
    const fw = this.floatWindow;
    fw.style.display = 'block';
    fw.classList.remove('tts-hide');
    fw.classList.add('tts-show');
  }
  hideFloat(force=false){
    if(!force && this.config.pinFloat) return;
    const fw = this.floatWindow;
    if(!fw) return;
    fw.classList.remove('tts-show');
    fw.classList.add('tts-hide');
    setTimeout(()=>{
      if(fw.classList.contains('tts-hide')){
        fw.style.display='none';
      }
    },250);
  }

  handleDisplayStrategyChange(){
    if(!this.floatWindow && this.config.displayStrategy !== 'no_float'){
      this.createFloatingWindow();
    }
    if(this.config.displayStrategy === 'no_float'){
      this.hideFloat(true);
      if(this.floatWindow){
        this.floatWindow.remove();
        this.floatWindow = null;
      }
      return;
    }
    if(this.state === 'playing'){
      this.showFloat();
    }else{
      if(this.config.displayStrategy === 'manual'){
        this.showFloat();
      }else if(this.config.displayStrategy === 'while_reading'){
        this.hideFloat();
        if(this.state === 'paused' && this.config.keepOnPause){
          this.showFloat();
        }
      }else if(this.config.displayStrategy === 'auto_hide'){
        if(this.state === 'paused'){
          this.showFloat();
        }else if(this.state === 'stopped'){
          this.hideFloat();
        }
      }
    }
  }

  clearHighlight(){
    if(this.highlightedEl){
      this.highlightedEl.style.outline = '';
      this.highlightedEl.style.backgroundColor = '';
      this.highlightedEl = null;
    }
  }

  highlightCurrent(){
    this.clearHighlight();
    if(this.currentIndex<0 || this.currentIndex>=this.paragraphs.length) return;
    const el = this.paragraphs[this.currentIndex];
    if(!el) return;

    const mode = this.config.highlightMode || 'auto';
    let colorToUse = '';

    if(mode === 'off'){
      colorToUse = this.config.highlightOffColor || 'transparent';
    }else if(mode === 'light'){
      colorToUse = this.config.highlightLightColor;
    }else if(mode === 'dark'){
      colorToUse = this.config.highlightDarkColor;
    }else{
      const textColor = window.getComputedStyle(el).color;
      const rgb = textColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
      if(rgb){
        const r = parseInt(rgb[1],10);
        const g = parseInt(rgb[2],10);
        const b = parseInt(rgb[3],10);
        const y = 0.299*r + 0.587*g + 0.114*b;
        if (y < 128){
          colorToUse = this.config.highlightLightColor;
        } else {
          colorToUse = this.config.highlightDarkColor;
        }
      }else{
        colorToUse = this.config.highlightLightColor;
      }
    }

    el.style.backgroundColor = colorToUse;
    el.scrollIntoView({behavior:'smooth', block:'center'});
    this.highlightedEl = el;
  }

  detectLanguageSimple(text){
    if(!text || !text.trim()) return {type:'unknown', langCode:'unknown'};

    let zhCount=0,enCount=0,totalLetters=0;
    let jpCount=0, krCount=0, ruCount=0, esHint=0;

    for(let ch of text){
      const code = ch.charCodeAt(0);

      if(code>=0x4e00 && code<=0x9fff){ zhCount++; totalLetters++; continue; }
      if((code>=0x41 && code<=0x5a)||(code>=0x61 && code<=0x7a)){ enCount++; totalLetters++; }

      if((code>=0x3040 && code<=0x309f)||(code>=0x30a0 && code<=0x30ff)){ jpCount++; totalLetters++; continue; }
      if(code>=0xac00 && code<=0xd7af){ krCount++; totalLetters++; continue; }
      if(code>=0x0400 && code<=0x04FF){ ruCount++; totalLetters++; continue; }

      if("ñÑáéíóúÁÉÍÓÚ¿¡".includes(ch)){ esHint++; totalLetters++; continue; }
    }

    if(jpCount>5 && jpCount>zhCount && jpCount>krCount && jpCount>enCount) {
      return {type:'日本語', langCode:'ja'};
    }
    if(krCount>5 && krCount>zhCount && krCount>jpCount && krCount>enCount) {
      return {type:'한국어', langCode:'ko'};
    }
    if(ruCount>5 && ruCount>zhCount && ruCount>jpCount && ruCount>krCount) {
      return {type:'Русский', langCode:'ru'};
    }
    if(esHint>3 && esHint>zhCount && esHint>jpCount && esHint>krCount && esHint>ruCount){
      return {type:'Español', langCode:'es'};
    }

    if(totalLetters>0 && zhCount/totalLetters>0.3) return {type:'Chinese', langCode:'zh'};
    if(totalLetters>0 && enCount/totalLetters>0.6) return {type:'English', langCode:'en'};

    return {type:'other', langCode:'other'};
  }

  pickVoiceIntl(langCode){
    let v = this.voices.find(v=> (v.lang||'').toLowerCase().startsWith(langCode.toLowerCase()));
    if(v) return v;
    v = this.voices.find(v=> (v.lang||'').toLowerCase().includes(langCode.toLowerCase()));
    if(v) return v;
    return this.getCurrentVoiceForCheck();
  }

  getAppropriateVoice(text){
    const mode = this.config.autoLanguageMode || 'zh_en';
    const guessInfo = this.detectLanguageSimple(text);
    const pickByName = (name)=> this.voices.find(v=>v.name===name);

    if(mode === 'off'){
      if(this.config.defaultVoice){
        const v = pickByName(this.config.defaultVoice); if(v) return v;
      }
      if(this.config.chineseVoice){
        const v = pickByName(this.config.chineseVoice); if(v) return v;
      }
      if(this.config.englishVoice){
        const v = pickByName(this.config.englishVoice); if(v) return v;
      }
      return this.voices[0] || null;
    }

    if(mode === 'zh_en'){
      const guess = (guessInfo.langCode==='zh'?'chinese': (guessInfo.langCode==='en'?'english':'default'));
      if(guess==='chinese' && this.config.chineseVoice){
        const v = pickByName(this.config.chineseVoice); if(v) return v;
      }
      if(guess==='english' && this.config.englishVoice){
        const v = pickByName(this.config.englishVoice); if(v) return v;
      }
      if(this.config.defaultVoice){
        const v = pickByName(this.config.defaultVoice); if(v) return v;
      }
      if(guess==='chinese'){
        const zh = this.voices.find(v=>(v.lang||'').toLowerCase().includes('zh'));
        if(zh) return zh;
      }else if(guess==='english'){
        const en = this.voices.find(v=>(v.lang||'').toLowerCase().startsWith('en'));
        if(en) return en;
      }
      return this.voices[0] || null;
    }

    if(mode === 'intl'){
      if(guessInfo.langCode==='zh' && this.config.chineseVoice){
        const v = pickByName(this.config.chineseVoice); if(v) return v;
      }
      if(guessInfo.langCode==='en' && this.config.englishVoice){
        const v = pickByName(this.config.englishVoice); if(v) return v;
      }
      const intl = this.pickVoiceIntl(guessInfo.langCode);
      if(intl) return intl;
      if(this.config.defaultVoice){
        const v = pickByName(this.config.defaultVoice); if(v) return v;
      }
      return this.voices[0] || null;
    }

    return this.voices[0] || null;
  }

  async extractParagraphs(){
    const candidates = Array.from(document.querySelectorAll('p,li,div'));
    const paras = candidates.filter(el=>{
      const t = el.innerText || el.textContent || '';
      return t.trim().length>20;
    });
    this.paragraphs = paras;
    if(this.currentIndex<0 && paras.length>0){
      this.currentIndex = 0;
    }
  }

  async startFromParagraph(el){
    if(!this.config.masterEnabled){
      return;
    }
    await this.extractParagraphs();
    const idx = this.paragraphs.indexOf(el);
    if(idx!==-1){
      this.currentIndex = idx;
      this.speakCurrent();
    }
  }

  async speakCurrent(){
    if(this.speech.speaking) this.speech.cancel();
    if(this.currentIndex<0 || this.currentIndex>=this.paragraphs.length){
      await this.extractParagraphs();
    }
    if(this.currentIndex<0 || this.currentIndex>=this.paragraphs.length) return;

    const text = this.paragraphs[this.currentIndex].innerText.trim();
    if(!text) return;

    this.highlightCurrent();
    this.speakText(text, true);
  }

  refreshLangVoiceStatus(){
    if(!this.floatWindow) return;
    const t = this.I18N[this.config.lang] || this.I18N.zh;
    const st = this.floatWindow.querySelector('#tts-lang-status');
    if(st){
      const uiLang = this.config.uiCurrentLang || '?';
      const uiVoice = this.config.uiCurrentVoice ||
                      this.config.defaultVoice ||
                      this.config.chineseVoice ||
                      this.config.englishVoice || '?';
      st.textContent = `${t.lang_status_prefix}${uiLang}${t.lang_status_voice}${uiVoice}`;
    }
  }

  hideAllWarnings(){
    if(!this.floatWindow) return;
    const nw = this.floatWindow.querySelector('#tts-network-warning');
    const vw = this.floatWindow.querySelector('#tts-voice-warning');
    const statusText = this.floatWindow.querySelector('#tts-status-text');
    if(nw) nw.style.display='none';
    if(vw) vw.style.display='none';
    if(statusText) statusText.style.display='block';
  }

  showVoiceTimeoutWarning(){
    if(!this.floatWindow) return;
    if(this.state === 'stopped') return;
    if(this.state === 'playing') return;

    const warn = this.floatWindow.querySelector('#tts-voice-warning');
    const statusText = this.floatWindow.querySelector('#tts-status-text');
    if(warn && statusText){
      statusText.style.display = 'none';
      warn.style.display = 'block';
    }
    this.showFloat();
  }

  hideVoiceTimeoutWarning(){
    if(!this.floatWindow) return;
    const warn = this.floatWindow.querySelector('#tts-voice-warning');
    const statusText = this.floatWindow.querySelector('#tts-status-text');
    if(warn && statusText){
      warn.style.display = 'none';
      statusText.style.display = 'block';
    }
  }

speakText(txt, highlightPara=false){
  const attemptedLen = (txt||"").length;

  // pick voice
  const v = this.getAppropriateVoice(txt);
  const chosenVoiceName = v ? (v.name||'unnamed')
    : (this.config.defaultVoice || this.config.chineseVoice || this.config.englishVoice || 'none');

  if(!this.config.masterEnabled){
    this.logEvent('speakText-blocked',{
      reason:'masterDisabled',
      chars:attemptedLen,
      voice:chosenVoiceName
    });
    return;
  }

  const utter = new SpeechSynthesisUtterance(txt);
  if(v) utter.voice = v;
  utter.rate   = this.getRateForVoice(v);
  utter.pitch  = this.config.pitch;
  utter.volume = this.config.volume;

  const guessInfo = this.detectLanguageSimple(txt);
  const voiceNameForUI = v ? (v.name||'?')
    : (this.config.defaultVoice || this.config.chineseVoice || this.config.englishVoice || '?');

  this.config.uiCurrentLang  = guessInfo.type || '?';
  this.config.uiCurrentVoice = voiceNameForUI   || '?';

  if (chrome.runtime && chrome.runtime.id) {
    chrome.storage.local.set({
      uiCurrentLang: this.config.uiCurrentLang,
      uiCurrentVoice: this.config.uiCurrentVoice
    });
  }

  this.refreshLangVoiceStatus();

  clearTimeout(this.voiceTimeoutTimer);
  this.voiceTimeoutTimer = setTimeout(()=>{
    if(this.state==='playing'){
      this.showVoiceTimeoutWarning();
      this.logEvent('voiceTimeoutWarning',{});
    }
  },10000);

  // pre-start log
  this.logEvent('speakText-start',{
    chars:attemptedLen,
    voice:chosenVoiceName,
    rate:utter.rate,
    pitch:utter.pitch,
    volume:utter.volume,
    highlightPara
  });

  utter.onstart = ()=>{
    clearTimeout(this.voiceTimeoutTimer);
    this.state='playing';
    this.updateStatusByKey('status_playing');
    this.hideVoiceTimeoutWarning();
    this.showFloat();
    this.checkNetworkStatus();
    this.handleDisplayStrategyChange();
    // 通知background.js状态变化
    this.notifyStateChange('playing');
    this.logEvent('utter-onstart',{});
  };
  utter.onpause = ()=>{
    this.state='paused';
    this.updateStatusByKey('status_paused');
    this.handleDisplayStrategyChange();
    this.checkNetworkStatus();
    // 通知background.js状态变化
    this.notifyStateChange('paused');
    this.logEvent('utter-onpause',{});
  };
  utter.onresume = ()=>{
    this.state='playing';
    this.updateStatusByKey('status_playing');
    this.handleDisplayStrategyChange();
    this.checkNetworkStatus();
    // 通知background.js状态变化
    this.notifyStateChange('playing');
    this.logEvent('utter-onresume',{});
  };
  utter.onend = ()=>{
    clearTimeout(this.voiceTimeoutTimer);

    if(this.config.readingMode==='continuous' && highlightPara){
      this.currentIndex = Math.min(this.currentIndex+1, this.paragraphs.length-1);
      if(this.currentIndex < this.paragraphs.length-1){
        this.logEvent('utter-onend-nextParagraph',{index:this.currentIndex});
        this.speakCurrent();
        return;
      }
    }

    this.state='stopped';
    this.updateStatusByKey('status_stopped');
    this.clearHighlight();
    this.hideAllWarnings();
    this.handleDisplayStrategyChange();
    // 通知background.js状态变化
    this.notifyStateChange('stopped');
    this.logEvent('utter-onend-finished',{});
  };
  utter.onerror = (e)=>{
    clearTimeout(this.voiceTimeoutTimer);
    this.state='stopped';
    this.updateStatusByKey('status_error');
    this.handleDisplayStrategyChange();
    this.showVoiceTimeoutWarning();
    this.checkNetworkStatus();
    // 通知background.js状态变化
    this.notifyStateChange('stopped');
    this.logEvent('utter-onerror',{
      message:String(e && (e.error||e.message) || e),
      voice:chosenVoiceName
    });
  };

  try{
    this.speech.cancel();
    this.speech.speak(utter);
    this.showFloat();
  }catch(err){
    this.logEvent('speechSynthesis-exception',{message:String(err)});
  }
}


  updateStatusByKey(k){
    const t = this.I18N[this.config.lang] || this.I18N.zh;
    const map = {
      status_stopped: t.status_stopped,
      status_playing: t.status_playing,
      status_paused:  t.status_paused,
      status_error:   t.status_error
    };
    this.updateStatus(map[k] || t.status_stopped);
    
    // 同时更新输入面板中的状态显示
    const inputPanelStatus = document.getElementById('tts-input-panel-status');
    if (inputPanelStatus) {
      inputPanelStatus.textContent = map[k] || t.status_stopped;
    }
  }

  playCommand(){
    const selText = (this.currentSelectionCache || "").trim();
    if(selText.length >= 4){
      this.clearHighlight();
      this.speech.cancel();
      this.speakText(selText, false);
      return;
    }
    if(this.state==='paused'){
      this.speech.resume();
      // 通知background.js状态变化
      this.notifyStateChange('playing');
    }else{
      this.speakCurrent();
    }
  }

  pause(){
    if(this.state!=='playing') return;
    this.speech.pause();
    // 通知background.js状态变化
    this.notifyStateChange('paused');
  }
  stop(){
    clearTimeout(this.voiceTimeoutTimer);
    this.speech.cancel();
    this.state='stopped';
    this.updateStatusByKey('status_stopped');
    this.clearHighlight();
    this.clearInputPanelHighlight();
    this.hideAllWarnings();
    this.handleDisplayStrategyChange();
    // 通知background.js状态变化
    this.notifyStateChange('stopped');
  }
  
  // 通知background.js播放状态变化
  notifyStateChange(state) {
    try {
      // 添加扩展上下文检查
      if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
        chrome.runtime.sendMessage({
          type: "tts_state_change",
          state: state
        });
      } else {
        console.log('Content.js: Chrome extension context not available for state change');
      }
    } catch (e) {
      if (e.message && e.message.includes('Extension context invalidated')) {
        console.log('Content.js: Extension context invalidated during state change');
        return;
      }
      console.error('Failed to notify state change:', e);
    }
  }
  previous(){
    if(this.paragraphs.length===0) return;
    this.currentIndex = Math.max(0,this.currentIndex-1);
    this.speakCurrent();
  }
  next(){
    if(this.paragraphs.length===0) return;
    this.currentIndex = Math.min(this.currentIndex+1,this.paragraphs.length-1);
    this.speakCurrent();
  }

  updateStatus(t){
    if(!this.floatWindow) return;
    const s = this.floatWindow.querySelector('#tts-status-text');
    if(s) s.textContent = t;
  }

  bindPageEvents(){
    document.addEventListener('dblclick', e=>{
      let el = e.target;
      if(!el) return;
      
      // 检查点击是否在输入面板内，如果是则不触发阅读功能
      let isInsideInputPanel = false;
      let currentElement = el;
      while (currentElement && currentElement !== document.body) {
        if (currentElement.id === 'tts-input-panel' || 
            currentElement.id === 'tts-ip-panel' ||
            currentElement.classList.contains('tts-input-panel')) {
          isInsideInputPanel = true;
          break;
        }
        currentElement = currentElement.parentElement;
      }
      
      // 如果点击在输入面板内，则不处理阅读功能
      if (isInsideInputPanel) {
        return;
      }
      
      // 原有的阅读功能逻辑
      while(el && el!==document.body){
        if(el.tagName==='P' || el.tagName==='LI' || el.tagName==='DIV'){
          this.startFromParagraph(el);
          break;
        }
        el = el.parentElement;
      }
    });
  }

  
  ensureInputPanel(){
    if (this.inputPanel) return this.inputPanel;
    const t = this.I18N[this.config.lang] || this.I18N.zh;
    const self = this;

    // runtime decode buffer storage
    let lastFileBuffer = null;

    const panel = document.createElement('div');
    panel.id = 'tts-input-panel';
    panel.style.position = 'absolute';
    panel.style.left = this.inputPanelConfig.x + 'px';
    panel.style.top = this.inputPanelConfig.y + 'px';
    panel.style.width = this.inputPanelConfig.w + 'px';
    panel.style.height = this.inputPanelConfig.h + 'px';
    panel.style.zIndex = 2147483646; // keep float window on top
    panel.style.borderRadius = '12px';
    panel.style.boxShadow = '0 8px 24px rgba(0,0,0,0.4)';
    panel.style.display = 'none';
    panel.style.flexDirection = 'column';
    panel.style.overflow = 'hidden';
    panel.style.userSelect = 'none';

    // --- Top bar (drag area + tools + window buttons) ---
    const topBar = document.createElement('div');
    topBar.style.display='flex';
    topBar.style.flexWrap='wrap';
    topBar.style.alignItems='center';
    topBar.style.justifyContent='space-between';
    topBar.style.padding='6px 10px';
    topBar.style.cursor='move';
    topBar.style.fontSize='11px';
    topBar.style.borderBottom='1px solid #444';
    topBar.style.position='relative'; // 添加相对定位作为绝对定位的参考

    const leftGroup = document.createElement('div');
    leftGroup.style.display='flex';
    leftGroup.style.flexWrap='wrap';
    leftGroup.style.alignItems='center';
    leftGroup.style.gap='6px';
    leftGroup.style.paddingRight='120px'; // 添加右侧内边距，为绝对定位的按钮留出空间

    const titleSpan = document.createElement('span');
    titleSpan.className = 'tts-input-panel-title';
    titleSpan.dataset.i18nKey = 'input_panel_title';
    titleSpan.textContent = t.input_panel_title;
    leftGroup.appendChild(titleSpan);

    // Font size controls
    const fontLabel = document.createElement('span');
    fontLabel.dataset.i18nKey = 'input_toolbar_font';
    fontLabel.textContent = t.input_toolbar_font;
    const fontDec = document.createElement('button');
    fontDec.textContent='-';
    fontDec.title = t.input_toolbar_font_decrease;
    const fontInc = document.createElement('button');
    fontInc.textContent='+';
    fontInc.title = t.input_toolbar_font_increase;

    // Line height controls
    const lineLabel = document.createElement('span');
    lineLabel.dataset.i18nKey = 'input_toolbar_line';
    lineLabel.textContent = t.input_toolbar_line;
    const lineDec = document.createElement('button');
    lineDec.textContent='-';
    lineDec.title = t.input_toolbar_line_decrease;
    const lineInc = document.createElement('button');
    lineInc.textContent='+';
    lineInc.title = t.input_toolbar_line_increase;

    // text / bg color pickers
    // 文字颜色选择器
    const textColorLabel = document.createElement('span');
    textColorLabel.dataset.i18nKey = 'input_toolbar_textcolor';
    textColorLabel.textContent = t.input_toolbar_textcolor;
    const textColorInput = document.createElement('input');
    textColorInput.type='color';
    textColorInput.value=this.inputPanelConfig.textColor;
    textColorInput.title = t.input_toolbar_textcolor;
    
    // 创建文字颜色容器
    const textColorContainer = document.createElement('div');
    textColorContainer.style.display='inline-flex';
    textColorContainer.style.alignItems='center';
    textColorContainer.style.gap='4px';
    textColorContainer.style.border='1px solid #555';
    textColorContainer.style.borderRadius='3px';
    textColorContainer.style.padding='2px 4px';
    textColorContainer.appendChild(textColorLabel);
    textColorContainer.appendChild(textColorInput);

    // 背景颜色选择器
    const bgColorLabel = document.createElement('span');
    bgColorLabel.dataset.i18nKey = 'input_toolbar_bgcolor';
    bgColorLabel.textContent = t.input_toolbar_bgcolor;
    const bgColorInput = document.createElement('input');
    bgColorInput.type='color';
    bgColorInput.value=this.inputPanelConfig.bgColor;
    bgColorInput.title = t.input_toolbar_bgcolor;
    
    // 创建背景颜色容器
    const bgColorContainer = document.createElement('div');
    bgColorContainer.style.display='inline-flex';
    bgColorContainer.style.alignItems='center';
    bgColorContainer.style.gap='4px';
    bgColorContainer.style.border='1px solid #555';
    bgColorContainer.style.borderRadius='3px';
    bgColorContainer.style.padding='2px 4px';
    bgColorContainer.appendChild(bgColorLabel);
    bgColorContainer.appendChild(bgColorInput);

    // encoding select
    if(!this.inputPanelConfig.encoding){
      this.inputPanelConfig.encoding='auto';
    }
    const encLabel = document.createElement('span');
    encLabel.textContent = t.input_toolbar_encoding;
    const encSelect = document.createElement('select');
    encSelect.style.fontSize='11px';
    encSelect.title = t.input_toolbar_encoding;
    ['auto','utf-8','gbk','big5','shift_jis','iso-8859-1'].forEach(code=>{
      const opt=document.createElement('option');
      opt.value=code;
      opt.textContent=(code==='auto'?t.encoding_auto:code);
      encSelect.appendChild(opt);
    });
    encSelect.value=this.inputPanelConfig.encoding || 'auto';

    // paste / clear / read / open buttons
    const pasteBtn = document.createElement('button');
    pasteBtn.dataset.i18nKey='input_toolbar_paste';
    pasteBtn.title = t.input_toolbar_paste;
    pasteBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M19 2h-4.18C14.4 0.84 13.3 0 12 0s-2.4 0.84-2.82 2H5c-1.1 0-2 0.9-2 2v16c0 1.1 0.9 2 2 2h14c1.1 0 2-0.9 2-2V4c0-1.1-0.9-2-2-2zm-7 0c0.55 0 1 0.45 1 1s-0.45 1-1 1-1-0.45-1-1 0.45-1 1-1zm0 4c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3z"/></svg>'; // 粘贴图标

    const clearBtn = document.createElement('button');
    clearBtn.dataset.i18nKey='input_toolbar_clear';
    clearBtn.title = t.input_toolbar_clear;
    clearBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14zM10 11v6M14 11v6"/></svg>'; // 垃圾桶图标

    const readBtn = document.createElement('button');
    readBtn.dataset.i18nKey='input_toolbar_read';
    readBtn.title = t.input_toolbar_read;
    readBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>'; // 播放图标(三角形)

    // 添加暂停、停止、上一个、下一个按钮
    const pauseBtn = document.createElement('button');
    pauseBtn.dataset.i18nKey='input_toolbar_pause';
    pauseBtn.title = t.input_toolbar_pause;
    pauseBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="3" height="16"/><rect x="15" y="4" width="3" height="16"/></svg>'; // 暂停图标(更粗的竖线)

    const stopBtn = document.createElement('button');
    stopBtn.dataset.i18nKey='input_toolbar_stop';
    stopBtn.title = t.input_toolbar_stop;
    stopBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="6" width="12" height="12"/></svg>'; // 停止图标(空心方形)

    const prevBtn = document.createElement('button');
    prevBtn.dataset.i18nKey='input_toolbar_prev';
    prevBtn.title = t.input_toolbar_prev;
    prevBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="19 20 9 12 19 4 19 20"/><rect x="5" y="4" width="2" height="16"/></svg>'; // 上一个图标

    const nextBtn = document.createElement('button');
    nextBtn.dataset.i18nKey='input_toolbar_next';
    nextBtn.title = t.input_toolbar_next;
    nextBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 4 5 20 15 12 5 4"/><rect x="17" y="4" width="2" height="16"/></svg>'; // 下一个图标

    const openBtn = document.createElement('button');
    openBtn.dataset.i18nKey='input_toolbar_open';
    openBtn.title = t.input_toolbar_open;
    openBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4c-1.11 0-2 .89-2 2v12c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2h-8l-2-2z"/></svg>'; // 打开图标

    const fileInput = document.createElement('input');
    fileInput.type="file";
    fileInput.accept=".txt,.md,.csv,.log,.json,.pdf,.doc,.docx,.xls,.xlsx";
    fileInput.style.display='none';

    // add all controls to leftGroup
    leftGroup.append(
      fontLabel,fontDec,fontInc,
      lineLabel,lineDec,lineInc,
      textColorContainer,
      bgColorContainer,
      encLabel,encSelect,
      pasteBtn,clearBtn,readBtn,
      pauseBtn,stopBtn,prevBtn,nextBtn,
      openBtn,fileInput
    );

    // Right side window buttons
    const rightGroup = document.createElement('div');
    rightGroup.style.display='flex';
    rightGroup.style.gap='6px';
    rightGroup.style.position='absolute'; // 使用绝对定位
    rightGroup.style.right='10px'; // 距离右边10px
    rightGroup.style.top='6px'; // 距离顶部6px，与padding保持一致

    // Add status display in the center of top bar
    const statusGroup = document.createElement('div');
    statusGroup.style.position='absolute';
    statusGroup.style.left='50%';
    statusGroup.style.top='50%';
    statusGroup.style.transform='translate(-50%, -50%)';
    statusGroup.style.display='flex';
    statusGroup.style.alignItems='center';
    statusGroup.style.gap='8px';
    
    const statusText = document.createElement('span');
    statusText.id = 'tts-input-panel-status';
    statusText.textContent = t.status_stopped;
    statusText.style.fontSize='12px';
    statusText.style.color = this.config.theme === 'light' ? '#000' : '#fff';
    statusText.style.padding='2px 8px';
    statusText.style.borderRadius='4px';
    statusText.style.background = this.config.theme === 'light' ? '#f0f0f0' : '#2a2a2a';
    
    statusGroup.appendChild(statusText);
    topBar.appendChild(statusGroup);

    const btnMin = document.createElement('button');
    btnMin.title = this.I18N[this.config.lang].input_toolbar_min;
    btnMin.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="11" width="16" height="2"/></svg>'; // 最小化图标
    btnMin.className = 'btn';
    
    const btnMax = document.createElement('button');
    btnMax.title = this.I18N[this.config.lang].input_toolbar_max;
    btnMax.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"/></svg>'; // 最大化图标(空心)
    btnMax.className = 'btn';
    
    const btnClose = document.createElement('button');
    btnClose.title = this.I18N[this.config.lang].input_toolbar_close;
    btnClose.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>'; // 关闭图标
    btnClose.className = 'btn danger';

    [fontDec,fontInc,lineDec,lineInc,pasteBtn,clearBtn,readBtn,pauseBtn,stopBtn,prevBtn,nextBtn,openBtn,btnMin,btnMax,btnClose].forEach(b=>{
      b.style.border='1px solid #555';
      b.style.background='#2a2a2a';
      b.style.color='#fff';
      b.style.borderRadius='4px';
      b.style.padding='2px 6px';
      b.style.cursor='pointer';
      b.style.fontSize='11px';
    });
    [textColorInput,bgColorInput,encSelect].forEach(i=>{
      i.style.width='24px';  // 减少宽度为原来的一半
      i.style.height='18px';
      i.style.border='none';  // 移除边框，因为容器已经有边框了
      i.style.borderRadius='0';
      i.style.background='#1e1e1e';
      i.style.color='#fff';
      i.style.fontSize='11px';
      i.style.padding='0';
    });
    encSelect.style.width='70px';
    encSelect.style.height='20px';

    rightGroup.appendChild(btnMin);
    rightGroup.appendChild(btnMax);
    rightGroup.appendChild(btnClose);

    topBar.appendChild(leftGroup);
    topBar.appendChild(rightGroup);

    // --- body (text editor with highlight support) ---
    const bodyWrap = document.createElement('div');
    bodyWrap.style.flex='1';
    bodyWrap.style.display='flex';
    bodyWrap.style.flexDirection='column';
    bodyWrap.style.minHeight='0';
    bodyWrap.style.position='relative';

    // Create a container for the text editor
    const editorContainer = document.createElement('div');
    editorContainer.id = 'tts-input-panel-editor';
    editorContainer.style.flex='1';
    editorContainer.style.width='100%';
    editorContainer.style.height='100%';
    editorContainer.style.padding='10px';
    editorContainer.style.fontSize=this.inputPanelConfig.fontSize+'px';
    editorContainer.style.lineHeight=this.inputPanelConfig.lineHeight;
    editorContainer.style.color=this.inputPanelConfig.textColor;
    editorContainer.style.background=this.inputPanelConfig.bgColor;
    editorContainer.style.border='none';
    editorContainer.style.outline='none';
    editorContainer.style.fontFamily='-apple-system, BlinkMacSystemFont, "Segoe UI", Arial';
    editorContainer.style.whiteSpace='pre-wrap';
    editorContainer.style.userSelect='text';
    editorContainer.style.overflow='auto';
    editorContainer.style.position='relative';

    // Create a hidden textarea for input
    const textarea = document.createElement('textarea');
    textarea.id = 'tts-input-panel-textarea';
    textarea.style.position='absolute';
    textarea.style.left='-9999px';
    textarea.style.top='0';
    textarea.style.width='1px';
    textarea.style.height='1px';
    textarea.style.opacity='0';
    textarea.style.pointerEvents='none';

    // Create a div for displaying text with highlights
    const textDisplay = document.createElement('div');
    textDisplay.id = 'tts-input-panel-display';
    textDisplay.style.minHeight='100%';
    textDisplay.style.outline='none';
    textDisplay.setAttribute('contenteditable', 'true');
    textDisplay.style.caretColor = this.inputPanelConfig.textColor;

    // Add elements to container
    editorContainer.appendChild(textarea);
    editorContainer.appendChild(textDisplay);
    bodyWrap.appendChild(editorContainer);

    // --- resizers ---
    const resizerRight = document.createElement('div');
    resizerRight.style.position='absolute';
    resizerRight.style.top='0';
    resizerRight.style.right='0';
    resizerRight.style.width='8px';
    resizerRight.style.height='100%';
    resizerRight.style.cursor='ew-resize';

    const resizerBottom = document.createElement('div');
    resizerBottom.style.position='absolute';
    resizerBottom.style.left='0';
    resizerBottom.style.bottom='0';
    resizerBottom.style.width='100%';
    resizerBottom.style.height='8px';
    resizerBottom.style.cursor='ns-resize';

    const resizerCorner = document.createElement('div');
    resizerCorner.style.position='absolute';
    resizerCorner.style.right='0';
    resizerCorner.style.bottom='0';
    resizerCorner.style.width='14px';
    resizerCorner.style.height='14px';
    resizerCorner.style.cursor='nwse-resize';

    // build panel DOM
    panel.appendChild(topBar);
    panel.appendChild(bodyWrap);
    panel.appendChild(resizerRight);
    panel.appendChild(resizerBottom);
    panel.appendChild(resizerCorner);
    document.body.appendChild(panel);

    this.inputPanel = panel;

    // --- theme apply ---
    const applyInputTheme = ()=>{
      const isLight = (this.config.theme === 'light');
      panel.style.background = isLight ? '#ffffff' : '#1e1e1e';
      panel.style.color      = isLight ? '#000' : '#fff';
      panel.style.border     = isLight ? '1px solid #999' : '1px solid #444';

      topBar.style.background= isLight ? '#eee' : '#2a2a2a';
      topBar.style.borderBottom = isLight ? '1px solid #999' : '1px solid #444';

      [fontDec,fontInc,lineDec,lineInc,pasteBtn,clearBtn,readBtn,pauseBtn,stopBtn,prevBtn,nextBtn,openBtn,btnMin,btnMax,btnClose].forEach(b=>{
        b.style.background = isLight ? '#f0f0f0' : '#2a2a2a';
        b.style.border = isLight ? '1px solid #999' : '1px solid #555';
        b.style.color = isLight ? '#000' : '#fff';
      });
      [textColorInput,bgColorInput,encSelect].forEach(i=>{
        i.style.background = isLight ? '#fff' : '#1e1e1e';
        i.style.border = isLight ? '1px solid #999' : '1px solid #555';
        i.style.color = isLight ? '#000' : '#fff';
      });
      
      // Update status text theme
      const statusText = document.getElementById('tts-input-panel-status');
      if(statusText) {
        statusText.style.color = isLight ? '#000' : '#fff';
        statusText.style.background = isLight ? '#f0f0f0' : '#2a2a2a';
      }
    };
    this.applyInputTheme = applyInputTheme;
    applyInputTheme();

    // --- drag move (ignore clicks on controls) ---
    topBar.addEventListener('mousedown', (e)=>{
      if (e.target.tagName === 'BUTTON' ||
          e.target.tagName === 'INPUT'  ||
          e.target.tagName === 'SELECT' ||
          e.target === fileInput ) {
        return;
      }
      this.dragInputMoving = true;
      const rect = panel.getBoundingClientRect();
      this.dragInputOffsetX = e.clientX - rect.left;
      this.dragInputOffsetY = e.clientY - rect.top;
      e.preventDefault();
    });

    // Add double click event to toggle maximize/minimize
    topBar.addEventListener('dblclick', (e)=>{
      if (e.target.tagName === 'BUTTON' ||
          e.target.tagName === 'INPUT'  ||
          e.target.tagName === 'SELECT' ||
          e.target === fileInput ) {
        return;
      }
      this.inputPanelConfig.maximized = !this.inputPanelConfig.maximized;
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({inputPanelMaximized:this.inputPanelConfig.maximized});
      }
      doUpdateLayout();
      e.preventDefault();
    });

    const startResize = (edge, e)=>{
      this.dragInputResizing = true;
      this.dragInputEdge = edge;
      e.preventDefault();
    };
    resizerRight.addEventListener('mousedown', e=>startResize("right", e));
    resizerBottom.addEventListener('mousedown', e=>startResize("bottom", e));
    resizerCorner.addEventListener('mousedown', e=>startResize("corner", e));

    document.addEventListener('mousemove', (e)=>{
      if (this.dragInputMoving){
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        let nx = e.clientX - this.dragInputOffsetX;
        let ny = e.clientY - this.dragInputOffsetY;
        nx = Math.max(0, Math.min(nx, vw - panel.offsetWidth));
        ny = Math.max(0, Math.min(ny, vh - panel.offsetHeight));
        panel.style.left = nx+'px';
        panel.style.top  = ny+'px';
        this.inputPanelConfig.x = nx;
        this.inputPanelConfig.y = ny;
        if (chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({
            inputPanelX:nx,
            inputPanelY:ny
          });
        }
      }
      if (this.dragInputResizing){
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        let nw = panel.offsetWidth;
        let nh = panel.offsetHeight;
        if (this.dragInputEdge === "right" || this.dragInputEdge === "corner"){
          nw = Math.max(260, Math.min(e.clientX - panel.getBoundingClientRect().left, vw));
        }
        if (this.dragInputEdge === "bottom" || this.dragInputEdge === "corner"){
          nh = Math.max(140, Math.min(e.clientY - panel.getBoundingClientRect().top, vh));
        }
        panel.style.width  = nw+'px';
        panel.style.height = nh+'px';
        this.inputPanelConfig.w = nw;
        this.inputPanelConfig.h = nh;
        if (chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({
            inputPanelW:nw,
            inputPanelH:nh
          });
        }
      }
    });
    document.addEventListener('mouseup', ()=>{
      this.dragInputMoving = false;
      this.dragInputResizing = false;
      this.dragInputEdge = "";
    });

    // --- style / layout helpers ---
    const refreshTextStyle = ()=>{
      textarea.style.fontSize = this.inputPanelConfig.fontSize + 'px';
      textarea.style.lineHeight = this.inputPanelConfig.lineHeight;
      textarea.style.color = this.inputPanelConfig.textColor;
      textarea.style.background = this.inputPanelConfig.bgColor;
      
      // Update editor container styles
      editorContainer.style.fontSize = this.inputPanelConfig.fontSize + 'px';
      editorContainer.style.lineHeight = this.inputPanelConfig.lineHeight;
      editorContainer.style.color = this.inputPanelConfig.textColor;
      editorContainer.style.background = this.inputPanelConfig.bgColor;
      textDisplay.style.caretColor = this.inputPanelConfig.textColor;
    };

    // --- text editor sync functions ---
    const syncTextToDisplay = () => {
      const text = textarea.value;
      // Split text into paragraphs
      const paragraphs = text.split(/\n\s*\n/);
      
      // Clear display
      textDisplay.innerHTML = '';
      
      // Create paragraph elements
      paragraphs.forEach((para, index) => {
        const paraEl = document.createElement('div');
        paraEl.className = 'tts-input-paragraph';
        paraEl.setAttribute('data-paragraph-index', index);
        paraEl.style.whiteSpace = 'pre-wrap';
        paraEl.style.marginBottom = '1em';
        
        // Handle empty paragraphs
        if (para.trim() === '') {
          paraEl.innerHTML = '&nbsp;';
        } else {
          paraEl.textContent = para;
        }
        
        textDisplay.appendChild(paraEl);
      });
    };

    const syncDisplayToText = () => {
      const paragraphs = textDisplay.querySelectorAll('.tts-input-paragraph');
      const text = Array.from(paragraphs).map(p => {
        // Handle empty paragraphs
        if (p.textContent === '' && p.innerHTML === '&nbsp;') {
          return '';
        }
        return p.textContent;
      }).join('\n\n');
      
      textarea.value = text;
    };

    // Initialize with empty text
    textarea.value = '';
    syncTextToDisplay();

    // Event listeners for text synchronization
    textDisplay.addEventListener('input', () => {
      // 设置用户操作标志，防止自动同步覆盖用户输入
      window.isUserAction = true;
      syncDisplayToText();
      // 添加文本同步调用
      if (this.syncRawText) {
        this.syncRawText();
      }
      // 3秒后重置用户操作标志
      setTimeout(() => {
        window.isUserAction = false;
      }, 3000);
    });

    // Handle paste events
    textDisplay.addEventListener('paste', (e) => {
      // 设置用户操作标志，防止自动同步覆盖用户输入
      window.isUserAction = true;
      e.preventDefault();
      const text = e.clipboardData.getData('text/plain');
      document.execCommand('insertText', false, text);
      syncDisplayToText();
      // 添加文本同步调用
      if (this.syncRawText) {
        this.syncRawText();
      }
      // 3秒后重置用户操作标志
      setTimeout(() => {
        window.isUserAction = false;
      }, 3000);
    });

    // Function to get text from textarea
    const getText = () => textarea.value;

    // Function to set text to textarea
    const setText = (text) => {
      textarea.value = text;
      syncTextToDisplay();
    };

    // Function to highlight a paragraph
    const highlightParagraph = (index) => {
      // Clear all highlights
      const paragraphs = textDisplay.querySelectorAll('.tts-input-paragraph');
      paragraphs.forEach(p => {
        p.style.backgroundColor = '';
      });
      
      // Highlight the specified paragraph
      if (index >= 0 && index < paragraphs.length) {
        const para = paragraphs[index];
        const mode = this.config.highlightMode || 'auto';
        let colorToUse = '';
        
        if(mode === 'off'){
          colorToUse = this.config.highlightOffColor || 'transparent';
        }else if(mode === 'light'){
          colorToUse = this.config.highlightLightColor;
        }else if(mode === 'dark'){
          colorToUse = this.config.highlightDarkColor;
        }else{
          // Auto mode - determine based on text color
          const textColor = this.inputPanelConfig.textColor;
          const rgb = textColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
          if(rgb){
            const r = parseInt(rgb[1],10);
            const g = parseInt(rgb[2],10);
            const b = parseInt(rgb[3],10);
            const y = 0.299*r + 0.587*g + 0.114*b;
            if (y < 128){
              colorToUse = this.config.highlightLightColor;
            } else {
              colorToUse = this.config.highlightDarkColor;
            }
          }else{
            colorToUse = this.config.highlightLightColor;
          }
        }
        
        para.style.backgroundColor = colorToUse;
        para.scrollIntoView({behavior:'smooth', block:'center'});
      }
    };

    // Store editor functions for later use
    this.inputPanelEditor = {
      getText,
      setText,
      highlightParagraph,
      syncTextToDisplay,
      syncDisplayToText
    };

    const doUpdateLayout = ()=>{
      const t = this.I18N[this.config.lang] || this.I18N.zh;
      
      // mini mode
      if (this.inputPanelConfig.minimized) {
        bodyWrap.style.display='none';
        leftGroup.style.display='none';
        resizerRight.style.display='none';
        resizerBottom.style.display='none';
        resizerCorner.style.display='none';
        panel.style.width='120px';
        panel.style.height='40px';
        // 确保在迷你模式下窗口控制按钮始终位于右上角
        topBar.style.justifyContent='flex-end';
        btnMin.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="8" y="15" width="8" height="2"/><rect x="4" y="7" width="16" height="8"/></svg>'; // 恢复图标
        btnMin.title = t.input_toolbar_restore; // 使用I18N翻译
      } else {
        bodyWrap.style.display='flex';
        leftGroup.style.display='flex';
        resizerRight.style.display='';
        resizerBottom.style.display='';
        resizerCorner.style.display='';
        // 恢复正常布局
        topBar.style.justifyContent='space-between';
        btnMin.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="11" width="16" height="2"/></svg>'; // 最小化图标
        btnMin.title = t.input_toolbar_min; // 使用I18N翻译

        // maximize or normal
        if (this.inputPanelConfig.maximized) {
          const margin = 20;
          panel.style.left = margin+'px';
          panel.style.top  = margin+'px';
          panel.style.width  = (window.innerWidth - margin*2)+'px';
          panel.style.height = (window.innerHeight- margin*2)+'px';
          btnMax.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="8" y="15" width="8" height="2"/><rect x="4" y="7" width="16" height="8" fill="none" stroke="currentColor" stroke-width="2"/></svg>'; // 恢复图标(空心)
          btnMax.title = t.input_toolbar_restore; // 使用I18N翻译
        } else {
          panel.style.left = this.inputPanelConfig.x+'px';
          panel.style.top  = this.inputPanelConfig.y+'px';
          panel.style.width = this.inputPanelConfig.w+'px';
          panel.style.height = this.inputPanelConfig.h+'px';
          btnMax.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"/></svg>'; // 最大化图标(空心)
          btnMax.title = t.input_toolbar_max; // 使用I18N翻译
        }
      }
    };

    // --- handlers ---
    fontDec.addEventListener('click', ()=>{
      this.inputPanelConfig.fontSize = Math.max(10, this.inputPanelConfig.fontSize-1);
      refreshTextStyle();
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({inputPanelFontSize:this.inputPanelConfig.fontSize});
      }
    });
    fontInc.addEventListener('click', ()=>{
      this.inputPanelConfig.fontSize = Math.min(48, this.inputPanelConfig.fontSize+1);
      refreshTextStyle();
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({inputPanelFontSize:this.inputPanelConfig.fontSize});
      }
    });
    lineDec.addEventListener('click', ()=>{
      this.inputPanelConfig.lineHeight = Math.max(1.0, this.inputPanelConfig.lineHeight-0.1);
      refreshTextStyle();
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({inputPanelLineHeight:this.inputPanelConfig.lineHeight});
      }
    });
    lineInc.addEventListener('click', ()=>{
      this.inputPanelConfig.lineHeight = Math.min(3.0, this.inputPanelConfig.lineHeight+0.1);
      refreshTextStyle();
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({inputPanelLineHeight:this.inputPanelConfig.lineHeight});
      }
    });
    textColorInput.addEventListener('input', ()=>{
      this.inputPanelConfig.textColor = textColorInput.value;
      refreshTextStyle();
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({inputPanelTextColor:this.inputPanelConfig.textColor});
      }
    });
    bgColorInput.addEventListener('input', ()=>{
      this.inputPanelConfig.bgColor = bgColorInput.value;
      refreshTextStyle();
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({inputPanelBgColor:this.inputPanelConfig.bgColor});
      }
    });

    // dblclick read from caret position
    // dblclick: 从光标位置开始逐段朗读
    textDisplay.addEventListener('dblclick', ()=>{
      // Get the current cursor position in the text display
      const selection = window.getSelection();
      let currentParagraphIndex = 0;
      
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const currentNode = range.startContainer;
        
        // Find the paragraph element containing the cursor
        let paragraphElement = currentNode;
        while (paragraphElement && paragraphElement !== textDisplay) {
          if (paragraphElement.classList && paragraphElement.classList.contains('tts-input-paragraph')) {
            break;
          }
          paragraphElement = paragraphElement.parentNode;
        }
        
        if (paragraphElement && paragraphElement.classList.contains('tts-input-paragraph')) {
          currentParagraphIndex = parseInt(paragraphElement.getAttribute('data-paragraph-index'));
        }
      }
      
      // Get all paragraphs
      const paragraphs = textDisplay.querySelectorAll('.tts-input-paragraph');
      if (paragraphs.length === 0) return;
      
      // Store the paragraphs for reading
      this.inputPanelParagraphs = Array.from(paragraphs).map(p => p.textContent);
      this.inputPanelCurrentIndex = currentParagraphIndex;
      
      // Clear any existing highlights
      this.clearInputPanelHighlight();
      
      // Start reading from the current paragraph
      this.readInputPanelParagraph(currentParagraphIndex);
    });
    
    pasteBtn.addEventListener('click', async ()=>{
      try {
        const clip = await navigator.clipboard.readText();
        if (this.inputPanelEditor && typeof this.inputPanelEditor.setText === 'function') {
          this.inputPanelEditor.setText(clip || "");
        } else {
          console.log('Content.js: inputPanelEditor.setText is not available in pasteBtn click handler');
        }
        if (clip && clip.trim()){
          this.clearInputPanelHighlight();
          this.speech.cancel();
          
          // Get all paragraphs and start reading from the first
          const paragraphs = textDisplay.querySelectorAll('.tts-input-paragraph');
          if (paragraphs.length > 0) {
            this.inputPanelParagraphs = Array.from(paragraphs).map(p => p.textContent);
            this.inputPanelCurrentIndex = 0;
            this.readInputPanelParagraph(0);
          }
        }
      } catch (e) {}
    });

    clearBtn.addEventListener('click', ()=>{
      // 设置全局用户操作标志，防止自动同步覆盖
      window.isUserAction = true;
      
      if (this.inputPanelEditor && typeof this.inputPanelEditor.setText === 'function') {
        this.inputPanelEditor.setText("");
        // 不立即调用syncRawText()，而是手动同步到存储，避免触发自动同步
        const raw = "";
        const h = this.simpleHash(raw);
        this.lastTextHash = h;
        
        // 手动同步到存储，但不触发自动同步
        try {
          if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
            chrome.storage.local.set({'__ip13p_raw': raw, '__ip13p_hash': h}, () => {
              if (chrome.runtime.lastError) {
                // 如果是上下文失效错误，不再尝试
                if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                  console.log('Content.js: Extension context invalidated during clear action, using localStorage only');
                  // 如果chrome.storage失败，尝试使用localStorage
                  try {
                    localStorage.setItem('__ip13p_raw', raw);
                    localStorage.setItem('__ip13p_hash', h);
                    console.log('Content.js: Clear action synced to localStorage (fallback)');
                  } catch (le) {
                    console.log('Content.js: Failed to sync to localStorage:', le);
                  }
                  return;
                }
                console.log('Content.js: Chrome storage error:', chrome.runtime.lastError);
                // 如果chrome.storage失败，尝试使用localStorage
                try {
                  localStorage.setItem('__ip13p_raw', raw);
                  localStorage.setItem('__ip13p_hash', h);
                  console.log('Content.js: Clear action synced to localStorage (fallback)');
                } catch (le) {
                  console.log('Content.js: Failed to sync to localStorage:', le);
                }
              } else {
                console.log('Content.js: Clear action synced to chrome.storage');
                // 同时保存到localStorage作为备份，确保跨页面共享
                try {
                  localStorage.setItem('__ip13p_raw', raw);
                  localStorage.setItem('__ip13p_hash', h);
                  console.log('Content.js: Clear action also synced to localStorage for cross-page sharing');
                } catch (le) {
                  console.log('Content.js: Failed to backup to localStorage:', le);
                }
              }
            });
          } else {
            localStorage.setItem('__ip13p_raw', raw);
            localStorage.setItem('__ip13p_hash', h);
            console.log('Content.js: Clear action synced to localStorage');
          }
        } catch (e) {
          console.log('Content.js: Failed to save clear action:', e);
        }
      } else {
        console.log('Content.js: inputPanelEditor.setText is not available in clearBtn click handler');
      }
      
      // 延迟重置用户操作标志，给同步操作时间完成
      setTimeout(() => {
        window.isUserAction = false;
      }, 2000); // 增加延迟时间到2秒，确保同步完成
    });

    readBtn.addEventListener('click', ()=>{
      const txt = this.inputPanelEditor.getText() || "";
      if (txt.trim()) {
        this.clearInputPanelHighlight();
        this.speech.cancel();
        
        // Get all paragraphs and start reading from the first
        const paragraphs = textDisplay.querySelectorAll('.tts-input-paragraph');
        if (paragraphs.length > 0) {
          this.inputPanelParagraphs = Array.from(paragraphs).map(p => p.textContent);
          this.inputPanelCurrentIndex = 0;
          this.readInputPanelParagraph(0);
        }
      }
    });

    // 暂停按钮事件处理
    pauseBtn.addEventListener('click', ()=>{
      if (this.state === 'reading') {
        this.pause();
      } else if (this.state === 'paused') {
        this.resume();
      }
    });

    // 停止按钮事件处理
    stopBtn.addEventListener('click', ()=>{
      this.stop();
    });

    // 上一个按钮事件处理
    prevBtn.addEventListener('click', ()=>{
      if (this.inputPanelParagraphs && this.inputPanelCurrentIndex > 0) {
        this.speech.cancel();
        this.inputPanelCurrentIndex--;
        this.readInputPanelParagraph(this.inputPanelCurrentIndex);
      }
    });

    // 下一个按钮事件处理
    nextBtn.addEventListener('click', ()=>{
      if (this.inputPanelParagraphs && this.inputPanelCurrentIndex < this.inputPanelParagraphs.length - 1) {
        this.speech.cancel();
        this.inputPanelCurrentIndex++;
        this.readInputPanelParagraph(this.inputPanelCurrentIndex);
      }
    });

    // open file / encoding logic
    function decodeBuffer(buf, enc){
      try{
        if(enc==='auto'){
          return new TextDecoder('utf-8').decode(buf);
        }
        return new TextDecoder(enc).decode(buf);
      }catch(e){
        try{
          return new TextDecoder('utf-8').decode(buf);
        }catch(e2){
          return "[无法用该编码解码]";
        }
      }
    }

    openBtn.addEventListener('click', ()=>{
      fileInput.click();
    });
    fileInput.addEventListener('change', async ()=>{
      if (!fileInput.files || !fileInput.files[0]) return;
      const f = fileInput.files[0];
      try {
        const buf = await f.arrayBuffer();
        lastFileBuffer = buf;
        const txt = decodeBuffer(buf, encSelect.value);
        if (this.inputPanelEditor && typeof this.inputPanelEditor.setText === 'function') {
          this.inputPanelEditor.setText(txt);
        } else {
          console.log('Content.js: inputPanelEditor.setText is not available in fileInput change handler');
        }
      } catch(e){
        if (this.inputPanelEditor && typeof this.inputPanelEditor.setText === 'function') {
          this.inputPanelEditor.setText("[Cannot directly read text content from this file]");
        } else {
          console.log('Content.js: inputPanelEditor.setText is not available in fileInput change handler (error case)');
        }
      }
    });

    encSelect.addEventListener('change', ()=>{
      self.inputPanelConfig.encoding = encSelect.value;
      // 添加扩展上下文检查
      try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({inputPanelEncoding: self.inputPanelConfig.encoding}, () => {
            if (chrome.runtime.lastError) {
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('Content.js: Extension context invalidated during encoding change');
                return;
              }
              console.log('Content.js: Chrome storage error during encoding change:', chrome.runtime.lastError);
            }
          });
        } else {
          console.log('Content.js: Chrome extension context not available during encoding change');
        }
      } catch (e) {
        console.log('Content.js: Error during encoding change:', e);
      }
      if(lastFileBuffer){
        const txt = decodeBuffer(lastFileBuffer, encSelect.value);
        if (this.inputPanelEditor && typeof this.inputPanelEditor.setText === 'function') {
          this.inputPanelEditor.setText(txt);
        } else {
          console.log('Content.js: inputPanelEditor.setText is not available in encSelect change handler');
        }
      }
    });

    // window controls
    btnMin.addEventListener('click', ()=>{
      this.inputPanelConfig.minimized = !this.inputPanelConfig.minimized;
      // 添加扩展上下文检查
      try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({inputPanelMinimized:this.inputPanelConfig.minimized}, () => {
            if (chrome.runtime.lastError) {
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('Content.js: Extension context invalidated during minimize action');
                return;
              }
              console.log('Content.js: Chrome storage error during minimize action:', chrome.runtime.lastError);
            }
          });
        } else {
          console.log('Content.js: Chrome extension context not available during minimize action');
        }
      } catch (e) {
        console.log('Content.js: Error during minimize action:', e);
      }
      doUpdateLayout();
    });

    btnMax.addEventListener('click', ()=>{
      this.inputPanelConfig.maximized = !this.inputPanelConfig.maximized;
      // 添加扩展上下文检查
      try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({inputPanelMaximized:this.inputPanelConfig.maximized}, () => {
            if (chrome.runtime.lastError) {
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('Content.js: Extension context invalidated during maximize action');
                return;
              }
              console.log('Content.js: Chrome storage error during maximize action:', chrome.runtime.lastError);
            }
          });
        } else {
          console.log('Content.js: Chrome extension context not available during maximize action');
        }
      } catch (e) {
        console.log('Content.js: Error during maximize action:', e);
      }
      doUpdateLayout();
    });

    btnClose.addEventListener('click', ()=>{
      panel.style.display='none';
      this.inputPanelConfig.visible = false;
      // 添加扩展上下文检查
      try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({inputPanelVisible:false}, () => {
            if (chrome.runtime.lastError) {
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('Content.js: Extension context invalidated during close action');
                return;
              }
              console.log('Content.js: Chrome storage error during close action:', chrome.runtime.lastError);
            }
          });
        } else {
          console.log('Content.js: Chrome extension context not available during close action');
        }
      } catch (e) {
        console.log('Content.js: Error during close action:', e);
      }
    });

    // first render
    refreshTextStyle();
    doUpdateLayout();

    return panel;
  }


  showInputPanel(){
    const p = this.ensureInputPanel();
    p.style.display='flex';
    this.inputPanelConfig.visible = true;
    // 添加扩展上下文检查
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({inputPanelVisible:true}, () => {
          if (chrome.runtime.lastError) {
            if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
              console.log('Content.js: Extension context invalidated during show input panel');
              return;
            }
            console.log('Content.js: Chrome storage error during show input panel:', chrome.runtime.lastError);
          }
        });
      } else {
        console.log('Content.js: Chrome extension context not available during show input panel');
      }
    } catch (e) {
      console.log('Content.js: Error during show input panel:', e);
    }
    if (this.applyInputTheme) this.applyInputTheme();
    
    // 由于面板使用fixed定位，不需要跟随页面滚动，移除滚动事件监听器
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener);
      this.scrollListener = null;
    }
    
    // 在打开面板时同步记忆点一次
    setTimeout(() => {
      if (this.inputPanelEditor) {
        // 初始化lastTextHash，避免不必要的同步
        if (!this.lastTextHash) {
          const currentText = this.inputPanelEditor.getText() || '';
          this.lastTextHash = this.simpleHash(currentText);
          console.log('Content.js: Initialized lastTextHash in showInputPanel:', this.lastTextHash);
        }
        
        // 仅在打开面板时同步一次记忆点
        this.syncRawText();
        // 设置跨页面文本同步（但不设置定期同步定时器）
        this.setupCrossPageTextSyncOnce();
      }
    }, 500);
  }

  hideInputPanel(){
    const p = document.getElementById('tts-input-panel');
    if (p) {
      p.style.display='none';
      this.inputPanelConfig.visible = false;
      // 添加扩展上下文检查
      try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({inputPanelVisible:false}, () => {
            if (chrome.runtime.lastError) {
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('Content.js: Extension context invalidated during hide input panel');
                return;
              }
              console.log('Content.js: Chrome storage error during hide input panel:', chrome.runtime.lastError);
            }
          });
        } else {
          console.log('Content.js: Chrome extension context not available during hide input panel');
        }
      } catch (e) {
        console.log('Content.js: Error during hide input panel:', e);
      }
      // 清除调整大小手柄
      this.clearIpPanelResizers();
    }
  }

  // 设置输入面板拖动功能
  setupIpPanelDrag(panel) {
    const titleBar = panel.querySelector('#ip13p-title');
    if (!titleBar) return;
    
    let isDragging = false;
    let startX, startY, initialLeft, initialTop;
    let isTransparent = false;
    let originalOpacity = 1;
    
    titleBar.style.cursor = 'move';
    
    // 双击切换透明度
    titleBar.addEventListener('dblclick', (e) => {
      // 检查点击是否在按钮上，如果是则不切换透明度
      if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT' || e.target.tagName === 'LABEL') {
        return;
      }
      
      isTransparent = !isTransparent;
      panel.style.opacity = isTransparent ? 0.5 : originalOpacity;
      
      // 保存面板状态
      this.savePanelState();
    });
    
    titleBar.addEventListener('mousedown', (e) => {
      // 检查点击是否在按钮上，如果是则不启动拖动
      if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT' || e.target.tagName === 'LABEL') {
        return;
      }
      
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      initialLeft = panel.offsetLeft;
      initialTop = panel.offsetTop;
      
      e.preventDefault();
    });
    
    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      
      panel.style.left = `${initialLeft + deltaX}px`;
      panel.style.top = `${initialTop + deltaY}px`;
    });
    
    document.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        // 保存面板状态
        this.savePanelState();
      }
    });
  }
  
  // 设置输入面板调整大小功能
  setupIpPanelResize(panel) {
    // 存储调整大小手柄的引用，以便后续可以移除它们
    if (!this.ipPanelResizers) {
      this.ipPanelResizers = [];
    }
    
    // 清除之前的手柄
    this.clearIpPanelResizers();
    
    // 创建调整大小的手柄
    const resizers = ['right', 'bottom', 'corner', 'top', 'left'];
    
    // 全局变量，用于跟踪当前正在进行的调整大小操作
    let currentResizer = null;
    let isResizing = false;
    let startX, startY, startWidth, startHeight;
    let initialLeft, initialTop;
    
    resizers.forEach(type => {
      const resizer = document.createElement('div');
      resizer.className = `ip-panel-resizer ip-panel-resizer-${type}`;
      resizer.dataset.panelId = panel.id;
      resizer.dataset.type = type;
      
      // 设置初始样式
      resizer.style.display = 'block'; // 显示手柄
      
      // 将手柄添加到panel而不是document.body，这样它们相对于面板定位
      panel.appendChild(resizer);
      this.ipPanelResizers.push(resizer);
      
      // 添加调整大小事件
      resizer.addEventListener('mousedown', (e) => {
        isResizing = true;
        currentResizer = type;
        startX = e.clientX;
        startY = e.clientY;
        startWidth = parseInt(document.defaultView.getComputedStyle(panel).width, 10);
        startHeight = parseInt(document.defaultView.getComputedStyle(panel).height, 10);
        initialLeft = parseInt(panel.style.left || 0, 10);
        initialTop = parseInt(panel.style.top || 0, 10);
        
        e.preventDefault();
        e.stopPropagation(); // 阻止事件冒泡
      });
    });
    
    // 全局的mousemove和mouseup事件处理器
    document.addEventListener('mousemove', (e) => {
      if (!isResizing || !currentResizer) return;
      
      if (currentResizer === 'right') {
        const width = startWidth + e.clientX - startX;
        if (width > 300) { // 最小宽度
          panel.style.width = `${width}px`;
        }
      } else if (currentResizer === 'bottom') {
        const height = startHeight + e.clientY - startY;
        if (height > 200) { // 最小高度
          panel.style.height = `${height}px`;
        }
      } else if (currentResizer === 'corner') {
        const width = startWidth + e.clientX - startX;
        const height = startHeight + e.clientY - startY;
        if (width > 300) { // 最小宽度
          panel.style.width = `${width}px`;
        }
        if (height > 200) { // 最小高度
          panel.style.height = `${height}px`;
        }
      } else if (currentResizer === 'top') {
        const height = startHeight - (e.clientY - startY);
        const deltaY = e.clientY - startY;
        if (height > 200) { // 最小高度
          panel.style.height = `${height}px`;
          panel.style.top = `${initialTop + deltaY}px`;
        }
      } else if (currentResizer === 'left') {
        const width = startWidth - (e.clientX - startX);
        const deltaX = e.clientX - startX;
        if (width > 300) { // 最小宽度
          panel.style.width = `${width}px`;
          panel.style.left = `${initialLeft + deltaX}px`;
        }
      }
      
      // 强制更新编辑器区域的大小
      this.updateEditorSize(panel);
    });
    
    document.addEventListener('mouseup', () => {
      if (isResizing) {
        isResizing = false;
        currentResizer = null;
        // 保存面板状态
        this.savePanelState();
      }
    });
    
    // 当面板显示/隐藏时，显示/隐藏调整大小手柄
    const updateResizerPosition = () => {
      const display = panel.style.display;
      const isVisible = display !== 'none' && display !== '';
      
      this.ipPanelResizers.forEach(resizer => {
        if (resizer.dataset.panelId !== panel.id) return;
        
        const type = resizer.dataset.type;
        
        if (isVisible) {
          resizer.style.display = 'block';
        } else {
          resizer.style.display = 'none';
        }
      });
    };
    
    // 监听面板的显示/隐藏状态变化
    const observer = new MutationObserver(updateResizerPosition);
    observer.observe(panel, { attributes: true, attributeFilter: ['style'] });
    
    // 初始更新
    updateResizerPosition();
  }
  
  clearIpPanelResizers() {
    if (!this.ipPanelResizers) return;
    
    // 移除所有调整大小手柄
    this.ipPanelResizers.forEach(resizer => {
      if (resizer.parentNode) {
        resizer.parentNode.removeChild(resizer);
      }
    });
    
    // 清空数组
    this.ipPanelResizers = [];
    
    // 清除定时器
    if (this.ipPanelResizeInterval) {
      clearInterval(this.ipPanelResizeInterval);
      this.ipPanelResizeInterval = null;
    }
  }

  // 更新编辑器区域大小的函数
  updateEditorSize(panel) {
    const editorWrap = panel.querySelector('.ip13p-editorwrap');
    const textArea = panel.querySelector('#ip13p-text');
    
    if (editorWrap && textArea) {
      // 获取面板的当前计算样式
      const panelStyle = window.getComputedStyle(panel);
      const panelHeight = parseInt(panelStyle.height, 10);
      const panelWidth = parseInt(panelStyle.width, 10);
      
      // 计算标题栏和工具栏的高度
      const titleBar = panel.querySelector('.ip13p-titlebar');
      const toolBar = panel.querySelector('.ip13p-toolbar');
      const titleBarHeight = titleBar ? titleBar.offsetHeight : 0;
      const toolBarHeight = toolBar ? toolBar.offsetHeight : 0;
      
      // 计算编辑器区域的可用高度
      const availableHeight = panelHeight - titleBarHeight - toolBarHeight - 20; // 20px for padding
      
      // 直接设置编辑器区域的大小
      editorWrap.style.height = `${availableHeight}px`;
      textArea.style.height = `${availableHeight - 20}px`; // 20px for padding
      textArea.style.width = `${panelWidth - 40}px`; // 40px for padding and border
      
      // 触发重排
      editorWrap.offsetHeight;
    }
  }

  async loadIpPanelContent() {
    try {
      // 获取ip_panel.html的内容
      const response = await fetch(chrome.runtime.getURL('ip_panel.html'));
      const htmlContent = await response.text();
      
      // 创建一个新的div元素来包含ip_panel.html的内容
      const panel = document.createElement('div');
      panel.id = 'tts-ip-panel';
      // 不使用ip13p-window类，避免CSS冲突
      // panel.className = 'ip13p-window'; 
      
      // 尝试从本地存储恢复面板位置和大小
      const savedPosition = await this.restorePanelState();
      
      // 设置内联样式，确保在标签页中正确显示
      panel.style.position = 'fixed'; // 使用fixed定位，使面板固定在视口位置
      panel.style.left = savedPosition.x + 'px';
      panel.style.top = savedPosition.y + 'px';
      panel.style.width = savedPosition.width + 'px';
      panel.style.height = savedPosition.height + 'px';
      panel.style.minWidth = '520px';
      panel.style.minHeight = '360px';
      panel.style.background = '#0b1220';
      panel.style.border = '1px solid #334155';
      panel.style.borderRadius = '12px';
      panel.style.color = '#e5e7eb';
      panel.style.display = 'flex';
      panel.style.flexDirection = 'column';
      panel.style.overflow = 'visible';
      panel.style.zIndex = '2147483646';
      panel.style.display = 'none';
      
      // 如果保存了透明度，则应用
      if (savedPosition.opacity !== undefined) {
        panel.style.opacity = savedPosition.opacity;
      }
      
      // 从ip_panel.html中提取body内容，不包括body标签本身
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, 'text/html');
      const bodyContent = doc.body.innerHTML;
      
      // 设置HTML内容
      panel.innerHTML = bodyContent;
      
      // 添加到页面
      document.body.appendChild(panel);
      
      // 加载ip_panel.css
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = chrome.runtime.getURL('ip_panel.css');
      document.head.appendChild(link);
      
      // 加载ip_panel.js
      const script = document.createElement('script');
      script.src = chrome.runtime.getURL('ip_panel.js');
      document.body.appendChild(script);
      
      // 等待脚本加载完成后，触发语言切换
      script.onload = async () => {
        // 触发语言切换事件，确保面板显示正确的语言
        const event = new CustomEvent('languageChange', { detail: { lang: this.config.lang } });
        panel.dispatchEvent(event);
        
        // 尝试恢复阅读状态
        await this.restoreReadingState();
        
        // 调用恢复语音设置函数（函数内部已有延迟逻辑）
        this.restoreVoiceSettings();
      };
      
      // 添加拖动功能
      this.setupIpPanelDrag(panel);
      
      // 添加调整大小功能
      this.setupIpPanelResize(panel);
      
      // 存储对编辑器元素的引用
      this.inputPanelEditor = panel.querySelector('#ip13p-text');
      
      // 为DOM元素添加编辑器方法
      if (this.inputPanelEditor) {
        this.inputPanelEditor.getText = () => this.inputPanelEditor.value;
        this.inputPanelEditor.setText = (text) => {
          this.inputPanelEditor.value = text;
          // 触发input事件以同步到显示区域
          const event = new Event('input', { bubbles: true });
          this.inputPanelEditor.dispatchEvent(event);
        };
      }
      
      // 初始化编辑器大小
      setTimeout(() => {
        this.updateEditorSize(panel);
      }, 100);
      
      // 延迟恢复文本内容，确保面板完全加载
      setTimeout(() => {
        this.restoreTextFromStorage();
        
        // 初始化lastTextHash，避免不必要的同步
        if (this.inputPanelEditor && !this.lastTextHash) {
          const currentText = this.inputPanelEditor.getText() || '';
          this.lastTextHash = this.simpleHash(currentText);
          console.log('Content.js: Initialized lastTextHash:', this.lastTextHash);
        }
        
        // 延迟初始化，确保在restoreText执行后再执行，与ip_panel.js保持一致
        setTimeout(() => {
          console.log('Content.js: Initializing text saving system');
          // 仅在打开面板时同步一次记忆点
          this.syncRawText();
          // 设置跨页面文本同步（但不设置定期同步定时器）
          this.setupCrossPageTextSyncOnce();
        }, 1300); // 200ms + 1300ms = 1500ms，与ip_panel.js保持一致
      }, 200);
      
      this.inputPanel = panel;
      return panel;
    } catch (error) {
      console.error('Error loading ip_panel.html:', error);
      return null;
    }
  }

  toggleInputPanel(){
    // 总是移除旧的输入面板，确保只显示新的浮动面板
    const oldPanel = document.getElementById('tts-input-panel');
    if (oldPanel) {
      oldPanel.remove();
      // 重置inputPanel引用，确保重新创建面板
      this.inputPanel = null;
    }
    
    if (!this.inputPanel) {
      // 如果输入面板不存在，尝试加载ip_panel.html内容
      this.loadIpPanelContent().then(panel => {
        if (panel) {
          panel.style.display = 'block';
          this.inputPanelConfig.visible = true;
          if (chrome.runtime && chrome.runtime.id) {
            chrome.storage.local.set({inputPanelVisible:true});
          }
        }
      });
    } else {
      // 如果输入面板已存在，切换其显示状态
      const isVisibleNow = (this.inputPanel.style.display !== 'none' && this.inputPanel.style.display !== '');
      if (!isVisibleNow){
        this.inputPanel.style.display = 'block';
        this.inputPanelConfig.visible = true;
        if (chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({inputPanelVisible:true});
        }
        // 重新设置调整大小功能，确保手柄正确显示
        this.setupIpPanelResize(this.inputPanel);
        
        // 延迟恢复文本内容，确保面板完全加载
        setTimeout(() => {
          this.restoreTextFromStorage();
          
          // 初始化lastTextHash，避免不必要的同步
          if (this.inputPanelEditor && !this.lastTextHash) {
            const currentText = this.inputPanelEditor.getText() || '';
            this.lastTextHash = this.simpleHash(currentText);
            console.log('Content.js: Initialized lastTextHash:', this.lastTextHash);
          }
          
          // 延迟初始化，确保在restoreText执行后再执行，与ip_panel.js保持一致
          setTimeout(() => {
            console.log('Content.js: Initializing text saving system for toggled panel');
            // 仅在打开面板时同步一次记忆点
            this.syncRawText();
            // 设置跨页面文本同步（但不设置定期同步定时器）
            this.setupCrossPageTextSyncOnce();
          }, 1300); // 100ms + 1300ms = 1400ms，接近ip_panel.js的1500ms
        }, 100);
      } else {
        this.inputPanel.style.display = 'none';
        this.inputPanelConfig.visible = false;
        if (chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({inputPanelVisible:false});
        }
        // 清除调整大小手柄
        this.clearIpPanelResizers();
      }
    }
  }

  // Clear highlight in input panel
  clearInputPanelHighlight(){
    if(!this.inputPanel || !this.inputPanelEditor) return;
    const paragraphs = document.querySelectorAll('.tts-input-paragraph');
    paragraphs.forEach(p => {
      p.style.backgroundColor = '';
    });
  }

  // Read a specific paragraph in the input panel
  readInputPanelParagraph(index){
    if(!this.inputPanelParagraphs || index < 0 || index >= this.inputPanelParagraphs.length) {
      this.state = 'stopped';
      this.updateStatusByKey('status_stopped');
      this.clearInputPanelHighlight();
      return;
    }

    const text = this.inputPanelParagraphs[index];
    if(!text || !text.trim()) {
      // Skip empty paragraphs and move to the next
      this.inputPanelCurrentIndex = index + 1;
      this.readInputPanelParagraph(this.inputPanelCurrentIndex);
      return;
    }

    // Highlight the current paragraph
    if(this.inputPanelEditor) {
      this.inputPanelEditor.highlightParagraph(index);
    }

    // Speak the text
    this.speakInputPanelText(text, index);
  }

  // Speak text for input panel with custom onend handler
  speakInputPanelText(txt, paragraphIndex){
    const attemptedLen = (txt||"").length;

    // Pick voice
    const v = this.getAppropriateVoice(txt);
    const chosenVoiceName = v ? (v.name||'unnamed')
      : (this.config.defaultVoice || this.config.chineseVoice || this.config.englishVoice || 'none');

    if(!this.config.masterEnabled){
      this.logEvent('speakInputPanelText-blocked',{
        reason:'masterDisabled',
        chars:attemptedLen,
        voice:chosenVoiceName
      });
      return;
    }

    // 保存当前阅读状态到本地存储
    this.saveReadingState();

    const utter = new SpeechSynthesisUtterance(txt);
    if(v) utter.voice = v;
    utter.rate   = this.getRateForVoice(v);
    utter.pitch  = this.config.pitch;
    utter.volume = this.config.volume;

    const guessInfo = this.detectLanguageSimple(txt);
    const voiceNameForUI = v ? (v.name||'?')
      : (this.config.defaultVoice || this.config.chineseVoice || this.config.englishVoice || '?');

    this.config.uiCurrentLang  = guessInfo.type || '?';
    this.config.uiCurrentVoice = voiceNameForUI   || '?';

    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({
        uiCurrentLang: this.config.uiCurrentLang,
        uiCurrentVoice: this.config.uiCurrentVoice
      });
    }

    this.refreshLangVoiceStatus();

    clearTimeout(this.voiceTimeoutTimer);
    this.voiceTimeoutTimer = setTimeout(()=>{
      if(this.state==='playing'){
        this.showVoiceTimeoutWarning();
        this.logEvent('voiceTimeoutWarning',{});
      }
    },10000);

    // Pre-start log
    this.logEvent('speakInputPanelText-start',{
      chars:attemptedLen,
      voice:chosenVoiceName,
      rate:utter.rate,
      pitch:utter.pitch,
      volume:utter.volume,
      paragraphIndex
    });

    utter.onstart = ()=>{
      clearTimeout(this.voiceTimeoutTimer);
      this.state='playing';
      this.updateStatusByKey('status_playing');
      this.hideVoiceTimeoutWarning();
      this.showFloat();
      this.checkNetworkStatus();
      this.handleDisplayStrategyChange();
      this.logEvent('inputPanel-utter-onstart',{});
      
      // 保存阅读状态
      this.saveReadingState();
    };
    
    utter.onpause = ()=>{
      this.state='paused';
      this.updateStatusByKey('status_paused');
      this.handleDisplayStrategyChange();
      this.checkNetworkStatus();
      this.logEvent('inputPanel-utter-onpause',{});
      
      // 保存阅读状态
      this.saveReadingState();
    };
    
    utter.onresume = ()=>{
      this.state='playing';
      this.updateStatusByKey('status_playing');
      this.handleDisplayStrategyChange();
      this.checkNetworkStatus();
      this.logEvent('inputPanel-utter-onresume',{});
      
      // 保存阅读状态
      this.saveReadingState();
    };
    
    utter.onend = ()=>{
      clearTimeout(this.voiceTimeoutTimer);

      // Move to the next paragraph
      this.inputPanelCurrentIndex = paragraphIndex + 1;
      if(this.inputPanelCurrentIndex < this.inputPanelParagraphs.length) {
        this.logEvent('inputPanel-utter-onend-nextParagraph',{index:this.inputPanelCurrentIndex});
        this.readInputPanelParagraph(this.inputPanelCurrentIndex);
        
        // 保存阅读状态
        this.saveReadingState();
        return;
      }

      // Finished reading all paragraphs
      this.state='stopped';
      this.updateStatusByKey('status_stopped');
      this.clearInputPanelHighlight();
      this.hideAllWarnings();
      this.handleDisplayStrategyChange();
      this.logEvent('inputPanel-utter-onend-finished',{});
      
      // 保存阅读状态
      this.saveReadingState();
    };
    
    utter.onerror = (e)=>{
      clearTimeout(this.voiceTimeoutTimer);
      this.state='stopped';
      this.updateStatusByKey('status_error');
      this.handleDisplayStrategyChange();
      this.showVoiceTimeoutWarning();
      this.checkNetworkStatus();
      this.logEvent('inputPanel-utter-onerror',{
        message:String(e && (e.error||e.message) || e),
        voice:chosenVoiceName
      });
      
      // 保存阅读状态
      this.saveReadingState();
    };

    try{
      this.speech.cancel();
      this.speech.speak(utter);
      this.showFloat();
    }catch(err){
      this.logEvent('inputPanel-speechSynthesis-exception',{message:String(err)});
    }
  }

  // 保存面板状态到本地存储
  savePanelState() {
    if (!this.inputPanel) return;
    
    try {
      const panelStyle = this.inputPanel.style;
      const panelState = {
        x: parseInt(panelStyle.left) || 24,
        y: parseInt(panelStyle.top) || 24,
        width: parseInt(panelStyle.width) || 720,
        height: parseInt(panelStyle.height) || 520,
        opacity: panelStyle.opacity || 1,
        timestamp: Date.now()
      };
      
      // 检查扩展上下文是否有效
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
        // 保存到本地存储
        chrome.storage.local.set({
          panelState: panelState
        });
        
        console.log('面板状态已保存:', panelState);
      } else {
        // 扩展上下文无效，使用localStorage作为备用方案
        try {
          localStorage.setItem('panelState', JSON.stringify(panelState));
          console.log('面板状态已保存到localStorage (扩展上下文无效):', panelState);
        } catch (e) {
          console.error('保存面板状态到localStorage失败:', e);
        }
      }
    } catch (error) {
      console.error('保存面板状态失败:', error);
    }
  }
  
  // 从本地存储恢复面板状态
  async restorePanelState() {
    try {
      let data = {};
      
      // 检查扩展上下文是否有效
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
        data = await chrome.storage.local.get(['panelState']);
      } else {
        // 扩展上下文无效，尝试从localStorage获取数据
        try {
          const panelStateStr = localStorage.getItem('panelState');
          if (panelStateStr) {
            data.panelState = JSON.parse(panelStateStr);
          }
          console.log('从localStorage恢复面板状态 (扩展上下文无效)');
        } catch (e) {
          console.error('从localStorage读取面板状态失败:', e);
        }
      }
      
      if (!data.panelState) {
        // 如果没有保存的状态，返回默认值
        return {
          x: 24,
          y: 24,
          width: 720,
          height: 520,
          opacity: 1
        };
      }
      
      const state = data.panelState;
      
      // 如果状态超过7天，则不恢复
      const oneWeek = 7 * 24 * 60 * 60 * 1000;
      if (Date.now() - state.timestamp > oneWeek) {
        console.log('面板状态已过期，使用默认值');
        return {
          x: 24,
          y: 24,
          width: 720,
          height: 520,
          opacity: 1
        };
      }
      
      console.log('面板状态已恢复:', state);
      return state;
    } catch (error) {
      console.error('恢复面板状态失败:', error);
      return {
        x: 24,
        y: 24,
        width: 720,
        height: 520,
        opacity: 1
      };
    }
  }
  
  // 清除面板状态
  clearPanelState() {
    // 检查扩展上下文是否有效
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.remove(['panelState']);
      console.log('面板状态已清除');
    } else {
      // 扩展上下文无效，使用localStorage作为备用方案
      try {
        localStorage.removeItem('panelState');
        console.log('面板状态已从localStorage清除 (扩展上下文无效)');
      } catch (e) {
        console.error('从localStorage清除面板状态失败:', e);
      }
    }
  }

  // 保存阅读状态到本地存储
  saveReadingState() {
    if (!this.inputPanelEditor) return;
    
    try {
      // 获取当前文本内容
      const currentText = this.inputPanelEditor.getText();
      
      // 获取当前阅读位置
      const currentIndex = this.inputPanelCurrentIndex || 0;
      
      // 获取当前面板状态
      const panelState = {
        text: currentText,
        currentIndex: currentIndex,
        state: this.state,
        timestamp: Date.now()
      };
      
      // 检查扩展上下文是否有效
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
        // 保存到本地存储
        chrome.storage.local.set({
          readingState: panelState
        });
        
        console.log('阅读状态已保存:', panelState);
      } else {
        // 扩展上下文无效，使用localStorage作为备用方案
        try {
          localStorage.setItem('readingState', JSON.stringify(panelState));
          console.log('阅读状态已保存到localStorage (扩展上下文无效):', panelState);
        } catch (e) {
          console.error('保存阅读状态到localStorage失败:', e);
        }
      }
    } catch (error) {
      console.error('保存阅读状态失败:', error);
    }
  }
  
  // 从本地存储恢复阅读状态
  async restoreReadingState() {
    try {
      let data = {};
      
      // 检查扩展上下文是否有效
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
        // 尝试从chrome.storage.local获取数据
        data = await chrome.storage.local.get(['readingState', 'ip13p_raw', '__ip13p_raw']);
      } else {
        // 扩展上下文无效，尝试从localStorage获取数据
        try {
          const readingStateStr = localStorage.getItem('readingState');
          const ip13pRaw = localStorage.getItem('ip13p_raw');
          const ip13pRawNew = localStorage.getItem('__ip13p_raw');
          
          if (readingStateStr) {
            data.readingState = JSON.parse(readingStateStr);
          }
          if (ip13pRaw) {
            data.ip13p_raw = ip13pRaw;
          }
          if (ip13pRawNew) {
            data.__ip13p_raw = ip13pRawNew;
          }
          
          console.log('从localStorage恢复阅读状态 (扩展上下文无效)');
        } catch (e) {
          console.error('从localStorage读取数据失败:', e);
        }
      }
      
      if (!data.readingState && !data.ip13p_raw && !data.__ip13p_raw) return;
      
      // 优先尝试从__ip13p_raw恢复文本内容（这是syncRaw函数使用的键）
      if (data.__ip13p_raw && this.inputPanelEditor && typeof this.inputPanelEditor.setText === 'function') {
        this.inputPanelEditor.setText(data.__ip13p_raw);
        // 更新lastTextHash以避免不必要的同步
        this.lastTextHash = this.simpleHash(data.__ip13p_raw);
        console.log('从__ip13p_raw恢复文本内容，hash:', this.lastTextHash);
      }
      // 如果__ip13p_raw不存在，尝试从ip13p_raw恢复
      else if (data.ip13p_raw && this.inputPanelEditor && typeof this.inputPanelEditor.setText === 'function') {
        this.inputPanelEditor.setText(data.ip13p_raw);
        // 更新lastTextHash以避免不必要的同步
        this.lastTextHash = this.simpleHash(data.ip13p_raw);
        console.log('从ip13p_raw恢复文本内容，hash:', this.lastTextHash);
      }
      
      // 如果有readingState，尝试恢复阅读位置
      if (data.readingState) {
        const state = data.readingState;
        
        // 如果状态超过24小时，则不恢复阅读位置
        const oneDay = 24 * 60 * 60 * 1000;
        if (Date.now() - state.timestamp > oneDay) {
          console.log('阅读状态已过期，不恢复阅读位置');
          return;
        }
        
        // 如果没有从__ip13p_raw或ip13p_raw恢复文本，则尝试从readingState恢复
        if (!data.__ip13p_raw && !data.ip13p_raw && this.inputPanelEditor && typeof this.inputPanelEditor.setText === 'function' && state.text) {
          this.inputPanelEditor.setText(state.text);
          // 更新lastTextHash以避免不必要的同步
          this.lastTextHash = this.simpleHash(state.text);
          console.log('从readingState恢复文本内容，hash:', this.lastTextHash);
        }
        
        // 恢复阅读位置
        if (state.currentIndex !== undefined) {
          this.inputPanelCurrentIndex = state.currentIndex;
        }
        
        console.log('阅读状态已恢复:', state);
      }
    } catch (error) {
      console.error('恢复阅读状态失败:', error);
    }
  }
  
  // 清除阅读状态
  clearReadingState() {
    // 检查扩展上下文是否有效
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.remove(['readingState']);
      console.log('阅读状态已清除');
    } else {
      // 扩展上下文无效，使用localStorage作为备用方案
      try {
        localStorage.removeItem('readingState');
        console.log('阅读状态已从localStorage清除 (扩展上下文无效)');
      } catch (e) {
        console.error('从localStorage清除阅读状态失败:', e);
      }
    }
  }

  // 文本同步函数，与ip_panel.js保持一致
  syncRawText() {
    // 如果是用户操作，不执行同步，避免覆盖用户输入
    if (window.isUserAction) {
      console.log('Content.js: User action detected, skipping sync');
      return;
    }
    
    if (!this.inputPanelEditor) return;
    
    const raw = this.inputPanelEditor.getText() || '';
    const h = this.simpleHash(raw);
    
    // 只有当文本内容发生变化时才进行同步
    if (h !== this.lastTextHash) {
      this.lastTextHash = h;
      console.log('Content.js: Text changed, syncing to storage with hash:', h);
      
      try {
        // 检查扩展上下文是否有效
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          // 优先使用chrome.storage.local，确保长期记忆功能正常工作
          chrome.storage.local.set({'__ip13p_raw': raw, '__ip13p_hash': h}, () => {
            if (chrome.runtime.lastError) {
              console.log('Content.js: Chrome storage error:', chrome.runtime.lastError);
              // 如果chrome.storage失败，尝试使用localStorage
              try {
                localStorage.setItem('__ip13p_raw', raw);
                localStorage.setItem('__ip13p_hash', h);
                console.log('Content.js: Text synced to localStorage (fallback) with hash:', h);
              } catch (le) {
                console.log('Content.js: Failed to sync to localStorage:', le);
              }
            } else {
              console.log('Content.js: Text synced to chrome.storage with hash:', h);
              // 同时保存到localStorage作为备份，确保跨页面共享
              try {
                localStorage.setItem('__ip13p_raw', raw);
                localStorage.setItem('__ip13p_hash', h);
                console.log('Content.js: Text also synced to localStorage for cross-page sharing');
              } catch (le) {
                console.log('Content.js: Failed to sync backup to localStorage:', le);
              }
            }
          });
        } else {
          // 扩展上下文无效，直接使用localStorage
          localStorage.setItem('__ip13p_raw', raw);
          localStorage.setItem('__ip13p_hash', h);
          console.log('Content.js: Text synced to localStorage (extension context invalid) with hash:', h);
        }
      } catch (e) {
        console.log('Content.js: Failed to save text:', e);
        // 如果chrome.storage失败，尝试使用localStorage
        try {
          localStorage.setItem('__ip13p_raw', raw);
          localStorage.setItem('__ip13p_hash', h);
          console.log('Content.js: Text synced to localStorage (fallback) with hash:', h);
        } catch (le) {
          console.log('Content.js: Failed to sync to localStorage:', le);
        }
      }
      // 记录日志，与ip_panel.js保持一致
      this.logEvent('raw', {len: raw.length, h});
    } else {
      console.log('Content.js: Text unchanged, no sync needed');
    }
  }
  
  // 简单哈希函数，与ip_panel.js保持一致
  simpleHash(str) {
    let x = 0;
    str = String(str || '');
    for (let i = 0; i < str.length; i++) {
      x = ((x << 5) - x + str.charCodeAt(i)) | 0;
    }
    return (x >>> 0).toString(16);
  }
  
  // 设置跨页面文本同步，但不设置定期同步定时器
  setupCrossPageTextSyncOnce() {
    // 监听localStorage变化，实现跨页面同步
    window.addEventListener('storage', (e) => {
      if ((e.key === '__ip13p_raw' || e.key === 'ip13p_raw') && e.newValue !== null && this.inputPanelEditor) {
        // 如果是用户操作，不覆盖用户输入
        if (window.isUserAction) {
          console.log('Content.js: User action detected, ignoring storage change');
          return;
        }
        
        // 检查输入面板是否打开，如果打开则不自动同步，避免覆盖用户输入
        const isPanelOpen = this.inputPanel && this.inputPanel.style.display !== 'none';
        
        if (isPanelOpen) {
          console.log('Content.js: Input panel is open, skipping automatic sync to avoid overwriting user input');
          return;
        }
        
        console.log('Content.js: Detected text change in another tab, updating current tab');
        const currentText = this.inputPanelEditor.getText();
        if (currentText !== e.newValue) {
          if (typeof this.inputPanelEditor.setText === 'function') {
            this.inputPanelEditor.setText(e.newValue);
            this.lastTextHash = this.simpleHash(e.newValue);
            
            // 同步到chrome.storage.local作为备份
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
              chrome.storage.local.set({'__ip13p_raw': e.newValue, '__ip13p_hash': this.lastTextHash}, () => {
                if (chrome.runtime.lastError) {
                  console.log('Content.js: Failed to sync to chrome.storage:', chrome.runtime.lastError);
                } else {
                  console.log('Content.js: Text synced to chrome.storage as backup');
                }
              });
            }
          } else {
            console.log('Content.js: inputPanelEditor.setText is not available in storage event handler');
          }
        }
      }
    });
    
    // 设置智能同步定时器，只在输入面板未打开时检查存储变化
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      // 智能同步函数：只在输入面板未打开时同步
      const smartSyncCheck = () => {
        // 检查输入面板是否打开，如果打开则跳过同步
        const isPanelOpen = this.inputPanel && this.inputPanel.style.display !== 'none';
        
        if (isPanelOpen) {
          console.log('Content.js: Input panel is open, skipping storage sync check to avoid overwriting user input');
          return;
        }
        
        // 如果是用户操作，不覆盖用户输入
        if (window.isUserAction) {
          console.log('Content.js: User action detected, skipping storage sync check');
          return;
        }
        
        // 检查扩展上下文是否有效
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.get(['__ip13p_raw', 'ip13p_raw', '__ip13p_hash'], (data) => {
            // 检查扩展上下文是否仍然有效
            if (chrome.runtime.lastError) {
              // 如果是上下文失效错误，不再尝试
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('Content.js: Extension context invalidated during storage get, stopping further attempts');
                return;
              }
              console.error('Content.js: Chrome storage error:', chrome.runtime.lastError);
              return;
            }
            
            // 检查两个可能的键
            const storageText = data.__ip13p_raw || data.ip13p_raw;
            if (storageText && this.inputPanelEditor) {
              const currentText = this.inputPanelEditor.getText();
              if (currentText !== storageText) {
                console.log('Content.js: Detected text change in chrome.storage, updating current tab');
                if (typeof this.inputPanelEditor.setText === 'function') {
                  this.inputPanelEditor.setText(storageText);
                  this.lastTextHash = data.__ip13p_hash || this.simpleHash(storageText);
                  
                  // 同步到localStorage
                  try {
                    localStorage.setItem('__ip13p_raw', storageText);
                    localStorage.setItem('__ip13p_hash', this.lastTextHash);
                    console.log('Content.js: Text synced to localStorage');
                  } catch (le) {
                    console.log('Content.js: Failed to sync to localStorage:', le);
                  }
                } else {
                  console.log('Content.js: inputPanelEditor.setText is not available in chrome.storage check');
                }
              }
            }
          });
        } else {
          console.log('Content.js: Extension context invalidated, skipping chrome.storage check');
          // 尝试从localStorage获取数据
          try {
            const raw = localStorage.getItem('__ip13p_raw');
            const hash = localStorage.getItem('__ip13p_hash');
            
            if (raw && this.inputPanelEditor) {
              const currentText = this.inputPanelEditor.getText();
              if (currentText !== raw) {
                console.log('Content.js: Detected text change in localStorage, updating current tab');
                if (typeof this.inputPanelEditor.setText === 'function') {
                  this.inputPanelEditor.setText(raw);
                  this.lastTextHash = hash || this.simpleHash(raw);
                  console.log('Content.js: Text updated from localStorage');
                }
              }
            }
          } catch (e) {
            console.error('Content.js: Error checking localStorage:', e);
          }
        }
      };
      
      // 执行一次初始检查
      smartSyncCheck();
      
      // 设置智能同步定时器，每5秒检查一次，但只在输入面板未打开时执行同步
      setInterval(smartSyncCheck, 5000);
      console.log('Content.js: Smart cross-page text sync set up with 5-second interval');
    }
  }

  // 设置跨页面文本同步，与ip_panel.js保持一致
  setupCrossPageTextSync() {
    // 监听localStorage变化，实现跨页面同步
    window.addEventListener('storage', (e) => {
      if ((e.key === '__ip13p_raw' || e.key === 'ip13p_raw') && e.newValue !== null && this.inputPanelEditor) {
        // 如果是用户操作，不覆盖用户输入
        if (window.isUserAction) {
          console.log('Content.js: User action detected, ignoring storage change');
          return;
        }
        
        console.log('Content.js: Detected text change in another tab, updating current tab');
        const currentText = this.inputPanelEditor.getText();
        if (currentText !== e.newValue) {
          if (typeof this.inputPanelEditor.setText === 'function') {
            this.inputPanelEditor.setText(e.newValue);
            this.lastTextHash = this.simpleHash(e.newValue);
            
            // 同步到chrome.storage.local作为备份
            if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
              chrome.storage.local.set({'__ip13p_raw': e.newValue, '__ip13p_hash': this.lastTextHash}, () => {
                if (chrome.runtime.lastError) {
                  console.log('Content.js: Failed to sync to chrome.storage:', chrome.runtime.lastError);
                } else {
                  console.log('Content.js: Text synced to chrome.storage as backup');
                }
              });
            }
          } else {
            console.log('Content.js: inputPanelEditor.setText is not available in storage event handler');
          }
        }
      }
    });
    
    // 不再设置定期检查的定时器，避免输入面板不停同步
    // setInterval(() => {
    //   // 如果是用户操作，不覆盖用户输入
    //   if (window.isUserAction) {
    //     return;
    //   }
    //   
    //   // 检查扩展上下文是否有效
    //   if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
    //     chrome.storage.local.get(['__ip13p_raw', 'ip13p_raw', '__ip13p_hash'], (data) => {
    //       // 检查扩展上下文是否仍然有效
    //       if (chrome.runtime.lastError) {
    //         // 如果是上下文失效错误，不再尝试
    //         if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
    //           console.log('Content.js: Extension context invalidated during storage get, stopping further attempts');
    //           return;
    //         }
    //         console.error('Content.js: Chrome storage error:', chrome.runtime.lastError);
    //         return;
    //       }
    //       
    //       // 检查两个可能的键
    //       const storageText = data.__ip13p_raw || data.ip13p_raw;
    //       if (storageText && this.inputPanelEditor) {
    //         const currentText = this.inputPanelEditor.getText();
    //         if (currentText !== storageText) {
    //           console.log('Content.js: Detected text change in chrome.storage, updating current tab');
    //           if (typeof this.inputPanelEditor.setText === 'function') {
    //             this.inputPanelEditor.setText(storageText);
    //             this.lastTextHash = data.__ip13p_hash || this.simpleHash(storageText);
    //             
    //             // 同步到localStorage
    //             try {
    //               localStorage.setItem('__ip13p_raw', storageText);
    //               localStorage.setItem('__ip13p_hash', this.lastTextHash);
    //               console.log('Content.js: Text synced to localStorage');
    //             } catch (le) {
    //               console.log('Content.js: Failed to sync to localStorage:', le);
    //             }
    //           } else {
    //             console.log('Content.js: inputPanelEditor.setText is not available in chrome.storage check');
    //           }
    //         }
    //       }
    //     });
    //   } else {
    //     console.log('Content.js: Extension context invalidated, skipping chrome.storage check');
    //     // 尝试从localStorage获取数据
    //     try {
    //       const raw = localStorage.getItem('__ip13p_raw');
    //       const hash = localStorage.getItem('__ip13p_hash');
    //       
    //       if (raw && this.inputPanelEditor) {
    //         const currentText = this.inputPanelEditor.getText();
    //         if (currentText !== raw) {
    //           console.log('Content.js: Detected text change in localStorage, updating current tab');
    //           if (typeof this.inputPanelEditor.setText === 'function') {
    //             this.inputPanelEditor.setText(raw);
    //             this.lastTextHash = hash || this.simpleHash(raw);
    //             console.log('Content.js: Text updated from localStorage');
    //           }
    //         }
    //       }
    //     } catch (e) {
    //       console.error('Content.js: Error checking localStorage:', e);
    //     }
    //   }
    // }, 2000); // 每2秒检查一次，与ip_panel.js保持一致
    
    // 仅在打开面板时同步一次记忆点，不再定期同步
    console.log('Content.js: Text sync setup completed, no periodic sync will be set up');
  }
  
  // 从存储中恢复文本
  restoreTextFromStorage() {
    // 检查inputPanelEditor是否存在
    if (!this.inputPanelEditor) {
      console.log('Content.js: inputPanelEditor not available, skipping text restore');
      return;
    }
    
    // 检查inputPanelEditor是否有setText方法
    if (typeof this.inputPanelEditor.setText !== 'function') {
      console.log('Content.js: inputPanelEditor.setText is not a function, skipping text restore');
      return;
    }
    
    console.log('Content.js: Starting text restoration process');
    try {
      // 优先从localStorage恢复，确保跨页面共享
      console.log('Content.js: Attempting to restore from localStorage first for cross-page sharing');
      const localSavedText = localStorage.getItem('__ip13p_raw') || localStorage.getItem('ip13p_raw');
      const localSavedHash = localStorage.getItem('__ip13p_hash');
      
      if (localSavedText) {
        this.inputPanelEditor.setText(localSavedText);
        console.log('Content.js: Text restored from localStorage, length:', localSavedText.length);
        // 确保哈希值正确同步
        if (localSavedHash) {
          this.lastTextHash = localSavedHash;
        } else {
          this.lastTextHash = this.simpleHash(localSavedText);
        }
        // 同步到chrome.storage.local作为备份
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({'__ip13p_raw': localSavedText, '__ip13p_hash': this.lastTextHash}, () => {
            if (chrome.runtime.lastError) {
              // 如果是上下文失效错误，不再尝试
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('Content.js: Extension context invalidated during storage set, stopping further attempts');
                return;
              }
              console.log('Content.js: Failed to sync to chrome.storage:', chrome.runtime.lastError);
            } else {
              console.log('Content.js: Text synced to chrome.storage as backup');
            }
          });
        }
        return; // 已从localStorage恢复，无需继续
      }
      
      // 如果localStorage中没有，尝试从chrome.storage.local恢复
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
        console.log('Content.js: Attempting to restore from chrome.storage.local');
        chrome.storage.local.get(['__ip13p_raw', 'ip13p_raw', '__ip13p_hash'], (data) => {
          if (chrome.runtime.lastError) {
            // 如果是上下文失效错误，不再尝试
            if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
              console.log('Content.js: Extension context invalidated during storage get, stopping further attempts');
              return;
            }
            console.error('Content.js: Chrome storage error:', chrome.runtime.lastError);
          } else {
            if (data.__ip13p_raw) {
              this.inputPanelEditor.setText(data.__ip13p_raw);
              console.log('Content.js: Text restored from __ip13p_raw, length:', data.__ip13p_raw.length);
              // 确保哈希值正确同步
              if (data.__ip13p_hash) {
                this.lastTextHash = data.__ip13p_hash;
              } else {
                this.lastTextHash = this.simpleHash(data.__ip13p_raw);
              }
              // 同时保存到localStorage，确保跨页面共享
              try {
                localStorage.setItem('__ip13p_raw', data.__ip13p_raw);
                localStorage.setItem('__ip13p_hash', this.lastTextHash);
                console.log('Content.js: Text also saved to localStorage for cross-page sharing');
              } catch (le) {
                console.log('Content.js: Failed to save to localStorage:', le);
              }
            } else if (data.ip13p_raw) {
              this.inputPanelEditor.setText(data.ip13p_raw);
              console.log('Content.js: Text restored from ip13p_raw, length:', data.ip13p_raw.length);
              // 确保哈希值正确同步
              this.lastTextHash = this.simpleHash(data.ip13p_raw);
              // 同时保存到localStorage，确保跨页面共享
              try {
                localStorage.setItem('__ip13p_raw', data.ip13p_raw);
                localStorage.setItem('__ip13p_hash', this.lastTextHash);
                console.log('Content.js: Text also saved to localStorage for cross-page sharing');
              } catch (le) {
                console.log('Content.js: Failed to save to localStorage:', le);
              }
            } else {
              console.log('Content.js: No saved text found in chrome.storage.local');
            }
          }
        });
      } else {
        console.log('Content.js: Chrome storage not available and no text found in localStorage');
      }
    } catch (e) {
      console.error('Content.js: Failed to restore text:', e);
      // 尝试从localStorage恢复
      try {
        const savedText = localStorage.getItem('__ip13p_raw') || localStorage.getItem('ip13p_raw');
        const savedHash = localStorage.getItem('__ip13p_hash');
        if (savedText && typeof this.inputPanelEditor.setText === 'function') {
          this.inputPanelEditor.setText(savedText);
          console.log('Content.js: Text restored from localStorage (fallback), length:', savedText.length);
          // 确保哈希值正确同步
          if (savedHash) {
            this.lastTextHash = savedHash;
          } else {
            this.lastTextHash = this.simpleHash(savedText);
          }
        } else {
          console.log('Content.js: No saved text found in localStorage (fallback)');
        }
      } catch (le) {
        console.error('Content.js: Failed to restore text from localStorage:', le);
      }
    }
  }

  // 恢复语音设置
  restoreVoiceSettings() {
    // 延迟恢复语音设置，确保ip_panel.js中的loadPrefs先完成
    setTimeout(() => {
      try {
        // 检查面板是否存在且已完全加载
        const panel = document.getElementById('tts-ip-panel');
        if (!panel) {
          console.log('面板尚未加载，稍后重试');
          // 如果面板尚未加载，再次尝试
          setTimeout(() => this.restoreVoiceSettings(), 500);
          return;
        }
        
        // 检查偏好设置是否已加载完成
        if (!window.prefsLoaded) {
          console.log('偏好设置尚未加载完成，稍后重试');
          // 如果偏好设置尚未加载完成，再次尝试
          setTimeout(() => this.restoreVoiceSettings(), 500);
          return;
        }
        
        // 检查关键控件是否存在
        const voiceSelect = panel.querySelector('#ip13p-voice');
        if (!voiceSelect || voiceSelect.options.length === 0) {
          console.log('语音选择器尚未初始化，稍后重试');
          // 如果语音选择器尚未初始化，再次尝试
          setTimeout(() => this.restoreVoiceSettings(), 500);
          return;
        }
        
        // 从ip_panel.js中加载保存的语音设置
        if (chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.get(['ip13_panel_prefs_ws'], (data) => {
            if (!data.ip13_panel_prefs_ws) return;
            
            const prefs = data.ip13_panel_prefs_ws;
          
          // 恢复语音选择
          if (voiceSelect && prefs.voice) {
            // 检查语音是否在列表中
            let voiceFound = false;
            for (let i = 0; i < voiceSelect.options.length; i++) {
              if (voiceSelect.options[i].value === prefs.voice) {
                voiceSelect.value = prefs.voice;
                voiceFound = true;
                break;
              }
            }
            
            // 如果找不到保存的语音，不强制设置
            if (!voiceFound) {
              console.log('保存的语音不在列表中:', prefs.voice);
            }
          }
          
          // 恢复语速
          const rateInput = panel.querySelector('#ip13p-rate');
          if (rateInput && prefs.rate) {
            rateInput.value = prefs.rate;
          }
          
          // 恢复音调
          const pitchInput = panel.querySelector('#ip13p-pitch');
          if (pitchInput && prefs.pitch) {
            pitchInput.value = prefs.pitch;
          }
          
          // 恢复音量
          const volInput = panel.querySelector('#ip13p-vol');
          if (volInput && prefs.vol) {
            volInput.value = prefs.vol;
          }
          
          // 恢复字体大小
          const fontSizeInput = panel.querySelector('#ip13p-fontsize');
          if (fontSizeInput && prefs.fontSize) {
            fontSizeInput.value = prefs.fontSize;
            // 应用字体大小到文本区域
            const textArea = panel.querySelector('#ip13p-text');
            if (textArea) {
              textArea.style.fontSize = prefs.fontSize + 'px';
            }
          }
          
          // 恢复文本颜色
          const fgInput = panel.querySelector('#ip13p-fg');
          if (fgInput && prefs.fg) {
            fgInput.value = prefs.fg;
            // 应用文本颜色到文本区域
            const textArea = panel.querySelector('#ip13p-text');
            if (textArea) {
              textArea.style.color = prefs.fg;
            }
          }
          
          // 恢复背景颜色
          const bgInput = panel.querySelector('#ip13p-bg');
          if (bgInput && prefs.bg) {
            bgInput.value = prefs.bg;
            // 应用背景颜色到文本区域
            const textArea = panel.querySelector('#ip13p-text');
            if (textArea) {
              textArea.style.backgroundColor = prefs.bg;
            }
          }
          
          // 恢复高亮颜色
          const hlInput = panel.querySelector('#ip13p-hl');
          if (hlInput && prefs.hl) {
            hlInput.value = prefs.hl;
            // 应用高亮颜色到文本区域
            const textArea = panel.querySelector('#ip13p-text');
            if (textArea) {
              textArea.style.setProperty('--ip13p-hl', prefs.hl);
            }
          }
          
          // 恢复跟随阅读选项
          const followCheckbox = panel.querySelector('#ip13p-follow');
          if (followCheckbox && prefs.follow !== undefined) {
            followCheckbox.checked = prefs.follow;
          }
          
          // 恢复单段模式选项
          const singleCheckbox = panel.querySelector('#ip13p-single');
          if (singleCheckbox && prefs.single !== undefined) {
            singleCheckbox.checked = prefs.single;
          }
          
          console.log('语音设置已恢复:', prefs);
          });
        }
      } catch (error) {
        console.error('恢复语音设置失败:', error);
      }
    }, 1500); // 增加延迟时间到1500毫秒，确保ip_panel.js中的loadPrefs先完成
  }

  async readClipboardIntoPanelAndSpeak(){
    const clip = await navigator.clipboard.readText().catch(()=> "");
    this.showInputPanel();
    if (this.inputPanelEditor && typeof this.inputPanelEditor.setText === 'function') {
      this.inputPanelEditor.setText(clip || "");
    } else {
      console.log('Content.js: inputPanelEditor.setText is not available in readClipboardIntoPanelAndSpeak');
    }
    if (clip && clip.trim()){
      this.clearInputPanelHighlight();
      this.speech.cancel();
      
      // Get all paragraphs and start reading from the first
      if (this.inputPanel) {
        const paragraphs = this.inputPanel.querySelectorAll('.tts-input-paragraph');
        if (paragraphs.length > 0) {
          this.inputPanelParagraphs = Array.from(paragraphs).map(p => p.textContent);
          this.inputPanelCurrentIndex = 0;
          this.readInputPanelParagraph(0);
        }
      }
    }
  }

  updateInputPanelTexts(){
    if(!this.inputPanel) return;
    const t = this.I18N[this.config.lang] || this.I18N.zh;
    const panel = this.inputPanel;

    // 更新标题
    const titleElement = panel.querySelector('#ip13p-title span');
    if(titleElement) {
      titleElement.textContent = t.input_panel_title;
    }
    
    // 更新控制按钮的提示文本（不修改图标，只修改title属性）
    const readBtn = panel.querySelector('#ip13p-read');
    if(readBtn) {
      readBtn.title = t.input_toolbar_read;
    }
    
    const pauseBtn = panel.querySelector('#ip13p-pause');
    if(pauseBtn) {
      pauseBtn.title = t.input_toolbar_pause;
    }
    
    const stopBtn = panel.querySelector('#ip13p-stop');
    if(stopBtn) {
      stopBtn.title = t.input_toolbar_stop;
    }
    
    const prevBtn = panel.querySelector('#ip13p-prev');
    if(prevBtn) {
      prevBtn.title = t.input_toolbar_prev;
    }
    
    const nextBtn = panel.querySelector('#ip13p-next');
    if(nextBtn) {
      nextBtn.title = t.input_toolbar_next;
    }
    
    // 更新最大化/关闭按钮的提示文本（不修改图标，只修改title属性）
    const maxBtn = panel.querySelector('#ip13p-max');
    if(maxBtn) {
      maxBtn.title = this.inputPanelConfig.maximized ? t.input_toolbar_restore : t.input_toolbar_max;
    }
    
    const closeBtn = panel.querySelector('#ip13p-close');
    if(closeBtn) {
      closeBtn.title = t.input_toolbar_close;
    }
  }

  setupMessageListener(){
    chrome.runtime.onMessage.addListener((msg,sender,sendResponse)=>{
      if(msg.action==='play') this.playCommand();
      if(msg.action==='pause') this.pause();
      if(msg.action==='stop') this.stop();
      if(msg.action==='previous') this.previous();
      if(msg.action==='next') this.next();

      if(msg.action==='read-selected' && msg.text){
        const textToRead = msg.text;
        this.clearHighlight();
        this.speech.cancel();
        this.speakText(textToRead, false);
      }

      if(msg.action==='read-from-here'){
        this.config.readingMode = msg.readingMode || 'continuous';
        chrome.storage.local.set({readingMode:this.config.readingMode});
        const sel = document.elementFromPoint(window.innerWidth/2, window.innerHeight/2);
        if(sel) this.startFromParagraph(sel);
      }

      if(msg.action==='toggle-input-panel-ui'){
        this.toggleInputPanel();
      }
      
      if(msg.action==='toggle-input-panel'){
        this.toggleInputPanel();
        // 返回响应，包含面板状态
        sendResponse({status: 'success', isActive: this.inputPanel && this.inputPanel.style.display !== 'none'});
      }

      if(msg.action==='read-clipboard-now'){
        this.readClipboardIntoPanelAndSpeak();
      }

      if(msg.action==='get-voices'){
        try {
          // 检查扩展上下文是否有效
          if (chrome.runtime && chrome.runtime.id) {
            sendResponse({voices: this.voices.map(v=>({name:v.name, lang:v.lang}))});
          } else {
            console.error('Extension context invalidated when getting voices');
            sendResponse({voices: []});
          }
        } catch (error) {
          console.error('Error sending voices response:', error);
          sendResponse({voices: []});
        }
      }

      if(msg.action==='refresh-voices'){
        try {
          // 检查扩展上下文是否有效
          if (chrome.runtime && chrome.runtime.id) {
            const list = this.forceRefreshVoices();
            sendResponse({voices: list});
          } else {
            console.error('Extension context invalidated when refreshing voices');
            sendResponse({voices: []});
          }
        } catch (error) {
          console.error('Error sending refresh voices response:', error);
          sendResponse({voices: []});
        }
      }

      if(msg.type === 'update-lang'){
        this.config.lang = msg.lang;
        chrome.storage.local.set({lang:msg.lang});
        this.updateUITexts();
      }

      if(msg.action === 'update-voice-settings'){
        // 更新语音相关配置
        if(msg.defaultVoice !== undefined) this.config.defaultVoice = msg.defaultVoice;
        if(msg.chineseVoice !== undefined) this.config.chineseVoice = msg.chineseVoice;
        if(msg.englishVoice !== undefined) this.config.englishVoice = msg.englishVoice;
        if(msg.autoLanguageMode !== undefined) this.config.autoLanguageMode = msg.autoLanguageMode;
        if(msg.autoLanguage !== undefined) this.config.autoLanguage = msg.autoLanguage;
        
        // 更新UI显示
        this.refreshLangVoiceStatus();
        sendResponse({status: 'success'});
      }
    });
  }

  registerCurrentTab(){
    chrome.storage.local.set({
      activeTTSTab:{
        tabId: null,
        url: location.href,
        title: document.title,
        timestamp: Date.now()
      }
    });
  }

  setupTabSyncListener(){
    chrome.runtime.onMessage.addListener((message)=>{
      if(message.type==='sync-float-state'){
        this.syncFloatFromConfig();
        this.handleDisplayStrategyChange();
      }
    });
  }
logEvent(evt, details){
  try{
    // 检查扩展上下文是否有效
    if (chrome.runtime && chrome.runtime.id) {
      chrome.runtime.sendMessage({
        type:'debugLog',
        evt,
        details: details || {}
      });
    }
    console.debug('[TTS-LOG]', evt, details||{});
  }catch(e){
    // 忽略扩展上下文失效等错误
    if (e.message && e.message.includes('Extension context invalidated')) {
      console.debug('[TTS-LOG] Extension context invalidated, skipping log event');
    } else {
      console.debug('[TTS-LOG] Error sending log:', e);
    }
  }
}



  async checkNetworkStatus() {
    if(!this.floatWindow) return;

    const warningEl = this.floatWindow.querySelector('#tts-network-warning');
    if(!warningEl) return;

    if(this.state === 'stopped'){
      warningEl.style.display='none';
      return;
    }

    if(this.state === 'playing'){
      warningEl.style.display='none';
      return;
    }

    const isOnline = navigator.onLine;
    warningEl.style.display = isOnline ? 'none' : 'block';

    if(!isOnline){
      try {
        await fetch('https://www.google.com/favicon.ico', {
          method: 'HEAD',
          mode: 'no-cors',
          cache: 'no-cache'
        });
        warningEl.style.display = 'none';
      } catch (error) {
        warningEl.style.display = 'block';
        this.showFloat();
      }
    }
  }

  updateUITexts() {
    if (this.floatWindow) {
      const t = this.I18N[this.config.lang] || this.I18N.zh;
      const headerTitle = this.floatWindow.querySelector('#tts-header-title');
      if (headerTitle) headerTitle.textContent = t.title;

      this.updatePinButtonUI();

      const networkWarning = this.floatWindow.querySelector('#tts-network-warning');
      if (networkWarning) {
        networkWarning.textContent = t.net_warn;
      }

      const voiceWarning = this.floatWindow.querySelector('#tts-voice-warning');
      if (voiceWarning) {
        voiceWarning.textContent = t.voice_warn;
      }

      const rateWarn = this.floatWindow.querySelector('#tts-rate-warning');
      if(rateWarn){
        rateWarn.textContent = t.rate_warn;
      }

      const drawerToggle = this.floatWindow.querySelector('#tts-drawer-toggle');
      if(drawerToggle){
        drawerToggle.textContent = this.drawerOpen ? t.drawer_less : t.drawer_more;
      }

      const themeBtn = this.floatWindow.querySelector('.tts-theme-toggle');
      if(themeBtn){
        themeBtn.textContent = (this.config.theme === 'light') ? t.theme_dark : t.theme_light;
      }

      const modeRadios = this.floatWindow.querySelectorAll('.tts-mode-row label');
      if (modeRadios && modeRadios.length>=2){
        modeRadios[0].innerHTML = `<input type="radio" name="float-mode" value="single"> ${t.mode_single}`;
        modeRadios[1].innerHTML = `<input type="radio" name="float-mode" value="continuous"> ${t.mode_cont}`;
        this.floatWindow.querySelectorAll('input[name="float-mode"]').forEach(r=>{
          r.checked = (r.value === this.config.readingMode);
        });
      }

      const langLabel = this.floatWindow.querySelector('.tts-setting-row:nth-child(1) label');
      if(langLabel){
        langLabel.childNodes[0].textContent = t.language_mode_label + " ";
        const sel = langLabel.querySelector('#float-auto-language');
        if(sel){
          sel.querySelector('option[value="off"]').textContent   = t.language_mode_off;
          sel.querySelector('option[value="zh_en"]').textContent = t.language_mode_zh_en;
          sel.querySelector('option[value="intl"]').textContent  = t.language_mode_intl;
        }
      }

      const rateRow = this.floatWindow.querySelector('.tts-setting-row:nth-child(2) label');
      if(rateRow){
        rateRow.childNodes[0].textContent = t.rate_label + " ";
      }

      const pitchRow = this.floatWindow.querySelector('.tts-setting-row:nth-child(3) label');
      if(pitchRow){
        pitchRow.childNodes[0].textContent = t.pitch_label + " ";
      }

      const volRow = this.floatWindow.querySelector('.tts-setting-row:nth-child(4) label');
      if(volRow){
        volRow.childNodes[0].textContent = t.volume_label + " ";
      }

      const hlRow = this.floatWindow.querySelector('.tts-setting-row:nth-child(5) label');
      if(hlRow){
        hlRow.childNodes[0].textContent = t.highlight_label + " ";
        const sel = hlRow.querySelector('#float-highlight-mode');
        if(sel){
          sel.querySelector('option[value="auto"]').textContent  = t.highlight_auto;
          sel.querySelector('option[value="light"]').textContent = t.highlight_light;
          sel.querySelector('option[value="dark"]').textContent  = t.highlight_dark;
          sel.querySelector('option[value="off"]').textContent   = t.highlight_off;
        }
      }

      const shapeBtn = this.floatWindow.querySelector('.tts-shape-toggle-btn');
      if(shapeBtn){
        shapeBtn.title = t.mini_btn;
      }
      const closeBtns = this.floatWindow.querySelectorAll('.tts-close-btn,.tts-mini-close');
      closeBtns.forEach(b=>{ b.title = t.close_btn; });

      this.refreshLangVoiceStatus();

      if (this.state==='playing')      this.updateStatusByKey('status_playing');
      else if (this.state==='paused')  this.updateStatusByKey('status_paused');
      else if (this.state==='stopped') this.updateStatusByKey('status_stopped');
      else                             this.updateStatusByKey('status_error');
    }

    this.updateInputPanelTexts();
      
      // 向ip_panel.js发送语言切换消息
      if (this.inputPanel) {
        const iframe = this.inputPanel.querySelector('iframe');
        if (iframe && iframe.contentWindow) {
          iframe.contentWindow.postMessage({
            type: 'LANGUAGE_CHANGE',
            lang: this.config.lang
          }, '*');
        }
        
        // 如果输入面板是直接创建的div，则直接调用switchLanguage函数
        const panelWindow = this.inputPanel.querySelector('#ip13p-window');
        if (panelWindow) {
          // 尝试获取ip_panel.js中的switchLanguage函数
          try {
            // 由于ip_panel.js是在全局作用域中执行的，我们可以通过window对象访问它
            // 但是由于脚本是在面板内部加载的，我们需要通过事件来触发语言切换
            const event = new CustomEvent('languageChange', { detail: { lang: this.config.lang } });
            this.inputPanel.dispatchEvent(event);
          } catch (e) {
            console.error('Failed to trigger language change in input panel:', e);
          }
        }
      }
    }
  }

const readerInstance = new TTSReader();

// 初始化跨网页记忆同步
readerInstance.initCrossPageMemorySync = function() {
  console.log('Content.js: Initializing cross-page memory sync');
  
  // 设置跨页面文本同步
  this.setupCrossPageTextSyncOnce();
  
  // 尝试从存储中恢复记忆点
  this.syncRawText();
};

// 延迟初始化跨网页记忆同步，确保页面完全加载
setTimeout(() => {
  if (readerInstance && readerInstance.initCrossPageMemorySync) {
    readerInstance.initCrossPageMemorySync();
  }
}, 1000);

// IP13: 只隐藏/删除旧的内嵌输入面板，不再自动打开新窗口
(function () {
  // 1) CSS 隐藏已知旧面板
  try {
    const style = document.createElement('style');
    style.textContent = `
      .input-panel, .inputPanel, .ip-wrapper, #inputPanel, #ipPanel,
      [data-input-panel], [data-role="input-panel"]{
        display:none !important;
        visibility:hidden !important;
        pointer-events:none !important;
      }`;
    document.documentElement.appendChild(style);
  } catch (e) {}

  // 2) 只删除旧面板，不再 auto open
  function killOld(root) {
    try {
      const list = root.querySelectorAll ? root.querySelectorAll('*') : [];
      list.forEach(n => {
        if (!(n instanceof HTMLElement)) return;
        const cs = getComputedStyle(n);
        if (cs.position !== 'fixed') return;
        const t = (n.innerText || '').slice(0, 200);
        if (!t) return;
        const hit =
          t.includes(t.input_panel_title) &&
          (t.includes(t.input_toolbar_font) || t.includes(t.input_toolbar_line) || t.includes(t.input_toolbar_bgcolor));
        if (hit) {
          try { n.remove(); } catch (e) {}
        }
      });
    } catch (e) {}
  }

  killOld(document);

  // 3) 使用浮动面板而不是新窗口
  try {
    window.ensureInputPanel   = function () { 
      if (readerInstance && readerInstance.toggleInputPanel) {
        readerInstance.toggleInputPanel();
      }
      return null; 
    };
    window.toggleInputPanelUI = function () { 
      if (readerInstance && readerInstance.toggleInputPanel) {
        readerInstance.toggleInputPanel();
      }
      return null; 
    };
    window.openInputPanel     = function () { 
      if (readerInstance && readerInstance.toggleInputPanel) {
        readerInstance.toggleInputPanel();
      }
      return null; 
    };
  } catch (e) {}
})();;


// IP13 injected: ensure any panel entry opens floating panel (not new window) and guard speak
(function(){
  function openPanel(){
    // 使用浮动面板而不是新窗口
    if (readerInstance && readerInstance.toggleInputPanel) {
      readerInstance.toggleInputPanel();
    }
    return null;
  }
  try{
    window.ensureInputPanel = openPanel;
    window.toggleInputPanelUI = openPanel;
    window.openInputPanel = openPanel;
  }catch(e){}

  function wrapGuard(obj, name){
    try{
      const fn = obj && obj[name];
      if (typeof fn !== 'function' || fn.__ip13_wrapped__) return;
      obj[name] = function(...args){
        if (chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.get(['ip13p_busy'], st => {
            if (st && st.ip13p_busy) {
              try{ this && this.logEvent && this.logEvent('blocked_by_input_panel', {});}catch{}
              return;
            }
            try{ fn.apply(this, args); }catch(e){}
          });
        } else {
          try{ fn.apply(this, args); }catch(e){}
        }
      };
      obj[name].__ip13_wrapped__ = true;
    }catch(e){}
  }
  wrapGuard(window, 'speakCurrent');
  wrapGuard(window, 'playCommand');
  wrapGuard(window, 'speakText');
})();
