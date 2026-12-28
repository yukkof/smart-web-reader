
function popupLog(evt, details){
  try{
    // 检查扩展上下文是否有效
    if (chrome.runtime && chrome.runtime.id) {
      chrome.runtime.sendMessage({
        type:'debugLog',
        evt,
        details: details || {}
      });
    }
    console.debug('[TTS-POPUP-LOG]',evt,details||{});
  }catch(e){
    // 忽略扩展上下文失效等错误
    if (e.message && e.message.includes('Extension context invalidated')) {
      console.debug('[TTS-POPUP-LOG] Extension context invalidated, skipping log event');
    } else {
      console.debug('[TTS-POPUP-LOG] Error sending log:', e);
    }
  }
}

document.addEventListener('DOMContentLoaded', async () => {

  const masterToggle = document.getElementById('masterToggle');
  const langToggleBtn = document.getElementById('langToggleBtn');
  const inputPanelBtn = document.getElementById('inputPanelBtn');

  const autoLanguageModeSelect = document.getElementById('autoLanguageModeSelect');
  const defaultVoiceSelect = document.getElementById('defaultVoiceSelect');
  const chineseVoiceSelect = document.getElementById('chineseVoiceSelect');
  const englishVoiceSelect = document.getElementById('englishVoiceSelect');

  const rateSlider = document.getElementById('rateSlider');
  const rateValue = document.getElementById('rateValue');
  const rateNote  = document.getElementById('rateNote');
  const pitchSlider = document.getElementById('pitchSlider');
  const pitchValue  = document.getElementById('pitchValue');
  const volumeSlider = document.getElementById('volumeSlider');
  const volumeValue  = document.getElementById('volumeValue');

  const popupHighlightMode = document.getElementById('popupHighlightMode');
  const highlightLightColorInput = document.getElementById('highlightLightColor');
  const highlightDarkColorInput  = document.getElementById('highlightDarkColor');
  const followAcrossTabsToggle   = document.getElementById('followAcrossTabsToggle');

  const strategySelect = document.getElementById('displayStrategy');
  const currentLangEl  = document.getElementById('currentLang');
  const currentVoiceEl = document.getElementById('currentVoice');

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const miniToggleBtn  = document.getElementById('miniToggleBtn');

  const openDebugBtn = document.getElementById('openDebugBtn');
  const openTraceBtn = document.getElementById('openTraceBtn');
  const voiceRefreshBtn = document.getElementById('voiceRefreshBtn');

  const I18N = {
    zh: {
      popup_title: "网页朗读助手",
      master_switch: "总开关",
      lang_toggle_btn: "English",
      input_panel_btn: "输入面板",

      auto_language_mode_title: "自动识别语言模式",
      auto_lang_off: "固定语音(不自动)",
      auto_lang_zh_en: "中英自动",
      auto_lang_intl: "国际多国语言自动",
      auto_language_note:
        "固定语音 = 只用下面选择的语音。\n中英自动 = 只区分中文/英文并套用对应语音。\n国际多国语言自动 = 根据识别到的语言自动挑最接近的浏览器语音。",

      default_voice_label: "默认语音",
      chinese_voice_label: "中文语音",
      english_voice_label: "英文语音",

      rate: "语速",
      rate_note: "提示：部分语音会自动限制到 1.5",
      pitch: "音调",
      volume: "音量",

      play_mode: "播放模式:",
      mode_single: "本段",
      mode_cont: "连续",

      float_display: "浮窗显示:",
      float_manual: "手动关闭浮窗",
      float_auto_hide: "读完隐藏(暂停不隐藏)",
      float_while_reading: "仅朗读时显示",
      float_no_float: "不弹浮窗",
      float_note:
        "暂停不隐藏 = 停止才隐藏。\n“仅朗读时显示”=播放才显示；如果开启“暂停不隐藏”则暂停也不会隐藏。",

      follow_tabs: "跨标签页跟随",
      follow_tabs_note: "切到别的标签页时，浮窗会跟过去。",

      float_style: "浮窗主题 / 形态:",
      theme_btn: "白天风格",
      mini_btn: "切换迷你/完整",
      mini_note: "迷你模式下只显示 播放/暂停/停止/上一段/下一段/关闭。",

      current_lang: "当前识别语言",
      current_voice: "当前使用语音",

      highlight_mode: "高亮模式:",
      hl_auto: "自动(根据背景)",
      hl_light: "亮底色",
      hl_dark: "暗底色",
      hl_off: "关闭高亮",

      custom_highlight: "自定义高亮颜色:",
      light_bg: "亮背景色:",
      light_bg_note: "用于白色/浅色背景",
      dark_bg: "暗背景色:",
      dark_bg_note: "用于黑色/深色背景",

      debug_btn: "调试日志",
      voice_refresh_btn: "刷新语音"
    },
    en: {
      popup_title: "Smart Web Reader",
      master_switch: "Master",
      lang_toggle_btn: "中文",
      input_panel_btn: "Input Panel",

      auto_language_mode_title: "Auto Language Mode",
      auto_lang_off: "Fixed voice (no auto)",
      auto_lang_zh_en: "Chinese / English Auto",
      auto_lang_intl: "International Auto",
      auto_language_note:
        "Fixed = always use selected voice below.\nZH/EN Auto = choose Chinese or English voice.\nInternational Auto = try best browser voice by detected language.",

      default_voice_label: "Default Voice",
      chinese_voice_label: "Chinese Voice",
      english_voice_label: "English Voice",

      rate: "Rate",
      rate_note: "Note: some voices limit >1.5",
      pitch: "Pitch",
      volume: "Volume",

      play_mode: "Playback Mode:",
      mode_single: "Single",
      mode_cont: "Continuous",

      float_display: "Floating Window:",
      float_manual: "Manual Close",
      float_auto_hide: "Hide when finished",
      float_while_reading: "Show while reading",
      float_no_float: "No floating window",
      float_note:
        "\"Hide when finished\" = hide only after Stop.\n\"Show while reading\" = visible while playing; if 'keep on pause' is on, Pause won't hide it.",

      follow_tabs: "Follow Across Tabs",
      follow_tabs_note: "Float window follows when you change tab.",

      float_style: "Float Style / Layout:",
      theme_btn: "Light Theme",
      mini_btn: "Mini / Full",
      mini_note: "Mini shows only Play / Pause / Stop / Prev / Next / Close.",

      current_lang: "Detected Language",
      current_voice: "Using Voice",

      highlight_mode: "Highlight Mode:",
      hl_auto: "Auto (bg-aware)",
      hl_light: "Light highlight",
      hl_dark: "Dark highlight",
      hl_off: "No highlight",

      custom_highlight: "Custom Highlight Colors:",
      light_bg: "Light BG:",
      light_bg_note: "Used on light pages",
      dark_bg: "Dark BG:",
      dark_bg_note: "Used on dark pages",

      debug_btn: "Debug Logs",
      voice_refresh_btn: "Refresh Voices"
    }
  };

  let cachedVoices = [];
  let settings = await chrome.storage.local.get([
    'masterEnabled','readingMode','displayStrategy',
    'autoLanguage','autoLanguageMode',
    'defaultVoice','chineseVoice','englishVoice',
    'rate','pitch','volume','keepOnPause',
    'miniFloat','theme',
    'highlightMode','highlightLightColor','highlightDarkColor',
    'followAcrossTabs',
    'lang','uiCurrentLang','uiCurrentVoice'
  ]);

  // 检查并转换rgba格式的颜色值为十六进制格式
  if (settings.highlightDarkColor && settings.highlightDarkColor.startsWith('rgba')) {
    settings.highlightDarkColor = '#b4b4b4';
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ highlightDarkColor: settings.highlightDarkColor });
    }
  }

  function applyPopupI18N(lang) {
    const dict = I18N[lang] || I18N.zh;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) {
        el.innerText = dict[key];
      }
    });

    autoLanguageModeSelect.querySelector('option[value="off"]').innerText   = dict.auto_lang_off;
    autoLanguageModeSelect.querySelector('option[value="zh_en"]').innerText = dict.auto_lang_zh_en;
    autoLanguageModeSelect.querySelector('option[value="intl"]').innerText  = dict.auto_lang_intl;

    strategySelect.querySelector('option[value="manual"]').innerText        = dict.float_manual;
    strategySelect.querySelector('option[value="auto_hide"]').innerText     = dict.float_auto_hide;
    strategySelect.querySelector('option[value="while_reading"]').innerText = dict.float_while_reading;
    strategySelect.querySelector('option[value="no_float"]').innerText      = dict.float_no_float;

    popupHighlightMode.querySelector('option[value="auto"]').innerText  = dict.hl_auto;
    popupHighlightMode.querySelector('option[value="light"]').innerText = dict.hl_light;
    popupHighlightMode.querySelector('option[value="dark"]').innerText  = dict.hl_dark;
    popupHighlightMode.querySelector('option[value="off"]').innerText   = dict.hl_off;
  }

  function toggleLang() {
    const newLang = (settings.lang === 'en') ? 'zh' : 'en';
    settings.lang = newLang;
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ lang: newLang });
    }

    applyPopupI18N(newLang);
    refreshThemeMiniLabels();

    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (!tabs[0]) return;
      try {
        await chrome.tabs.sendMessage(tabs[0].id, {
          type: 'update-lang',
          lang: newLang
        });
      } catch (error) {
        console.error('Failed to update language:', error);
        // 检查是否是连接错误
        if (error.message && error.message.includes('Could not establish connection')) {
          console.log('Content script not loaded, attempting to inject it');
          try {
            // 尝试注入content script
            await chrome.scripting.executeScript({
              target: { tabId: tabs[0].id },
              files: ['content.js']
            });
            // 等待一小段时间后重试
            setTimeout(() => {
              chrome.tabs.sendMessage(tabs[0].id, {
                type: 'update-lang',
                lang: newLang
              }).catch(e => {
                console.error('Retry failed:', e);
              });
            }, 500);
          } catch (injectError) {
            console.error('Failed to inject content script:', injectError);
          }
        }
      }
    });
  }

  function isGoogleVoiceName(name) {
    if (!name) return false;
    return name.toLowerCase().includes('google');
  }
  function updateRateLimitNote() {
    const needWarn =
      isGoogleVoiceName(defaultVoiceSelect.value) ||
      isGoogleVoiceName(chineseVoiceSelect.value) ||
      isGoogleVoiceName(englishVoiceSelect.value);

    const currentRate = parseFloat(rateSlider.value || "1.0");
    if (needWarn && currentRate > 1.5) {
      rateNote.style.display = 'block';
      rateSlider.style.outline = '2px solid #fff';
    } else {
      rateNote.style.display = 'none';
      rateSlider.style.outline = '';
    }
  }

  function getVoiceDisplayName(nameFromSetting, voices){
    if(!nameFromSetting) return '';
    const v = voices.find(v=>v.name===nameFromSetting);
    if(v) return v.name;
    return nameFromSetting;
  }


function populateVoiceSelectors(voices){
  popupLog('populateVoiceSelectors-call',{count:voices?voices.length:0});

  function fill(sel, placeholderZh, placeholderEn){
    const prevValue = sel.value || "";
    sel.innerHTML = '';
    const opt = document.createElement('option');
    opt.value = '';
    if ((settings.lang || 'zh') === 'en') {
      opt.textContent = placeholderEn;
    } else {
      opt.textContent = placeholderZh;
    }
    sel.appendChild(opt);

    // 先过滤掉没有名字的垃圾项 (Chrome 有时候会给空壳对象 / 我们的缓存也可能还没准备好)
    let filteredAll = Array.isArray(voices) ? voices.filter(v=>v && v.name) : [];

    // 再根据下拉框类型二次过滤
    let filtered = filteredAll;
    if (sel === chineseVoiceSelect){
      filtered = filtered.filter(v=> v.lang && v.lang.toLowerCase().startsWith('zh'));
    } else if (sel === englishVoiceSelect){
      filtered = filtered.filter(v=> v.lang && v.lang.toLowerCase().startsWith('en'));
    }

    filtered.forEach(v=>{
      const o = document.createElement('option');
      o.value = v.name;
      o.textContent = v.name + (v.lang ? " ("+v.lang+")" : "");
      sel.appendChild(o);
    });

    let target = '';
    if (sel === defaultVoiceSelect)    target = settings.defaultVoice || prevValue;
    if (sel === chineseVoiceSelect)    target = settings.chineseVoice || prevValue;
    if (sel === englishVoiceSelect)    target = settings.englishVoice || prevValue;

    if (target && [...sel.options].some(o=>o.value===target)) {
      sel.value = target;
    } else {
      sel.value = '';
    }
  }

  fill(defaultVoiceSelect,
    '-- 选择默认语音 --',
    '-- Select default voice --');
  fill(chineseVoiceSelect,
    '-- 选择中文语音 --',
    '-- Select Chinese voice --');
  fill(englishVoiceSelect,
    '-- 选择英文语音 --',
    '-- Select English voice --');

  updateRateLimitNote();
}



  function refreshUIFromSettings() {
    masterToggle.checked = settings.masterEnabled !== false;

    autoLanguageModeSelect.value = settings.autoLanguageMode || 'zh_en';

    rateSlider.value   = settings.rate   ?? 1.0;
    pitchSlider.value  = settings.pitch  ?? 1.0;
    volumeSlider.value = settings.volume ?? 1.0;

    rateValue.textContent   = parseFloat(rateSlider.value).toFixed(1);
    pitchValue.textContent  = parseFloat(pitchSlider.value).toFixed(1);
    volumeValue.textContent = parseFloat(volumeSlider.value).toFixed(1);

    document.querySelectorAll('input[name="mode"]').forEach(radio=>{
      radio.checked = (radio.value === (settings.readingMode || 'continuous'));
    });

    strategySelect.value = settings.displayStrategy || 'while_reading';

    popupHighlightMode.value = settings.highlightMode || 'auto';
    highlightLightColorInput.value = settings.highlightLightColor || '#fff3cd';
    highlightDarkColorInput.value  = settings.highlightDarkColor  || '#b4b4b4';
    followAcrossTabsToggle.checked = settings.followAcrossTabs !== false;

    const prettyVoice = settings.uiCurrentVoice && settings.uiCurrentVoice !== '?'
      ? settings.uiCurrentVoice
      : (
        getVoiceDisplayName(settings.defaultVoice, cachedVoices) ||
        getVoiceDisplayName(settings.chineseVoice, cachedVoices) ||
        getVoiceDisplayName(settings.englishVoice, cachedVoices) ||
        '?'
      );

    currentLangEl.textContent  = settings.uiCurrentLang  || '?';
    currentVoiceEl.textContent = prettyVoice;

    applyPopupI18N(settings.lang || 'zh');
    refreshThemeMiniLabels();
    updateRateLimitNote();
  }

  function refreshThemeMiniLabels() {
    const lang = settings.lang || 'zh';
    const dict = I18N[lang] || I18N.zh;

    if (settings.theme === 'light') {
      themeToggleBtn.innerText = (lang === 'en') ? "Dark Theme" : "黑暗风格";
    } else {
      themeToggleBtn.innerText = dict.theme_btn;
    }

    miniToggleBtn.innerText = dict.mini_btn;
    langToggleBtn.innerText = dict.lang_toggle_btn;
    inputPanelBtn.innerText = dict.input_panel_btn;
    voiceRefreshBtn.innerText = dict.voice_refresh_btn;
  }

  async function requestVoicesFromPage(tabId){
    try {
      // 检查扩展上下文是否有效
      if (!chrome.runtime || !chrome.runtime.id) {
        console.error('Extension context invalidated');
        return [];
      }
      
      // 检查标签页是否是chrome://URL
      try {
        const tab = await chrome.tabs.get(tabId);
        if (tab.url && tab.url.startsWith('chrome://')) {
          console.error('Cannot access chrome:// URLs');
          return [];
        }
      } catch (tabError) {
        console.error('Failed to get tab info:', tabError);
        return [];
      }
      
      // 在发送消息前再次检查扩展上下文
      if (!chrome.runtime || !chrome.runtime.id) {
        console.error('Extension context invalidated before sending message');
        return [];
      }
      
      // 尝试发送消息，增加超时处理
      const response = await Promise.race([
        chrome.tabs.sendMessage(tabId, { action: 'get-voices' }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Message timeout')), 2000))
      ]);
      
      if (response && response.voices) {
        return response.voices;
      }
    } catch(error) {
      console.error('Failed to get voices from page:', error);
      // 检查是否是连接错误
      if (error.message && (error.message.includes('Could not establish connection') || error.message.includes('Message timeout'))) {
        console.log('Content script not loaded, attempting to inject it');
        try {
          // 再次检查扩展上下文
          if (!chrome.runtime || !chrome.runtime.id) {
            console.error('Extension context invalidated during retry');
            return [];
          }
          
          // 检查是否有scripting权限
          if (chrome.scripting) {
            await chrome.scripting.executeScript({
              target: { tabId: tabId },
              files: ['content.js']
            });
            
            // 等待更长时间确保content script完全初始化
            return new Promise((resolve) => {
              setTimeout(async () => {
                try {
                  // 再次检查扩展上下文
                  if (!chrome.runtime || !chrome.runtime.id) {
                    console.error('Extension context invalidated during retry timeout');
                    resolve([]);
                    return;
                  }
                  
                  // 再次尝试发送消息，增加超时
                  const response = await Promise.race([
                    chrome.tabs.sendMessage(tabId, { action: 'get-voices' }),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Retry message timeout')), 3000))
                  ]);
                  
                  if (response && response.voices) {
                    resolve(response.voices);
                  } else {
                    resolve([]);
                  }
                } catch (e) {
                  console.error('Retry failed:', e);
                  // 如果重试仍然失败，尝试使用浏览器内置语音
                  if (window.speechSynthesis) {
                    const voices = window.speechSynthesis.getVoices()
                      .map(v=>({name:v.name, lang:v.lang}));
                    console.log('Using browser built-in voices as fallback:', voices.length);
                    resolve(voices);
                  } else {
                    resolve([]);
                  }
                }
              }, 1000); // 增加等待时间
            });
          } else {
            console.error('Scripting permission not available');
            // 如果没有scripting权限，尝试使用浏览器内置语音
            if (window.speechSynthesis) {
              const voices = window.speechSynthesis.getVoices()
                .map(v=>({name:v.name, lang:v.lang}));
              console.log('Using browser built-in voices due to missing scripting permission:', voices.length);
              return voices;
            }
          }
        } catch (injectError) {
          console.error('Failed to inject content script:', injectError);
          // 如果注入失败，尝试使用浏览器内置语音
          if (window.speechSynthesis) {
            const voices = window.speechSynthesis.getVoices()
              .map(v=>({name:v.name, lang:v.lang}));
            console.log('Using browser built-in voices due to injection failure:', voices.length);
            return voices;
          }
        }
      }
    }
    return [];
  }

  async function loadVoices(forceRefresh=false) {
    let voices = [];
    
    // 检查扩展上下文是否有效
    if (!chrome.runtime || !chrome.runtime.id) {
      console.error('Extension context invalidated in loadVoices');
      // 使用浏览器内置语音作为后备
      if (window.speechSynthesis) {
        voices = window.speechSynthesis.getVoices()
          .map(v=>({name:v.name, lang:v.lang}));
      }
      cachedVoices = voices;
      populateVoiceSelectors(voices);
      refreshUIFromSettings();
      return;
    }
    
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // 检查标签页是否是chrome://URL
    if (tab && tab.url && tab.url.startsWith('chrome://')) {
      console.log('Cannot access chrome:// URLs, using browser voices only');
      // 使用浏览器内置语音
      if (window.speechSynthesis) {
        voices = window.speechSynthesis.getVoices()
          .map(v=>({name:v.name, lang:v.lang}));
      }
      cachedVoices = voices;
      populateVoiceSelectors(voices);
      refreshUIFromSettings();
      return;
    }

    if (forceRefresh && tab && tab.id != null) {
      // tell content script to actively refresh voices
      try {
        // 检查扩展上下文是否有效
        if (!chrome.runtime || !chrome.runtime.id) {
          console.error('Extension context invalidated before sending refresh-voices message');
          // 使用浏览器内置语音作为后备
          if (window.speechSynthesis) {
            voices = window.speechSynthesis.getVoices()
              .map(v=>({name:v.name, lang:v.lang}));
          }
          cachedVoices = voices;
          populateVoiceSelectors(voices);
          refreshUIFromSettings();
          return;
        }
        
        const resp = await Promise.race([
          chrome.tabs.sendMessage(tab.id, { action:'refresh-voices' }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Refresh voices timeout')), 2000))
        ]);
        if (resp && resp.voices) {
          voices = resp.voices;
        }
      } catch(error) {
        console.error('Failed to refresh voices:', error);
        // 检查是否是连接错误
        if (error.message && (error.message.includes('Could not establish connection') || error.message.includes('Refresh voices timeout'))) {
          console.log('Content script not loaded, attempting to inject it');
          try {
            // 再次检查扩展上下文
            if (!chrome.runtime || !chrome.runtime.id) {
              console.error('Extension context invalidated during loadVoices retry');
              // 使用浏览器内置语音作为后备
              if (window.speechSynthesis) {
                voices = window.speechSynthesis.getVoices()
                  .map(v=>({name:v.name, lang:v.lang}));
                console.log('Using browser built-in voices due to context invalidation:', voices.length);
              }
              cachedVoices = voices;
              populateVoiceSelectors(voices);
              refreshUIFromSettings();
              return;
            }
            
            // 检查是否有scripting权限
            if (chrome.scripting) {
              await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ['content.js']
              });
              // 等待更长时间确保content script完全初始化
              setTimeout(async () => {
                try {
                  // 再次检查扩展上下文
                  if (!chrome.runtime || !chrome.runtime.id) {
                    console.error('Extension context invalidated during loadVoices retry timeout');
                    // 使用浏览器内置语音作为后备
                    if (window.speechSynthesis) {
                      voices = window.speechSynthesis.getVoices()
                        .map(v=>({name:v.name, lang:v.lang}));
                      console.log('Using browser built-in voices due to context invalidation after timeout:', voices.length);
                    }
                    cachedVoices = voices;
                    populateVoiceSelectors(voices);
                    refreshUIFromSettings();
                    return;
                  }
                  
                  const resp = await Promise.race([
                    chrome.tabs.sendMessage(tab.id, { action:'refresh-voices' }),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Retry refresh voices timeout')), 3000))
                  ]);
                  if (resp && resp.voices) {
                    voices = resp.voices;
                  }
                } catch (e) {
                  console.error('Retry failed:', e);
                  // 如果重试仍然失败，使用浏览器内置语音
                  if (window.speechSynthesis) {
                    voices = window.speechSynthesis.getVoices()
                      .map(v=>({name:v.name, lang:v.lang}));
                    console.log('Using browser built-in voices as fallback after retry failed:', voices.length);
                  }
                }
                cachedVoices = voices;
                populateVoiceSelectors(voices);
                refreshUIFromSettings();
              }, 1000); // 增加等待时间
            } else {
              console.error('Scripting permission not available');
              // 如果没有scripting权限，使用浏览器内置语音
              if (window.speechSynthesis) {
                voices = window.speechSynthesis.getVoices()
                  .map(v=>({name:v.name, lang:v.lang}));
                console.log('Using browser built-in voices due to missing scripting permission:', voices.length);
              }
            }
          } catch (injectError) {
            console.error('Failed to inject content script:', injectError);
            // 如果注入失败，使用浏览器内置语音
            if (window.speechSynthesis) {
              voices = window.speechSynthesis.getVoices()
                .map(v=>({name:v.name, lang:v.lang}));
              console.log('Using browser built-in voices due to injection failure:', voices.length);
            }
          }
        }
      }
    }

    if (voices.length === 0 && tab && tab.id != null) {
      voices = await requestVoicesFromPage(tab.id);
    }

    if (voices.length === 0 && window.speechSynthesis) {
      voices = window.speechSynthesis.getVoices()
        .map(v=>({name:v.name, lang:v.lang}));
    }

    cachedVoices = voices;
    populateVoiceSelectors(voices);
    refreshUIFromSettings();
  }

  async function sendCommand(cmd, data){
    try {
      // 检查扩展上下文是否有效
      if (!chrome.runtime || !chrome.runtime.id) {
        console.error(`Extension context invalidated, cannot send command ${cmd}`);
        return null;
      }
      
      const [tab] = await chrome.tabs.query({active:true, currentWindow:true});
      if (!tab) {
        throw new Error('No active tab found');
      }
      
      // 检查标签页是否是chrome://URL
      if (tab.url && tab.url.startsWith('chrome://')) {
        console.error(`Cannot send command ${cmd} to chrome:// URLs`);
        return null;
      }
      
      const response = await chrome.tabs.sendMessage(tab.id, {action:cmd, ...data});
      return response;
    } catch(error) {
      console.error(`Failed to send command ${cmd}:`, error);
      // 检查是否是连接错误
      if (error.message && error.message.includes('Could not establish connection')) {
        console.log('Content script not loaded, attempting to inject it');
        try {
          // 再次检查扩展上下文
          if (!chrome.runtime || !chrome.runtime.id) {
            console.error(`Extension context invalidated during retry for command ${cmd}`);
            return null;
          }
          
          const [tab] = await chrome.tabs.query({active:true, currentWindow:true});
          if (tab && chrome.scripting) {
            // 再次检查标签页是否是chrome://URL
            if (tab.url && tab.url.startsWith('chrome://')) {
              console.error(`Cannot inject script into chrome:// URLs for command ${cmd}`);
              return null;
            }
            
            await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              files: ['content.js']
            });
            // 等待一小段时间后重试
            return new Promise((resolve) => {
              setTimeout(async () => {
                try {
                  // 再次检查扩展上下文
                  if (!chrome.runtime || !chrome.runtime.id) {
                    console.error(`Extension context invalidated during retry timeout for command ${cmd}`);
                    resolve(null);
                    return;
                  }
                  
                  const response = await chrome.tabs.sendMessage(tab.id, {action:cmd, ...data});
                  resolve(response);
                } catch (e) {
                  console.error('Retry failed:', e);
                  resolve(null);
                }
              }, 500);
            });
          } else {
            console.error('No active tab or scripting permission not available');
          }
        } catch (injectError) {
          console.error('Failed to inject content script:', injectError);
        }
      }
      return null;
    }
  }

  masterToggle.addEventListener('change', e=>{
    settings.masterEnabled = e.target.checked;
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ masterEnabled: settings.masterEnabled });
    }
    
    // 如果总开关被关闭，立即发送停止命令
    if (!settings.masterEnabled) {
      sendCommand('stop');
    }
  });

  langToggleBtn.addEventListener('click', () => {
    toggleLang();
  });

  inputPanelBtn.addEventListener('click', async ()=>{
    try {
      const response = await sendCommand('toggle-input-panel');
      if (response && response.status === 'success') {
        // 更新按钮状态
        inputPanelBtn.classList.toggle('active', response.isActive);
      }
    } catch(error) {
      console.error('Failed to toggle input panel:', error);
      // 检查是否是连接错误
      if (error.message && error.message.includes('Could not establish connection')) {
        console.log('Content script not loaded, attempting to inject it');
        try {
          // 检查扩展上下文
          if (!chrome.runtime || !chrome.runtime.id) {
            console.error('Extension context invalidated during input panel toggle');
            return;
          }
          
          const [tab] = await chrome.tabs.query({active:true, currentWindow:true});
          if (tab && chrome.scripting) {
            // 检查标签页是否是chrome://URL
            if (tab.url && tab.url.startsWith('chrome://')) {
              console.error('Cannot toggle input panel on chrome:// URLs');
              return;
            }
            
            await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              files: ['content.js']
            });
            // 等待一小段时间后重试
            setTimeout(async () => {
              try {
                // 再次检查扩展上下文
                if (!chrome.runtime || !chrome.runtime.id) {
                  console.error('Extension context invalidated during input panel toggle retry');
                  return;
                }
                
                const response = await chrome.tabs.sendMessage(tab.id, {action:'toggle-input-panel'});
                if (response && response.status === 'success') {
                  // 更新按钮状态
                  inputPanelBtn.classList.toggle('active', response.isActive);
                }
              } catch (e) {
                console.error('Retry failed:', e);
              }
            }, 500);
          } else {
            console.error('No active tab or scripting permission not available');
          }
        } catch (injectError) {
          console.error('Failed to inject content script:', injectError);
        }
      }
    }
  });

  voiceRefreshBtn.addEventListener('click', async ()=>{
    await loadVoices(true);
  });

  autoLanguageModeSelect.addEventListener('change', e=>{
    settings.autoLanguageMode = e.target.value;
    settings.autoLanguage     = (e.target.value !== 'off');
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({
        autoLanguageMode: settings.autoLanguageMode,
        autoLanguage:     settings.autoLanguage
      });
    }
    
    // 通知content.js更新语音设置
    sendCommand('update-voice-settings', {
      autoLanguageMode: settings.autoLanguageMode,
      autoLanguage: settings.autoLanguage
    });
  });

  defaultVoiceSelect.addEventListener('change', e=>{
    settings.defaultVoice = e.target.value;
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ defaultVoice: settings.defaultVoice });
    }
    updateRateLimitNote();
    
    // 通知content.js更新语音设置
    sendCommand('update-voice-settings', {
      defaultVoice: settings.defaultVoice
    });
  });
  chineseVoiceSelect.addEventListener('change', e=>{
    settings.chineseVoice = e.target.value;
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ chineseVoice: settings.chineseVoice });
    }
    updateRateLimitNote();
    
    // 通知content.js更新语音设置
    sendCommand('update-voice-settings', {
      chineseVoice: settings.chineseVoice
    });
  });
  englishVoiceSelect.addEventListener('change', e=>{
    settings.englishVoice = e.target.value;
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ englishVoice: settings.englishVoice });
    }
    updateRateLimitNote();
    
    // 通知content.js更新语音设置
    sendCommand('update-voice-settings', {
      englishVoice: settings.englishVoice
    });
  });

  rateSlider.addEventListener('input', e=>{
    settings.rate = parseFloat(e.target.value);
    rateValue.textContent = settings.rate.toFixed(1);
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ rate: settings.rate });
    }
    updateRateLimitNote();
  });
  pitchSlider.addEventListener('input', e=>{
    settings.pitch = parseFloat(e.target.value);
    pitchValue.textContent = settings.pitch.toFixed(1);
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ pitch: settings.pitch });
    }
  });
  volumeSlider.addEventListener('input', e=>{
    settings.volume = parseFloat(e.target.value);
    volumeValue.textContent = settings.volume.toFixed(1);
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ volume: settings.volume });
    }
  });

  document.querySelectorAll('input[name="mode"]').forEach(radio=>{
    radio.addEventListener('change', e=>{
      if (e.target.checked){
        settings.readingMode = e.target.value;
        if (chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({ readingMode: settings.readingMode });
        }
      }
    });
  });

  strategySelect.addEventListener('change', e=>{
    settings.displayStrategy = e.target.value;
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ displayStrategy: settings.displayStrategy });
    }
  });

  popupHighlightMode.addEventListener('change', e=>{
    settings.highlightMode = e.target.value;
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ highlightMode: settings.highlightMode });
    }
  });

  highlightLightColorInput.addEventListener('input', e=>{
    settings.highlightLightColor = e.target.value;
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ highlightLightColor: settings.highlightLightColor });
    }
  });
  highlightDarkColorInput.addEventListener('input', e=>{
    settings.highlightDarkColor = e.target.value;
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ highlightDarkColor: settings.highlightDarkColor });
    }
  });

  followAcrossTabsToggle.addEventListener('change', e=>{
    settings.followAcrossTabs = e.target.checked;
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ followAcrossTabs: settings.followAcrossTabs });
    }
  });

  themeToggleBtn.addEventListener('click', ()=>{
    settings.theme = (settings.theme === 'light') ? 'dark' : 'light';
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ theme: settings.theme });
    }
    refreshThemeMiniLabels();
  });

  miniToggleBtn.addEventListener('click', ()=>{
    settings.miniFloat = !settings.miniFloat;
    if (chrome.runtime && chrome.runtime.id) {
      chrome.storage.local.set({ miniFloat: settings.miniFloat });
    }
  });

  document.getElementById('playBtn').addEventListener('click', ()=>sendCommand('play'));
  document.getElementById('pauseBtn').addEventListener('click',()=>sendCommand('pause'));
  document.getElementById('stopBtn').addEventListener('click', ()=>sendCommand('stop'));
  document.getElementById('prevBtn').addEventListener('click', ()=>sendCommand('previous'));
  document.getElementById('nextBtn').addEventListener('click', ()=>sendCommand('next'));

  openDebugBtn.addEventListener('click', ()=>{
    const url = chrome.runtime.getURL('debug.html');
    window.open(url, '_blank');
  });

  // 将底部的事件监听器移到DOMContentLoaded内部
  if (defaultVoiceSelect){
    defaultVoiceSelect.addEventListener('change', ()=>{
      settings.defaultVoice = defaultVoiceSelect.value;
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({defaultVoice: settings.defaultVoice});
      }
      popupLog('defaultVoice-change',{voice:settings.defaultVoice});
    });
  }
  if (chineseVoiceSelect){
    chineseVoiceSelect.addEventListener('change', ()=>{
      settings.chineseVoice = chineseVoiceSelect.value;
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({chineseVoice: settings.chineseVoice});
      }
      popupLog('chineseVoice-change',{voice:settings.chineseVoice});
    });
  }
  if (englishVoiceSelect){
    englishVoiceSelect.addEventListener('change', ()=>{
      settings.englishVoice = englishVoiceSelect.value;
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({englishVoice: settings.englishVoice});
      }
      popupLog('englishVoice-change',{voice:settings.englishVoice});
    });
  }
  const refreshBtn = document.getElementById('refreshVoicesBtn') || document.querySelector('[data-action="refreshVoices"]');
  if (refreshBtn){
    refreshBtn.addEventListener('click', ()=>{
      popupLog('refreshVoices-click',{});
    });
  }
  const masterToggleBtn = document.getElementById('masterSwitch') || document.querySelector('[data-action="masterSwitch"]');
  if (masterToggleBtn){
    masterToggleBtn.addEventListener('click', ()=>{
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.get(['masterEnabled'], data=>{
          const newVal = !data.masterEnabled;
          chrome.storage.local.set({masterEnabled:newVal});
          popupLog('masterToggle-click',{newVal});
          
          // 如果总开关被关闭，立即发送停止命令
          if (!newVal) {
            sendCommand('stop');
          }
        });
      }
    });
  }

  await loadVoices(false);
});



// IP13 injected: open input panel with fallback (no error bubble)
window.openInputPanel = async function(){
  try{
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) return;
    // 发送消息给content script，让它显示输入面板
    try {
      chrome.tabs.sendMessage(tab.id, { action: 'toggle-input-panel-ui' });
    } catch (messageError) {
      console.error('Failed to send message to content script:', messageError);
    }
  }catch(e){
    console.error('Failed to open input panel:', e);
  }
};
try{
  const el = document.querySelector('#btn-input-panel,[data-action="open-input-panel"],.btn-input-panel');
  if (el) el.addEventListener('click', ev => { ev.preventDefault(); window.openInputPanel(); });
}catch(e){}
