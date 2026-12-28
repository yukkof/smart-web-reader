(function(){
  if (window.__IP13_PANEL__) return; 
  window.__IP13_PANEL__ = true;

  // 初始化跨网页记忆同步
  function initCrossPageMemorySync() {
    console.log('ip_panel.js: Initializing cross-page memory sync');
    
    // 设置跨页面文本同步
    setupCrossPageTextSyncOnce();
    
    // 尝试从存储中恢复记忆点
    syncRaw();
  };

  // 延迟初始化跨网页记忆同步，确保页面完全加载
  setTimeout(() => {
    if (typeof initCrossPageMemorySync === 'function') {
      initCrossPageMemorySync();
    }
  }, 1000);

  // I18N text mapping
  const I18N_TEXTS = {
    zh: {
      title: "输入面板",
      voice: "语音",
      speed: "速度",
      pitch: "音调",
      volume: "音量",
      font: "字体",
      text: "文字",
      background: "背景",
      follow: "跟随阅读",
      single: "单段模式",
      highlight: "高亮",
      read: "朗读",
      pause: "暂停",
      stop: "停止",
      prev: "上一段",
      next: "下一段",
      export: "导出",
      close: "关闭",
      maximize: "最大化",
      restore: "恢复",
      openFile: "打开文件",
      placeholder: "在此粘贴要朗读的文本。双击一行：在'单段模式'下只朗读本段；取消勾选'单段模式'从本行朗读到结尾。"
    },
    en: {
      title: "Input Panel",
      voice: "Voice",
      speed: "Speed",
      pitch: "Pitch",
      volume: "Volume",
      font: "Font",
      text: "Text",
      background: "Background",
      follow: "Follow Reading",
      single: "Single Mode",
      highlight: "Highlight",
      read: "Read",
      pause: "Pause",
      stop: "Stop",
      prev: "Previous",
      next: "Next",
      export: "Export",
      close: "Close",
      maximize: "Maximize",
      restore: "Restore",
      openFile: "Open File",
      placeholder: "Paste the text you want to read here. Double-click a line: In 'Single Mode' only this paragraph is read; Uncheck 'Single Mode' to read from this line to the end."
    }
  };

  // Current language variable
  let currentLang = 'en';
  
  // Function to detect browser language
  function detectBrowserLanguage() {
    // Get browser language
    const browserLang = navigator.language || navigator.userLanguage || 'en';
    console.log('Browser language detected:', browserLang);
    
    // Check if it's Chinese (zh-CN, zh-TW, zh-HK, zh-SG, etc.)
    if (browserLang.startsWith('zh')) {
      console.log('Detected Chinese language, returning zh');
      return 'zh';
    }
    
    // Default to English for other languages
    console.log('Defaulting to English language');
    return 'en';
  }
  
  // Initialize language after DOM elements are ready
  function initializeLanguage() {
    try {
      let lang = 'en'; // Default to English
      
      // First try to get from storage
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['currentLang'], (result) => {
          if (result.currentLang) {
            lang = result.currentLang;
          } else {
            // If no stored language, detect browser language
            lang = detectBrowserLanguage();
            // Save detected language to storage
            chrome.storage.local.set({currentLang: lang});
          }
          currentLang = lang;
          console.log('Language initialized from chrome.storage:', lang);
          // Call switchLanguage now that all elements are initialized
          setTimeout(() => switchLanguage(lang), 100); // Add small delay to ensure DOM is ready
        });
      } else {
        // Fallback to localStorage if chrome.storage is not available
        lang = localStorage.getItem('currentLang');
        if (!lang) {
          // If no stored language, detect browser language
          lang = detectBrowserLanguage();
          // Save detected language to localStorage
          localStorage.setItem('currentLang', lang);
        }
        currentLang = lang;
        console.log('Language initialized from localStorage:', lang);
        // Call switchLanguage now that all elements are initialized
        setTimeout(() => switchLanguage(lang), 100); // Add small delay to ensure DOM is ready
      }
    } catch (e) {
      // Fallback to browser language detection if storage access fails
      console.error('Failed to get language from storage:', e);
      const lang = detectBrowserLanguage();
      currentLang = lang;
      console.log('Language initialized from browser detection:', lang);
      // Call switchLanguage now that all elements are initialized
      setTimeout(() => switchLanguage(lang), 100); // Add small delay to ensure DOM is ready
    }
  }

  // Get all button elements
  const winEl   = document.getElementById('ip13p-window');
  const ta      = document.getElementById('ip13p-text');
  const selVoice= document.getElementById('ip13p-voice');
  const rateEl  = document.getElementById('ip13p-rate');
  const pitchEl = document.getElementById('ip13p-pitch');
  const volEl   = document.getElementById('ip13p-vol');
  const fontSize= document.getElementById('ip13p-fontsize');
  const fgEl    = document.getElementById('ip13p-fg');
  const bgEl    = document.getElementById('ip13p-bg');
  const lockEl  = null; // Delete lock external reading function
  const followEl= document.getElementById('ip13p-follow');
  const singleEl= document.getElementById('ip13p-single');
  const hlEl    = document.getElementById('ip13p-hl');

  const btnRead   = document.getElementById('ip13p-read');
  const btnPrev   = document.getElementById('ip13p-prev');
  const btnNext   = document.getElementById('ip13p-next');
  const btnPause  = document.getElementById('ip13p-pause');
  const btnStop   = document.getElementById('ip13p-stop');
  const btnClose  = document.getElementById('ip13p-close');
  const btnMax    = document.getElementById('ip13p-max');
  const btnLangSwitch = document.getElementById('ip13p-lang-switch');
  const btnOpenFile = document.getElementById('ip13p-open-file');
  const btnSearch = document.getElementById('ip13p-search-btn');
  const btnClear = document.getElementById('ip13p-clear-btn');
  const searchInput = document.getElementById('ip13p-search-input');
  const searchPrevBtn = document.getElementById('ip13p-search-prev');
  const searchNextBtn = document.getElementById('ip13p-search-next');
  const searchCloseBtn = document.getElementById('ip13p-search-close');
  const searchControls = document.getElementById('ip13p-search-controls');
  const searchBtnMain = document.getElementById('ip13p-search-btn-main');
  const searchCount = document.getElementById('ip13p-search-count');
  
  // File input
  const fileInput = document.getElementById('ip13p-file-input');
  
  // Status display elements
  const lineInfoEl = document.getElementById('ip13p-line-info');
  const progressEl = document.getElementById('ip13p-progress');
  const statusTextEl = document.getElementById('ip13p-status-text');
  
  // Play indicator element
  const playIndicatorEl = document.getElementById('ip13p-play-indicator');
  
  // Slider value display elements
  const rateValueEl = document.getElementById('ip13p-rate-value');
  const pitchValueEl = document.getElementById('ip13p-pitch-value');
  const volValueEl = document.getElementById('ip13p-vol-value');
  
  // Current encoding
  let currentEncoding = 'UTF-8';
  
  // 搜索相关变量
  let searchResults = [];
  let currentSearchIndex = -1;
  let isSearchMode = false;
  let originalText = null; // 保存原始文本，用于搜索时重新排列
  
  let isMaximized = false;

  // 音量过滤器相关变量
  let isFilterEnabled = false;
  let originalSpeechSynthesisSpeak = null;

  // 初始化音量过滤器
  function initVolumeFilter() {
    try {
      // 保存原始的speechSynthesis.speak方法
      originalSpeechSynthesisSpeak = window.speechSynthesis.speak;
      
      // 重写speechSynthesis.speak方法
      window.speechSynthesis.speak = function(utterance) {
        // 获取当前音量滑块的值
        const volSlider = document.getElementById('ip13p-vol');
        const volumeValue = parseFloat(volSlider ? volSlider.value : '1') || 1;
        
        // 直接设置utterance的音量
        utterance.volume = volumeValue;
        
        console.log('音量过滤器已应用，音量设置为:', volumeValue);
        
        // 调用原始的speak方法
        originalSpeechSynthesisSpeak.call(window.speechSynthesis, utterance);
      };
      
      isFilterEnabled = true;
      console.log('音量过滤器已初始化');
    } catch (error) {
      console.error('初始化音量过滤器失败:', error);
      isFilterEnabled = false;
    }
  }

  // 初始化音量滑块事件监听器
  function initVolumeSliderListener() {
    if (!volEl) return;
    
    volEl.addEventListener('input', function(e) {
      const newVolume = parseFloat(e.target.value);
      console.log('音量滑块值已更改:', newVolume);
      
      // 更新音量显示
      if (volValueEl) {
        volValueEl.textContent = newVolume.toFixed(1);
      }
      
      // 保存设置
      savePrefs();
      
      // 如果当前处于分段播放模式，直接应用新音量到当前段落
      if (isSegmentedMode && currentSegmentUtterance) {
        console.log('分段播放模式，更新当前段落音量:', newVolume);
        
        // 如果音量为0，暂停播放而不是中断
        if (newVolume === 0) {
          if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
            window.speechSynthesis.pause();
            console.log('音量调至0，已暂停播放');
            
            // 音量为0时隐藏播放状态指示器
            if (playIndicatorEl) {
              playIndicatorEl.style.display = 'none';
              playIndicatorEl.classList.remove('playing');
            }
          }
        } else {
          // 如果之前因为音量为0而暂停，现在恢复播放
          if (window.speechSynthesis.paused && currentSegmentUtterance.volume === 0) {
            window.speechSynthesis.resume();
            console.log('音量从0恢复，已恢复播放');
            
            // 音量从0恢复时显示播放状态指示器
            if (playIndicatorEl) {
              playIndicatorEl.style.display = 'flex';
              playIndicatorEl.classList.add('playing');
            }
          }
          
          currentSegmentUtterance.volume = newVolume;
          segmentVolume = newVolume;
          console.log(`段落音量已更新为: ${newVolume}`);
        }
        return;
      }
      
      // 如果当前有语音在播放，直接调整音量
      if (window.speechSynthesis.speaking || window.speechSynthesis.paused) {
        console.log('正在播放语音，应用新音量设置:', newVolume);
        
        // 如果音量为0，暂停播放而不是中断
        if (newVolume === 0) {
          if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
            window.speechSynthesis.pause();
            console.log('音量调至0，已暂停播放');
            
            // 音量为0时隐藏播放状态指示器
            if (playIndicatorEl) {
              playIndicatorEl.style.display = 'none';
              playIndicatorEl.classList.remove('playing');
            }
          }
        } else {
          // 如果之前因为音量为0而暂停，现在恢复播放
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
            console.log('音量从0恢复，已恢复播放');
            
            // 音量从0恢复时显示播放状态指示器
            if (playIndicatorEl) {
              playIndicatorEl.style.display = 'flex';
              playIndicatorEl.classList.add('playing');
            }
          }
          
          // 获取当前播放的所有utterance
          const utterances = window.speechSynthesis.getUtterances();
          
          // 直接设置所有正在播放的utterance的音量
          if (utterances && utterances.length > 0) {
            for (const utterance of utterances) {
              utterance.volume = newVolume;
            }
            console.log(`已更新所有播放中的utterance音量为: ${newVolume}`);
          }
        }
      } else {
        console.log('当前没有语音在播放');
      }
    });
  }
  
  // 初始化速度滑块监听器
  function initRateSliderListener() {
    if (!rateEl) return;
    
    rateEl.addEventListener('input', function(e) {
      const newRate = parseFloat(e.target.value);
      
      // 更新速度显示
      if (rateValueEl) {
        rateValueEl.textContent = newRate.toFixed(1);
      }
      
      // 保存设置
      savePrefs();
    });
  }
  
  // 初始化音调滑块监听器
  function initPitchSliderListener() {
    if (!pitchEl) return;
    
    pitchEl.addEventListener('input', function(e) {
      const newPitch = parseFloat(e.target.value);
      
      // 更新音调显示
      if (pitchValueEl) {
        pitchValueEl.textContent = newPitch.toFixed(1);
      }
      
      // 保存设置
      savePrefs();
    });
  }

  // 启用/禁用音量过滤器
  function toggleVolumeFilter(enable) {
    if (enable && !isFilterEnabled) {
      initVolumeFilter();
    } else if (!enable && isFilterEnabled) {
      // 恢复原始的speak方法
      if (originalSpeechSynthesisSpeak) {
        window.speechSynthesis.speak = originalSpeechSynthesisSpeak;
      }
      
      isFilterEnabled = false;
      console.log('音量过滤器已禁用');
    }
  }

  // 清除按钮功能
  function initClearButton() {
    if (!btnClear) return;
    
    btnClear.addEventListener('click', () => {
      // 设置用户操作标志，防止自动同步覆盖
      window.isUserAction = true;
      
      // 添加白色光晕效果
      if (btnClear) {
        btnClear.classList.add('white-glow');
        setTimeout(() => {
          btnClear.classList.remove('white-glow');
        }, 1000);
      }
      
      // 直接清空文本，不显示确认对话框
      ta.value = '';
      clearSearchHighlights();
      searchResults = [];
      currentSearchIndex = -1;
      isSearchMode = false;
      
      // 保存空文本到存储
      autoSave();
      
      // 5秒后重置用户操作标志，给足够时间让同步完成
      setTimeout(() => {
        window.isUserAction = false;
      }, 5000);
      
      console.log('Text cleared');
    });
  }
  
  // 搜索功能初始化
  function initSearchFunctionality() {
    if (!btnSearch || !searchInput || !searchControls) return;
    
    // 搜索按钮点击事件
    btnSearch.addEventListener('click', () => {
      // 添加白色光晕效果
      if (btnSearch) {
        btnSearch.classList.add('white-glow');
        setTimeout(() => {
          btnSearch.classList.remove('white-glow');
        }, 1000);
      }
      
      if (searchControls.style.display === 'flex') {
        // 如果搜索框已显示，则隐藏
        searchControls.style.display = 'none';
        clearSearchHighlights();
        isSearchMode = false;
      } else {
        // 显示搜索框
        searchControls.style.display = 'flex';
        searchInput.focus();
      }
    });
    
    // 搜索输入框回车事件
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        performSearch();
      } else if (e.key === 'Escape') {
        searchControls.style.display = 'none';
        clearSearchHighlights();
        isSearchMode = false;
      }
    });
    
    // 搜索按钮点击事件
    if (searchBtnMain) {
      searchBtnMain.addEventListener('click', performSearch);
    }
    
    // 上一个/下一个按钮点击事件
    if (searchPrevBtn) {
      searchPrevBtn.addEventListener('click', navigateToPreviousResult);
    }
    
    if (searchNextBtn) {
      searchNextBtn.addEventListener('click', navigateToNextResult);
    }
    
    // 关闭按钮点击事件
    if (searchCloseBtn) {
      searchCloseBtn.addEventListener('click', () => {
        searchControls.style.display = 'none';
        clearSearchHighlights();
        isSearchMode = false;
      });
    }
  }
  
  // 执行搜索
  function performSearch() {
    const searchTerm = searchInput.value.trim();
    if (!searchTerm) {
      clearSearchHighlights();
      searchResults = [];
      currentSearchIndex = -1;
      isSearchMode = false;
      // 恢复原始文本
      if (originalText) {
        ta.value = originalText;
        originalText = null;
      }
      return;
    }
    
    // 保存原始文本（仅在第一次搜索时）
    if (!originalText) {
      originalText = ta.value;
    }
    
    // 清除之前的高亮
    clearSearchHighlights();
    
    // 获取文本内容（使用原始文本）
    const text = originalText || ta.value;
    
    // 搜索所有匹配项
    searchResults = [];
    let match;
    const regex = new RegExp(escapeRegExp(searchTerm), 'gi');
    
    while ((match = regex.exec(text)) !== null) {
      searchResults.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[0]
      });
    }
    
    if (searchResults.length > 0) {
      isSearchMode = true;
      currentSearchIndex = 0;
      highlightSearchResults();
      navigateToSearchResult(0);
      console.log(`Found ${searchResults.length} matches for "${searchTerm}"`);
    } else {
      isSearchMode = false;
      console.log(`No matches found for "${searchTerm}"`);
    }
  }
  
  // 高亮搜索结果
  function highlightSearchResults() {
    if (!isSearchMode || searchResults.length === 0) return;
    
    // 由于textarea不支持HTML高亮，我们使用选区来模拟高亮效果
    // 当前选中的搜索结果会被选中，其他结果通过导航时显示
    // 我们已经通过navigateToSearchResult设置了选区，这里不需要额外操作
  }
  
  // 清除搜索高亮
  function clearSearchHighlights() {
    // 清除选区
    if (ta) {
      ta.setSelectionRange(0, 0);
    }
  }
  
  // 导航到指定搜索结果
  function navigateToSearchResult(index) {
    if (!isSearchMode || searchResults.length === 0 || index < 0 || index >= searchResults.length) {
      return;
    }
    
    currentSearchIndex = index;
    const result = searchResults[index];
    
    // 确保我们有原始文本
    if (!originalText) {
      originalText = ta.value;
    }
    
    // 计算搜索结果所在行的行号
    const textBeforeResult = originalText.substring(0, result.start);
    const linesBeforeResult = textBeforeResult.split('\n').length - 1;
    
    // 计算该行之前的所有文本长度
    const lines = originalText.split('\n');
    let charsBeforeLine = 0;
    for (let i = 0; i < linesBeforeResult; i++) {
      charsBeforeLine += lines[i].length + 1; // +1 for newline character
    }
    
    // 计算结果在当前行中的位置
    const resultInLinePosition = result.start - charsBeforeLine;
    
    // 重新构建文本，将包含搜索结果的行移动到第一行
    const linesAfter = [];
    const linesBefore = [];
    
    // 分割文本为三部分：目标行之前、目标行、目标行之后
    for (let i = 0; i < lines.length; i++) {
      if (i < linesBeforeResult) {
        linesBefore.push(lines[i]);
      } else if (i === linesBeforeResult) {
        // 这是包含搜索结果的行，保持不变
        linesAfter.push(lines[i]);
      } else {
        linesAfter.push(lines[i]);
      }
    }
    
    // 重新排列文本，使包含搜索结果的行成为第一行
    const newText = linesAfter.join('\n') + (linesBefore.length > 0 ? '\n' + linesBefore.join('\n') : '');
    
    // 更新文本区域内容
    ta.value = newText;
    
    // 重新计算搜索结果在新文本中的位置
    const newResultStart = resultInLinePosition;
    const newResultEnd = newResultStart + (result.end - result.start);
    
    // 更新搜索结果数组中的位置
    searchResults[index].start = newResultStart;
    searchResults[index].end = newResultEnd;
    
    // 设置选区到新的搜索结果位置
    ta.focus();
    ta.setSelectionRange(newResultStart, newResultEnd);
    
    // 滚动到顶部，确保搜索结果在第一行
    ta.scrollTop = 0;
    
    // 更新搜索结果统计显示
    updateSearchResultsDisplay();
    
    console.log(`Navigated to search result ${index + 1}/${searchResults.length}: "${result.text}"`);
  }
  
  // 导航到上一个搜索结果
  function navigateToPreviousResult() {
    if (!isSearchMode || searchResults.length === 0) return;
    
    const newIndex = currentSearchIndex > 0 ? currentSearchIndex - 1 : searchResults.length - 1;
    navigateToSearchResult(newIndex);
  }
  
  // 导航到下一个搜索结果
  function navigateToNextResult() {
    if (!isSearchMode || searchResults.length === 0) return;
    
    const newIndex = currentSearchIndex < searchResults.length - 1 ? currentSearchIndex + 1 : 0;
    navigateToSearchResult(newIndex);
  }
  
  // 转义正则表达式特殊字符
  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  
  // 更新搜索结果统计显示
  function updateSearchResultsDisplay() {
    const searchCount = document.getElementById('ip13p-search-count');
    if (searchCount && isSearchMode && searchResults.length > 0) {
      searchCount.textContent = `${currentSearchIndex + 1}/${searchResults.length}`;
    } else if (searchCount) {
      searchCount.textContent = '';
    }
  }
    // Language switching function
  function switchLanguage(lang) {
    // Update current language
    currentLang = lang || 'en';
    const texts = I18N_TEXTS[currentLang];
    
    console.log(`Switching language to ${currentLang}, texts:`, texts);
    
    // Update HTML document language attribute
    document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
    
    // Update title
    const titleEl = document.querySelector('#ip13p-title span');
    if (titleEl) {
      titleEl.textContent = texts.title;
      console.log(`Updated title to: ${texts.title}`);
    } else {
      console.log('Title element not found');
    }
    
    // Update document title as well
    document.title = texts.title || 'Input Panel';
    
    // Update toolbar labels
    const labels = document.querySelectorAll('.ip13p-toolbar label');
    console.log(`Found ${labels.length} labels to update`);
    labels.forEach(label => {
      // Get all text nodes in the label
      const textNodes = Array.from(label.childNodes).filter(node => node.nodeType === Node.TEXT_NODE);
      
      // Update based on the input element id or text content
      const input = label.querySelector('input, select');
      if (input) {
        switch(input.id) {
          case 'ip13p-voice':
            // Always update the text node
            if (textNodes.length > 0) {
              textNodes[0].textContent = texts.voice + ' ';
            } else {
              // If no text node exists, add one before the input
              input.insertAdjacentText('beforebegin', texts.voice + ' ');
            }
            break;
          case 'ip13p-rate':
            // Always update the text node
            if (textNodes.length > 0) {
              textNodes[0].textContent = texts.speed + ' ';
            } else {
              // If no text node exists, add one before the input
              input.insertAdjacentText('beforebegin', texts.speed + ' ');
            }
            break;
          case 'ip13p-pitch':
            // Always update the text node
            if (textNodes.length > 0) {
              textNodes[0].textContent = texts.pitch + ' ';
            } else {
              // If no text node exists, add one before the input
              input.insertAdjacentText('beforebegin', texts.pitch + ' ');
            }
            break;
          case 'ip13p-vol':
            // Always update the text node
            if (textNodes.length > 0) {
              textNodes[0].textContent = texts.volume + ' ';
            } else {
              // If no text node exists, add one before the input
              input.insertAdjacentText('beforebegin', texts.volume + ' ');
            }
            break;
          case 'ip13p-fontsize':
            // Always update the text node
            if (textNodes.length > 0) {
              textNodes[0].textContent = texts.font + ' ';
            } else {
              // If no text node exists, add one before the input
              input.insertAdjacentText('beforebegin', texts.font + ' ');
            }
            break;
          case 'ip13p-fg':
            // Always update the text node
            if (textNodes.length > 0) {
              textNodes[0].textContent = texts.text + ' ';
            } else {
              // If no text node exists, add one before the input
              input.insertAdjacentText('beforebegin', texts.text + ' ');
            }
            break;
          case 'ip13p-bg':
            // Always update the text node
            if (textNodes.length > 0) {
              textNodes[0].textContent = texts.background + ' ';
            } else {
              // If no text node exists, add one before the input
              input.insertAdjacentText('beforebegin', texts.background + ' ');
            }
            break;
          case 'ip13p-hl':
            // Always update the text node
            if (textNodes.length > 0) {
              textNodes[0].textContent = texts.highlight + ' ';
            } else {
              // If no text node exists, add one before the input
              input.insertAdjacentText('beforebegin', texts.highlight + ' ');
            }
            break;
          case 'ip13p-follow':
            // For checkbox labels, update the text after the checkbox
            const followTextNodes = Array.from(label.childNodes).filter(node => 
              node.nodeType === Node.TEXT_NODE && node.textContent.trim()
            );
            // Always update the text node
            if (followTextNodes.length > 0) {
              followTextNodes[0].textContent = ' ' + texts.follow;
            } else {
              // If no text node exists, add one after the checkbox
              input.insertAdjacentText('afterend', ' ' + texts.follow);
            }
            break;
          case 'ip13p-single':
            // For checkbox labels, update the text after the checkbox
            const singleTextNodes = Array.from(label.childNodes).filter(node => 
              node.nodeType === Node.TEXT_NODE && node.textContent.trim()
            );
            // Always update the text node
            if (singleTextNodes.length > 0) {
              singleTextNodes[0].textContent = ' ' + texts.single;
            } else {
              // If no text node exists, add one after the checkbox
              input.insertAdjacentText('afterend', ' ' + texts.single);
            }
            break;
        }
      }
    });
    
    // Update button icons and titles
    if (typeof btnRead !== 'undefined') {
      btnRead.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>';
      btnRead.title = texts.read;
    }
    
    if (typeof btnPause !== 'undefined') {
      btnPause.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="3" height="16"/><rect x="15" y="4" width="3" height="16"/></svg>';
      btnPause.title = texts.pause;
    }
    
    if (typeof btnStop !== 'undefined') {
      btnStop.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="6" width="12" height="12"/></svg>';
      btnStop.title = texts.stop;
    }
    
    if (typeof btnPrev !== 'undefined') {
      btnPrev.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="19 20 9 12 19 4 19 20"/><rect x="5" y="4" width="2" height="16"/></svg>';
      btnPrev.title = texts.prev;
    }
    
    if (typeof btnNext !== 'undefined') {
      btnNext.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 4 5 20 15 12 5 4"/><rect x="17" y="4" width="2" height="16"/></svg>';
      btnNext.title = texts.next;
    }
    
    if (typeof btnClose !== 'undefined') {
      btnClose.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>';
      btnClose.title = texts.close;
    }
    
    if (typeof btnMax !== 'undefined') {
      // 根据当前最大化状态设置正确的图标
      if (typeof isMaximized !== 'undefined' && isMaximized) {
        btnMax.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
      } else {
        btnMax.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
      }
      btnMax.title = typeof isMaximized !== 'undefined' && isMaximized ? texts.restore : texts.maximize;
    }
    
    // Update new buttons
    if (btnOpenFile) {
      btnOpenFile.title = texts.openFile;
    }
    
    // Update textarea placeholder
    if (ta) ta.placeholder = texts.placeholder;
    
    // Update font size label
    const fontSizeLabel = document.querySelector('label:has(#ip13p-fontsize)');
    if (fontSizeLabel) {
      const textNodes = Array.from(fontSizeLabel.childNodes).filter(node => node.nodeType === Node.TEXT_NODE);
      if (textNodes.length > 1) {
        textNodes[1].textContent = ' px';
      }
    }
    
    // Update line info display
    const lineInfoEl = document.getElementById('ip13p-line-info');
    if (lineInfoEl) {
      // Get current line info text and update with correct language
      const currentText = lineInfoEl.textContent;
      const match = currentText.match(/(\d+)\/(\d+)\s*(.*)/);
      if (match) {
        const linesText = currentLang === 'zh' ? '行' : 'Lines';
        lineInfoEl.textContent = `${match[1]}/${match[2]} ${linesText}`;
      }
    }
    
    console.log(`Language switched to ${currentLang} (${texts.title})`);
  }
  
  // Expose switchLanguage function to global scope for external access
  window.switchLanguage = switchLanguage;

  // Listen for language change messages
  window.addEventListener('message', function(event) {
    if (event.data && event.data.type === 'LANGUAGE_CHANGE') {
      switchLanguage(event.data.lang);
    }
  });
  
  // Listen for language change events from parent document
  window.addEventListener('languageChange', function(event) {
    if (event.detail && event.detail.lang) {
      switchLanguage(event.detail.lang);
    }
  });
  
  // Notify parent window that panel is ready
  if (window.opener) {
    window.opener.postMessage({type: 'PANEL_READY'}, '*');
  }

  // Real-time color update - add element existence check
  if (fgEl) fgEl.addEventListener('input', applyLook);
  if (bgEl) bgEl.addEventListener('input', applyLook);
  if (hlEl) hlEl.addEventListener('input', applyLook);
  if (fontSize) fontSize.addEventListener('input', applyLook);

  // Add element existence check
  if (ta) {
    // 添加输入事件监听，设置用户操作标志
    ta.addEventListener('input', () => {
      // 设置用户操作标志，防止自动同步覆盖用户输入
      window.isUserAction = true;
      
      // 调用同步函数
      syncRaw();
      
      // 3秒后重置用户操作标志
      setTimeout(() => {
        window.isUserAction = false;
      }, 3000);
    }, {passive:true});
    
    ta.addEventListener('paste', () => {
      // 设置用户操作标志，防止自动同步覆盖用户输入
      window.isUserAction = true;
      
      setTimeout(() => {
        syncRaw();
        
        // 3秒后重置用户操作标志
        setTimeout(() => {
          window.isUserAction = false;
        }, 3000);
      }, 30);
    }, {passive:true});
    
    // Add event listeners to update status display
    ta.addEventListener('input', updateStatusDisplay, {passive:true});
    ta.addEventListener('keyup', updateStatusDisplay, {passive:true});
    ta.addEventListener('click', updateStatusDisplay, {passive:true});
  }

  let normalRect = null;

  function maximizeWindow(){
    if (isMaximized) return;
    // Find panel element
    const panel = document.getElementById('tts-ip-panel') || winEl;
    if (!panel) return;
    
    const r = panel.getBoundingClientRect();
    normalRect = {
      left:  r.left,
      top:   r.top,
      width: r.width,
      height:r.height,
      radius: panel.style.borderRadius || ''
    };
    panel.style.left  = '0px';
    panel.style.top   = '0px';
    panel.style.width = '100%';
    panel.style.height= '100%';
    panel.style.borderRadius = '0';
    panel.style.resize = 'none';
    isMaximized = true;
    // 更新最大化按钮图标
    switchLanguage(currentLang);
  }

  function restoreWindow(){
    if (!isMaximized) return;
    // Find panel element
    const panel = document.getElementById('tts-ip-panel') || winEl;
    if (!panel) return;
    
    if (normalRect){
      panel.style.left  = normalRect.left  + 'px';
      panel.style.top   = normalRect.top   + 'px';
      panel.style.width = normalRect.width + 'px';
      panel.style.height= normalRect.height+ 'px';
      panel.style.borderRadius = normalRect.radius || '12px';
    }
    panel.style.resize = 'both';
    isMaximized = false;
    // 更新最大化按钮图标
    switchLanguage(currentLang);
  }

  if (btnMax){
    btnMax.addEventListener('click', ()=>{
      if (isMaximized) restoreWindow(); else maximizeWindow();
    });
  }

  // 语言切换按钮事件处理
  if (btnLangSwitch) {
    btnLangSwitch.addEventListener('click', () => {
      // 切换语言
      const newLang = currentLang === 'zh' ? 'en' : 'zh';
      currentLang = newLang;
      
      // 保存语言设置到存储
      try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
          chrome.storage.local.set({currentLang: newLang});
        } else {
          localStorage.setItem('currentLang', newLang);
        }
      } catch (e) {
        console.error('Failed to save language preference:', e);
      }
      
      // 应用语言切换
      switchLanguage(newLang);
      
      // 更新按钮标题
      btnLangSwitch.title = newLang === 'zh' ? '切换语言/Change Language' : '切换语言/Change Language';
    });
  }

  const PKEY = 'ip13_panel_prefs_ws';

  function savePrefs(){
    try {
      const prefs = {
        voice: selVoice ? selVoice.value : '',
        rate:  rateEl ? rateEl.value : '1',
        pitch: pitchEl ? pitchEl.value : '1',
        vol:   volEl ? volEl.value : '1',
        fontSize: fontSize ? fontSize.value : 16,
        fg:    fgEl ? fgEl.value : '#e5e7eb',
        bg:    bgEl ? bgEl.value : '#0b1220',
        follow: !!(followEl && followEl.checked),
        single: !!(singleEl && singleEl.checked),
        hl: hlEl ? hlEl.value : '#fbbf24'
      };
      
      // 添加时间戳，用于跨页面同步检测
      prefs.timestamp = Date.now();
      
      // 优先使用chrome.storage.local保存偏好设置
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({
          [PKEY]: prefs,
          currentEncoding: currentEncoding
        }, () => {
          if (chrome.runtime.lastError) {
            console.error('Chrome storage error:', chrome.runtime.lastError);
            // 如果chrome.storage失败，尝试使用localStorage
            try {
              localStorage.setItem(PKEY, JSON.stringify(prefs));
              localStorage.setItem('currentEncoding', currentEncoding);
              localStorage.setItem('prefs_timestamp', prefs.timestamp);
              console.log('Preferences saved to localStorage (fallback)');
            } catch (le) {
              console.error('Failed to save preferences to localStorage:', le);
            }
          } else {
            console.log('Preferences saved to chrome.storage');
            // 同时保存到localStorage，用于跨页面同步
            try {
              localStorage.setItem(PKEY, JSON.stringify(prefs));
              localStorage.setItem('currentEncoding', currentEncoding);
              localStorage.setItem('prefs_timestamp', prefs.timestamp);
              console.log('Preferences also saved to localStorage for cross-page sync');
            } catch (le) {
              console.log('Failed to save backup to localStorage:', le);
            }
          }
        });
      } else {
        // 如果chrome.storage不可用，使用localStorage
        localStorage.setItem(PKEY, JSON.stringify(prefs));
        localStorage.setItem('currentEncoding', currentEncoding);
        localStorage.setItem('prefs_timestamp', prefs.timestamp);
        console.log('Preferences saved to localStorage');
      }
    } catch (e) {
      console.error('Failed to save preferences:', e);
      // 尝试使用localStorage作为最后的fallback
      try {
        const prefs = {
          voice: selVoice ? selVoice.value : '',
          rate:  rateEl ? rateEl.value : '1',
          pitch: pitchEl ? pitchEl.value : '1',
          vol:   volEl ? volEl.value : '1',
          fontSize: fontSize ? fontSize.value : 16,
          fg:    fgEl ? fgEl.value : '#e5e7eb',
          bg:    bgEl ? bgEl.value : '#0b1220',
          follow: !!(followEl && followEl.checked),
          single: !!(singleEl && singleEl.checked),
          hl: hlEl ? hlEl.value : '#fbbf24',
          timestamp: Date.now()
        };
        localStorage.setItem(PKEY, JSON.stringify(prefs));
        localStorage.setItem('currentEncoding', currentEncoding);
        localStorage.setItem('prefs_timestamp', prefs.timestamp);
        console.log('Preferences saved to localStorage (fallback)');
      } catch (le) {
        console.error('Failed to save preferences to localStorage:', le);
      }
    }
  }
  
  // 跨页面语音设置同步函数
  function setupCrossPagePrefsSync() {
    // 监听localStorage变化，实现跨页面同步
    window.addEventListener('storage', (e) => {
      if (e.key === PKEY && e.newValue) {
        try {
          const newPrefs = JSON.parse(e.newValue);
          if (newPrefs.timestamp) {
            const currentTimestamp = localStorage.getItem('prefs_timestamp') || '0';
            // 只有当新设置的时间戳更新时才应用
            if (parseInt(newPrefs.timestamp) > parseInt(currentTimestamp)) {
              console.log('Detected preference changes in another tab, applying them');
              applyPrefs(newPrefs);
              localStorage.setItem('prefs_timestamp', newPrefs.timestamp);
            }
          }
        } catch (err) {
          console.error('Failed to parse preferences from storage event:', err);
        }
      } else if (e.key === 'currentEncoding' && e.newValue) {
        currentEncoding = e.newValue;
        if (typeof selectEncoding === 'function') {
          selectEncoding(currentEncoding, false);
        }
      }
    });
    
    // 不再设置定期检查偏好设置变化的定时器，避免输入面板不停同步
    // 仅在页面加载时检查一次偏好设置变化
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      // 初始检查
      chrome.storage.local.get([PKEY, 'currentEncoding'], (data) => {
        if (chrome.runtime.lastError) {
          console.error('Chrome storage error:', chrome.runtime.lastError);
          return;
        }
        
        if (data[PKEY] && data[PKEY].timestamp) {
          const currentTimestamp = localStorage.getItem('prefs_timestamp') || '0';
          // 只有当新设置的时间戳更新时才应用
          if (parseInt(data[PKEY].timestamp) > parseInt(currentTimestamp)) {
            console.log('Detected preference changes in chrome.storage, applying them');
            applyPrefs(data[PKEY]);
            localStorage.setItem('prefs_timestamp', data[PKEY].timestamp);
            
            // 同步到localStorage
            try {
              localStorage.setItem(PKEY, JSON.stringify(data[PKEY]));
              if (data.currentEncoding) {
                localStorage.setItem('currentEncoding', data.currentEncoding);
              }
            } catch (le) {
              console.log('Failed to sync preferences to localStorage:', le);
            }
          }
        }
        
        if (data.currentEncoding && data.currentEncoding !== currentEncoding) {
          currentEncoding = data.currentEncoding;
          if (typeof selectEncoding === 'function') {
            selectEncoding(currentEncoding, false);
          }
          localStorage.setItem('currentEncoding', currentEncoding);
        }
      });
      
      // 不再设置定期检查定时器
      // setInterval(() => { ... }, 3000);
    }
  }
  
  // 应用偏好设置到UI
  function applyPrefs(prefs) {
    if (rateEl && prefs.rate) rateEl.value = prefs.rate;
    if (pitchEl && prefs.pitch) pitchEl.value = prefs.pitch;
    if (volEl && prefs.vol) volEl.value = prefs.vol;
    if (fontSize && prefs.fontSize) fontSize.value = prefs.fontSize;
    if (fgEl && prefs.fg) fgEl.value = prefs.fg;
    if (bgEl && prefs.bg) bgEl.value = prefs.bg;
    if (followEl && 'follow' in prefs) followEl.checked = !!prefs.follow;
    if (singleEl && 'single' in prefs) singleEl.checked = !!prefs.single;
    if (hlEl && prefs.hl) hlEl.value = prefs.hl;
    
    // 更新滑块值显示
    if (rateValueEl && prefs.rate) rateValueEl.textContent = prefs.rate;
    if (pitchValueEl && prefs.pitch) pitchValueEl.textContent = prefs.pitch;
    if (volValueEl && prefs.vol) volValueEl.textContent = prefs.vol;
    
    // 应用外观设置
    applyLook();
    
    // 应用语音设置
    if (prefs.voice && selVoice) {
      refreshVoices(() => {
        // 检查语音是否在列表中
        let voiceFound = false;
        for (let i = 0; i < selVoice.options.length; i++) {
          if (selVoice.options[i].value === prefs.voice) {
            selVoice.value = prefs.voice;
            voiceFound = true;
            break;
          }
        }
        
        // 如果找不到保存的语音，使用自动选择
        if (!voiceFound) {
          autoPickVoice();
        }
      });
    }
    
    console.log('Applied preferences from another tab:', prefs);
  }

  function applyLook(){
    if (!ta) return;
    ta.style.fontSize  = (parseInt(fontSize ? fontSize.value : 16)|0)+'px';
    ta.style.color     = fgEl ? fgEl.value : '#e5e7eb';
    ta.style.background= bgEl ? bgEl.value : '#0b1220';
    if (hlEl){
      ta.style.setProperty('--ip13p-hl', hlEl.value);
    }
  }
  function loadPrefs(){
    try {
      // 优先尝试从chrome.storage.local加载偏好设置
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get([PKEY, 'currentEncoding'], d=>{
          const p = d[PKEY] || {};
          if (rateEl) rateEl.value   = p.rate  || '1';
          if (pitchEl) pitchEl.value  = p.pitch || '1';
          if (volEl) volEl.value    = p.vol   || '1';
          if (fontSize) fontSize.value = p.fontSize || 16;
          if (fgEl) fgEl.value     = p.fg || '#e5e7eb';
          if (bgEl) bgEl.value     = p.bg || '#0b1220';
          if (followEl) followEl.checked = ('follow' in p) ? !!p.follow : true;
          if (singleEl) singleEl.checked = ('single' in p) ? !!p.single : false; // Default single paragraph mode unchecked
          if (hlEl)     hlEl.value = p.hl || '#fbbf24';
          
          // 更新滑块值显示
          if (rateValueEl) rateValueEl.textContent = p.rate || '1';
          if (pitchValueEl) pitchValueEl.textContent = p.pitch || '1';
          if (volValueEl) volValueEl.textContent = p.vol || '1';
          
          // Load saved encoding setting
          if (d.currentEncoding) {
            currentEncoding = d.currentEncoding;
            selectEncoding(currentEncoding, false); // Don't save to storage
          }
          
          applyLook();
          
          // 确保语音选择器完全初始化后再设置语音值
          refreshVoices(()=>{
            if (p.voice && selVoice) {
              // 检查语音是否在列表中
              let voiceFound = false;
              for (let i = 0; i < selVoice.options.length; i++) {
                if (selVoice.options[i].value === p.voice) {
                  selVoice.value = p.voice;
                  voiceFound = true;
                  break;
                }
              }
              
              // 如果找不到保存的语音，使用自动选择
              if (!voiceFound) {
                autoPickVoice();
              }
            } else {
              autoPickVoice();
            }
            
            // 标记偏好设置已加载完成
            window.prefsLoaded = true;
            console.log('偏好设置已加载完成');
          });
          
          // Initialize status display
          updateStatusDisplay();
        });
      } else {
        // 如果chrome.storage不可用，尝试从localStorage加载
        loadPrefsFromLocalStorage();
      }
    } catch (e) {
      console.error('Failed to load preferences:', e);
      // 尝试从localStorage加载
      loadPrefsFromLocalStorage();
    }
  }
  
  // 从localStorage加载偏好设置的辅助函数
  function loadPrefsFromLocalStorage() {
    try {
      let p = {};
      let savedEncoding = null;
      
      // 尝试从localStorage获取偏好设置
      const savedPrefs = localStorage.getItem(PKEY);
      if (savedPrefs) {
        p = JSON.parse(savedPrefs);
      }
      
      // 尝试从localStorage获取编码设置
      savedEncoding = localStorage.getItem('currentEncoding');
      
      // 应用偏好设置
      if (rateEl) rateEl.value   = p.rate  || '1';
      if (pitchEl) pitchEl.value  = p.pitch || '1';
      if (volEl) volEl.value    = p.vol   || '1';
      if (fontSize) fontSize.value = p.fontSize || 16;
      if (fgEl) fgEl.value     = p.fg || '#e5e7eb';
      if (bgEl) bgEl.value     = p.bg || '#0b1220';
      if (followEl) followEl.checked = ('follow' in p) ? !!p.follow : true;
      if (singleEl) singleEl.checked = ('single' in p) ? !!p.single : false;
      if (hlEl)     hlEl.value = p.hl || '#fbbf24';
      
      // 更新滑块值显示
      if (rateValueEl) rateValueEl.textContent = p.rate || '1';
      if (pitchValueEl) pitchValueEl.textContent = p.pitch || '1';
      if (volValueEl) volValueEl.textContent = p.vol || '1';
      
      // 加载保存的编码设置
      if (savedEncoding) {
        currentEncoding = savedEncoding;
        // 检查selectEncoding函数是否已定义
        if (typeof selectEncoding === 'function') {
          selectEncoding(currentEncoding, false);
        } else {
          // 如果selectEncoding函数还未定义，延迟调用
          setTimeout(() => {
            if (typeof selectEncoding === 'function') {
              selectEncoding(currentEncoding, false);
            }
          }, 500);
        }
      }
      
      applyLook();
      refreshVoices(()=>{
        if (p.voice && selVoice) {
          // 检查语音是否在列表中
          let voiceFound = false;
          for (let i = 0; i < selVoice.options.length; i++) {
            if (selVoice.options[i].value === p.voice) {
              selVoice.value = p.voice;
              voiceFound = true;
              break;
            }
          }
          
          // 如果找不到保存的语音，使用自动选择
          if (!voiceFound) {
            autoPickVoice();
          }
        } else {
          autoPickVoice();
        }
        
        // 标记偏好设置已加载完成
        window.prefsLoaded = true;
        console.log('偏好设置已从localStorage加载完成');
      });
      
      // Initialize status display
      updateStatusDisplay();
    } catch (e) {
      console.error('Failed to load preferences from localStorage:', e);
      // Use default values
      if (rateEl) rateEl.value = '1';
      if (pitchEl) pitchEl.value = '1';
      if (volEl) volEl.value = '1';
      if (fontSize) fontSize.value = 16;
      if (fgEl) fgEl.value = '#e5e7eb';
      if (bgEl) bgEl.value = '#0b1220';
      if (followEl) followEl.checked = true;
      if (singleEl) singleEl.checked = false;
      if (hlEl) hlEl.value = '#fbbf24';
      
      // 更新滑块值显示
      if (rateValueEl) rateValueEl.textContent = '1';
      if (pitchValueEl) pitchValueEl.textContent = '1';
      if (volValueEl) volValueEl.textContent = '1';
      
      applyLook();
      refreshVoices(()=>{
        autoPickVoice();
        // 标记偏好设置已加载完成
        window.prefsLoaded = true;
        console.log('偏好设置已加载完成（使用默认值）');
      });
      
      // Initialize status display
      updateStatusDisplay();
    }
  }

  function L(evt,detail){
    try{
      // 检查扩展上下文是否有效
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.get(['ip13pLogs'], d=>{
          const a = Array.isArray(d.ip13pLogs)? d.ip13pLogs : [];
          a.push({ t:new Date().toISOString(), evt, detail });
          while(a.length>20000) a.shift();
          chrome.storage.local.set({ ip13pLogs:a });
        });
      }
    }catch(e){
      // 忽略扩展上下文失效等错误
      if (e.message && e.message.includes('Extension context invalidated')) {
        console.debug('[ip_panel.js] Extension context invalidated, skipping log event');
      } else {
        console.log('Failed to save log:', e);
      }
    }
  }
  function H(s){
    let x=0; s=String(s||'');
    for(let i=0;i<s.length;i++) x=((x<<5)-x+s.charCodeAt(i))|0;
    return (x>>>0).toString(16);
  }
  let rawHash = null;
  // 生成URL特定的存储键
  function getUrlSpecificKeys() {
    // 生成基于当前URL的哈希值
    const urlHash = H(window.location.href);
    // 生成URL特定的存储键
    return {
      textKey: `__ip13p_raw_${urlHash}`,
      hashKey: `__ip13p_hash_${urlHash}`
    };
  }

  function syncRaw(){
    // 如果是用户操作，不执行同步，避免覆盖用户输入
    if (window.isUserAction) {
      console.log('ip_panel.js: User action detected, skipping sync');
      return;
    }
    
    if (!ta) return;
    const raw = String(ta.value||'');
    const h = H(raw);
    if (h!==rawHash){
      rawHash = h;
      console.log('ip_panel.js: Text changed, syncing to storage with hash:', h);
      
      // 使用全局存储键，确保不同URL页面内容一致
      const textKey = '__ip13p_raw';
      const hashKey = '__ip13p_hash';
      
      try {
        // 优先使用chrome.storage.local，确保长期记忆功能正常工作
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          const storageData = {};
          storageData[textKey] = raw;
          storageData[hashKey] = h;
          
          chrome.storage.local.set(storageData, () => {
            if (chrome.runtime.lastError) {
              // 如果是上下文失效错误，不再尝试
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('ip_panel.js: Extension context invalidated during storage set, stopping further attempts');
                // 如果chrome.storage失败，尝试使用localStorage
                try {
                  localStorage.setItem(textKey, raw);
                  localStorage.setItem(hashKey, h);
                  console.log('ip_panel.js: Text synced to localStorage (fallback) with hash:', h);
                } catch (le) {
                  console.log('ip_panel.js: Failed to sync to localStorage:', le);
                }
                return;
              }
              console.log('ip_panel.js: Chrome storage error:', chrome.runtime.lastError);
              // 如果chrome.storage失败，尝试使用localStorage
              try {
                localStorage.setItem(textKey, raw);
                localStorage.setItem(hashKey, h);
                console.log('ip_panel.js: Text synced to localStorage (fallback) with hash:', h);
              } catch (le) {
                console.log('ip_panel.js: Failed to sync to localStorage:', le);
              }
            } else {
              console.log('ip_panel.js: Text synced to chrome.storage with hash:', h);
              // 同时保存到localStorage作为备份，确保跨页面共享
              try {
                localStorage.setItem(textKey, raw);
                localStorage.setItem(hashKey, h);
                console.log('ip_panel.js: Text also synced to localStorage for cross-page sharing');
              } catch (le) {
                console.log('ip_panel.js: Failed to sync backup to localStorage:', le);
              }
            }
          });
        } else {
          localStorage.setItem(textKey, raw);
          localStorage.setItem(hashKey, h);
          console.log('ip_panel.js: Text synced to localStorage with hash:', h);
        }
      } catch (e) {
        console.log('ip_panel.js: Failed to save text:', e);
        // 如果chrome.storage失败，尝试使用localStorage
        try {
          localStorage.setItem(textKey, raw);
          localStorage.setItem(hashKey, h);
          console.log('ip_panel.js: Text synced to localStorage (fallback) with hash:', h);
        } catch (le) {
          console.log('ip_panel.js: Failed to sync to localStorage:', le);
        }
      }
      L('raw',{len:raw.length,h});
    } else {
      console.log('ip_panel.js: Text unchanged, no sync needed');
    }
  }
  
  // 跨页面文本同步函数 - 仅在打开面板时同步一次，不设置定期同步定时器
  function setupCrossPageTextSyncOnce() {
    // 使用全局存储键，确保不同URL页面内容一致
    const textKey = '__ip13p_raw';
    const hashKey = '__ip13p_hash';
    
    // 监听localStorage变化，实现跨页面同步
    window.addEventListener('storage', (e) => {
      // 如果是用户操作，不处理存储变化，避免覆盖用户输入
      if (window.isUserAction) {
        console.log('ip_panel.js: User action detected, ignoring storage change');
        return;
      }
      
      // 检查输入面板是否打开，如果打开则不自动同步，避免覆盖用户输入
      const isPanelOpen = ta && document.querySelector('.ip13p-panel') && 
                         document.querySelector('.ip13p-panel').style.display !== 'none';
      
      if (isPanelOpen) {
        console.log('ip_panel.js: Input panel is open, skipping automatic sync to avoid overwriting user input');
        return;
      }
      
      // 检查是否是全局存储键变化
      if ((e.key === textKey) && e.newValue !== null) {
        console.log('ip_panel.js: Detected text change in another tab, updating current tab');
        if (ta && ta.value !== e.newValue) {
          ta.value = e.newValue;
          updateStatusDisplay();
          rawHash = H(e.newValue);
          
          // 同步到chrome.storage.local作为备份
          if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
            const storageData = {};
            storageData[textKey] = e.newValue;
            storageData[hashKey] = rawHash;
            
            chrome.storage.local.set(storageData, () => {
              if (chrome.runtime.lastError) {
                // 如果是上下文失效错误，不再尝试
                if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                  console.log('ip_panel.js: Extension context invalidated during storage set, stopping further attempts');
                  return;
                }
                console.log('ip_panel.js: Failed to sync to chrome.storage:', chrome.runtime.lastError);
              } else {
                console.log('ip_panel.js: Text synced to chrome.storage as backup');
              }
            });
          }
        }
      }
    });
    
    // 设置智能同步定时器，只在输入面板未打开时检查存储变化
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      // 检查扩展上下文是否有效
      if (!chrome.runtime || !chrome.runtime.id) {
        console.log('ip_panel.js: Extension context invalidated, skipping chrome.storage check');
        return;
      }
      
      // 智能同步函数：只在输入面板未打开时同步
      const smartSyncCheck = () => {
        // 检查输入面板是否打开，如果打开则跳过同步
        const isPanelOpen = ta && document.querySelector('.ip13p-panel') && 
                           document.querySelector('.ip13p-panel').style.display !== 'none';
        
        if (isPanelOpen) {
          console.log('ip_panel.js: Input panel is open, skipping storage sync check to avoid overwriting user input');
          return;
        }
        
        // 如果是用户操作，不覆盖用户输入
        if (window.isUserAction) {
          console.log('ip_panel.js: User action detected, skipping storage sync check');
          return;
        }
        
        // 使用全局存储键，确保不同URL页面内容一致
        const textKey = '__ip13p_raw';
        const hashKey = '__ip13p_hash';
        
        // 检查扩展上下文是否有效
        if (chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.get([textKey, hashKey], (data) => {
          if (chrome.runtime.lastError) {
            // 如果是上下文失效错误，不再尝试
            if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
              console.log('ip_panel.js: Extension context invalidated during storage get, stopping further attempts');
              return;
            }
            console.error('ip_panel.js: Chrome storage error:', chrome.runtime.lastError);
            return;
          }
          
          // 检查全局存储键
          const storageText = data[textKey];
          if (storageText && ta && ta.value !== storageText) {
            console.log('ip_panel.js: Detected text change in chrome.storage, updating current tab');
            ta.value = storageText;
            updateStatusDisplay();
            rawHash = data[hashKey] || H(storageText);
            
            // 同步到localStorage
            try {
              localStorage.setItem(textKey, storageText);
              localStorage.setItem(hashKey, rawHash);
              console.log('ip_panel.js: Text synced to localStorage');
            } catch (le) {
              console.log('ip_panel.js: Failed to sync to localStorage:', le);
            }
          }
          });
        } else {
          console.log('ip_panel.js: Extension context not available, skipping chrome.storage.local.get');
        }
      };
      
      // 执行一次初始检查
      smartSyncCheck();
      
      // 设置智能同步定时器，每5秒检查一次，但只在输入面板未打开时执行同步
      setInterval(smartSyncCheck, 5000);
      console.log('ip_panel.js: Smart cross-page text sync set up with 5-second interval');
    }
  }
  
  // 保留原函数以保持兼容性
  function setupCrossPageTextSync() {
    console.log('ip_panel.js: setupCrossPageTextSync called, redirecting to setupCrossPageTextSyncOnce');
    return setupCrossPageTextSyncOnce();
  }
  
  // 延迟初始化syncRaw，确保在restoreText执行后再执行
  setTimeout(() => {
    syncRaw();
    // 仅在打开面板时同步一次记忆点，不再定期同步
    console.log('ip_panel.js: Initial sync completed, no periodic sync will be set up');
  }, 1000);

  let wsVoices = [];

  function refreshVoices(cb){
    try{
      if(!('speechSynthesis' in window)){
        wsVoices = [];
      }else{
        const ss = window.speechSynthesis;
        wsVoices = ss.getVoices() || [];
      }
    }catch(e){
      wsVoices = [];
    }

    if (!selVoice) {
      cb && cb();
      return;
    }
    
    selVoice.innerHTML = '';

    if(!wsVoices.length){
      const op = document.createElement('option');
      op.value = '';
      op.textContent = '(No available voices, please try reading web pages in browser first)';
      selVoice.appendChild(op);
    }else{
      wsVoices.forEach(v=>{
        const op = document.createElement('option');
        op.value = v.name;
        op.textContent = v.name + (v.lang?` [${v.lang}]`:'');
        selVoice.appendChild(op);
      });
    }
    cb && cb();
  }

  if('speechSynthesis' in window){
    try{
      window.speechSynthesis.onvoiceschanged = ()=> setTimeout(refreshVoices,50);
    }catch(e){}
  }
  refreshVoices();

  function autoPickVoice(){
    if (!selVoice) return;
    
    const prefers = ['Chinese','普通话','國語','国语','粤','粵','zh','yue','cmn'];
    let idx = -1;
    for (let i=0;i<selVoice.options.length;i++){
      const t = selVoice.options[i].textContent || '';
      if (prefers.some(k=>t.toLowerCase().includes(k.toLowerCase()))){
        idx = i; break;
      }
    }
    if (idx<0 && selVoice.options.length>0) idx = 0;
    if (idx>=0) selVoice.selectedIndex = idx;
    savePrefs();
  }

  function setBusy(b){
    // Delete lock external reading function, directly set busy status
    const value = b;
    try{
      // 检查扩展上下文是否有效
      if (chrome.runtime && chrome.runtime.id) {
        chrome.storage.local.set({ip13p_busy:value});
      }
      
      // 不在这里更新播放状态指示器，而是在playSegment的onstart事件中更新
      // 这样可以确保只有在真正有声音发出时才显示指示器
      
      // 更新按钮状态样式
      if (btnRead && btnPause) {
        if (value) {
          // 播放中：播放按钮绿色高亮
          btnRead.classList.remove('completed-flash'); // 移除可能的闪烁效果
          btnRead.classList.add('playing');
          btnRead.classList.remove('paused');
          btnRead.classList.remove('completed');
          btnPause.classList.remove('paused');
          btnPause.classList.remove('playing');
          btnPause.classList.remove('completed');
          
          // 更新状态文字为"播放中"
          updateStatusText('playing');
        } else {
          // 非播放状态：移除播放和暂停高亮，添加完成高亮（深绿色）
          btnRead.classList.remove('completed-flash'); // 移除可能的闪烁效果
          btnRead.classList.remove('playing');
          btnRead.classList.remove('paused');
          btnRead.classList.add('completed');
          btnPause.classList.remove('paused');
          btnPause.classList.remove('playing');
          btnPause.classList.remove('completed');
          
          // 更新状态文字为"已停止"
          updateStatusText('stopped');
        }
      }
    }catch(e){
      console.log('Failed to set busy status:', e);
    }
  }
  
  // 更新状态文字的函数
  function updateStatusText(status) {
    if (!statusTextEl) return;
    
    // 根据状态设置文字
    switch(status) {
      case 'playing':
        statusTextEl.textContent = '播放中';
        break;
      case 'paused':
        statusTextEl.textContent = '已暂停';
        break;
      case 'completed':
        statusTextEl.textContent = '已完成';
        break;
      case 'stopped':
        statusTextEl.textContent = '已停止';
        break;
      default:
        statusTextEl.textContent = '';
    }
  }
  setBusy(false);

  let session = null;
  let paused  = false;
  let stopRequested = false;
  
  // 分段播放相关变量
  let currentSegmentIndex = 0;
  let textSegments = [];
  let isSegmentedMode = false;
  let currentSegmentUtterance = null;
  let segmentVolume = 1.0;

  function startSession(){
    session = { id:'S'+Date.now().toString(36), reads:[] };
    // 保存阅读状态到存储
    saveReadingState();
  }
  function markRead(s,e){
    if (session) session.reads.push({start:s,end:e});
    // 保存阅读状态到存储
    saveReadingState();
  }
  function endSession(reason){
    session = null;
    currentSegmentIndex = 0;
    textSegments = [];
    isSegmentedMode = false;
    currentSegmentUtterance = null;
    
    // 隐藏播放状态指示器
    if (playIndicatorEl) {
      playIndicatorEl.style.display = 'none';
      playIndicatorEl.classList.remove('playing');
    }
    
    // 如果是自然完成，确保按钮保持深绿色状态并添加闪烁效果
    if (reason === 'completed' || reason === 'eof') {
      // 直接设置按钮状态为深绿色，不调用setBusy(false)
      if (btnRead && btnPause) {
        btnRead.classList.remove('playing');
        btnRead.classList.remove('paused');
        btnRead.classList.add('completed');
        btnRead.classList.add('completed-flash'); // 添加闪烁效果
        btnPause.classList.remove('paused');
        btnPause.classList.remove('playing');
        btnPause.classList.remove('completed');
        
        // 移除自动停止闪烁的定时器，让闪烁效果持续直到用户点击停止按钮
      }
      
      // 更新状态文字为"已完成"
      updateStatusText('completed');
      
      // 同时更新存储状态
      try {
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.set({ip13p_busy:false});
        } else {
          console.log('[ip_panel.js] Extension context invalidated, skipping chrome.storage.local.set');
        }
      } catch(e) {
        if (e.message && e.message.includes('Extension context invalidated')) {
          console.log('[ip_panel.js] Extension context invalidated, skipping chrome.storage.local.set');
        } else {
          console.log('Failed to set busy status:', e);
        }
      }
    }
    
    // 保存阅读状态到存储
    saveReadingState();
  }
  function stopAll(){
    try{
      if('speechSynthesis' in window) window.speechSynthesis.cancel();
      currentSegmentIndex = 0;
      textSegments = [];
      isSegmentedMode = false;
      currentSegmentUtterance = null;
      // 保存阅读状态到存储
      saveReadingState();
    }catch(e){}
  }
  
  // 保存阅读状态到存储
  function saveReadingState() {
    const readingState = {
      session: session,
      currentSegmentIndex: currentSegmentIndex,
      textSegments: textSegments,
      isSegmentedMode: isSegmentedMode,
      currentLine: lineIdxAtCaret(),
      timestamp: Date.now()
    };
    
    // 保存到chrome.storage.local
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({
        ip13p_reading_state: readingState,
        ip13p_reading_state_timestamp: readingState.timestamp
      }, () => {
        if (chrome.runtime.lastError) {
          console.error('Chrome storage error:', chrome.runtime.lastError);
        } else {
          // 同时保存到localStorage作为备份
          try {
            localStorage.setItem('ip13p_reading_state', JSON.stringify(readingState));
            localStorage.setItem('ip13p_reading_state_timestamp', readingState.timestamp.toString());
          } catch (e) {
            console.error('Failed to backup reading state to localStorage:', e);
          }
          
          // 触发跨页面同步事件
          if (typeof window !== 'undefined' && window.dispatchEvent) {
            window.dispatchEvent(new CustomEvent('readingStateUpdated', { 
              detail: { readingState, timestamp: readingState.timestamp } 
            }));
          }
        }
      });
    } else {
      // 只保存到localStorage
      try {
        localStorage.setItem('ip13p_reading_state', JSON.stringify(readingState));
        localStorage.setItem('ip13p_reading_state_timestamp', readingState.timestamp.toString());
        
        // 触发跨页面同步事件
        if (typeof window !== 'undefined' && window.dispatchEvent) {
          window.dispatchEvent(new CustomEvent('readingStateUpdated', { 
            detail: { readingState, timestamp: readingState.timestamp } 
          }));
        }
      } catch (e) {
        console.error('Failed to save reading state to localStorage:', e);
      }
    }
  }
  
  // 从存储加载阅读状态
  function loadReadingState() {
    return new Promise((resolve) => {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['ip13p_reading_state'], (result) => {
          if (chrome.runtime.lastError) {
            console.error('Chrome storage error:', chrome.runtime.lastError);
            resolve(null);
          } else {
            resolve(result.ip13p_reading_state || null);
          }
        });
      } else {
        try {
          const state = localStorage.getItem('ip13p_reading_state');
          resolve(state ? JSON.parse(state) : null);
        } catch (e) {
          console.error('Failed to load reading state from localStorage:', e);
          resolve(null);
        }
      }
    });
  }
  
  // 应用阅读状态
  function applyReadingState(readingState) {
    if (!readingState) return;
    
    // 恢复会话状态
    if (readingState.session) {
      session = readingState.session;
    }
    
    // 恢复分段播放状态
    if (readingState.isSegmentedMode) {
      isSegmentedMode = readingState.isSegmentedMode;
      currentSegmentIndex = readingState.currentSegmentIndex || 0;
      textSegments = readingState.textSegments || [];
    }
    
    // 恢复当前行位置
    if (ta && typeof readingState.currentLine === 'number') {
      const range = rangeOfLine(readingState.currentLine);
      ta.setSelectionRange(range.start, range.start);
      updateStatusDisplay();
    }
    
    // 更新UI状态 - 无论是否是停止请求状态，都根据session状态更新按钮
    if (readingState.session) {
      setBusy(true);
    } else {
      // 如果没有会话，检查是否是自然完成的情况
      // 如果当前按钮已经有completed类，保持它
      if (btnRead && btnRead.classList.contains('completed')) {
        // 保持completed状态
      } else {
        setBusy(false);
      }
    }
  }
  
  // 设置阅读状态跨页面同步
  function setupCrossPageReadingStateSync() {
    // 监听localStorage变化
    window.addEventListener('storage', (e) => {
      if (e.key === 'ip13p_reading_state') {
        console.log('Reading state updated in another tab (localStorage)');
        loadReadingState().then(readingState => {
          applyReadingState(readingState);
        });
      }
    });
    
    // 监听自定义事件
    window.addEventListener('readingStateUpdated', (e) => {
      console.log('Reading state updated via custom event');
      // 不需要应用状态，因为当前页面就是更新源
    });
    
    // 定期检查chrome.storage.local中的阅读状态变化
    let lastReadingStateTimestamp = 0;
    
    // 初始检查
    checkReadingStateChanges();
    
    // 不再每3秒检查一次阅读状态变化，避免输入面板不停同步
    // setInterval(checkReadingStateChanges, 3000);
    
    function checkReadingStateChanges() {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['ip13p_reading_state', 'ip13p_reading_state_timestamp'], (result) => {
          if (chrome.runtime.lastError) {
            console.error('Chrome storage error:', chrome.runtime.lastError);
            return;
          }
          
          const currentTimestamp = result.ip13p_reading_state_timestamp || 0;
          if (currentTimestamp > lastReadingStateTimestamp) {
            console.log('Reading state updated in another tab (chrome.storage.local)');
            lastReadingStateTimestamp = currentTimestamp;
            applyReadingState(result.ip13p_reading_state);
          }
        });
      }
    }
  }
  
  // 将文本分割成小段，每段100个字符
  function splitTextIntoSegments(text) {
    const segments = [];
    const segmentLength = 100; // 每段100个字符
    
    for (let i = 0; i < text.length; i += segmentLength) {
      segments.push(text.substring(i, i + segmentLength));
    }
    
    return segments;
  }
  
  // 播放指定索引的段落
  function playSegment(index, span) {
    if (index < 0 || index >= textSegments.length) {
      return;
    }
    
    currentSegmentIndex = index;
    const segmentText = textSegments[index];
    
    try {
      const ss = window.speechSynthesis;
      ss.cancel();
      
      currentSegmentUtterance = new SpeechSynthesisUtterance(segmentText);
      
      if (selVoice) {
        const v = (ss.getVoices()||[]).find(v=>v.name===selVoice.value);
        if (v) currentSegmentUtterance.voice = v;
      }
      
      currentSegmentUtterance.rate = parseFloat(rateEl ? rateEl.value : '1') || 1;
      currentSegmentUtterance.pitch = parseFloat(pitchEl ? pitchEl.value : '1') || 1;
      currentSegmentUtterance.volume = segmentVolume;
      
      currentSegmentUtterance.onstart = () => {
        console.log(`段落 ${index + 1} 开始播放`);
        
        // 只有当音量大于0时才显示播放状态指示器
        if (playIndicatorEl && segmentVolume > 0) {
          playIndicatorEl.style.display = 'flex';
          playIndicatorEl.classList.add('playing');
        }
        
        // 更新状态显示
        updateStatusDisplay();
      };
      
      currentSegmentUtterance.onend = () => {
        console.log(`段落 ${index + 1} 播放完成`);
        currentSegmentUtterance = null;
        
        // 播放下一段
        if (currentSegmentIndex + 1 < textSegments.length && !stopRequested && !paused) {
          playSegment(currentSegmentIndex + 1, span);
        } else {
          // 所有段落播放完成
          isSegmentedMode = false;
          
          // 隐藏播放状态指示器
          if (playIndicatorEl) {
            playIndicatorEl.style.display = 'none';
            playIndicatorEl.classList.remove('playing');
          }
          
          // 更新状态显示
          if (span && typeof span.idx === 'number') {
            // 如果有行号信息，更新到下一行
            const total = lineCount();
            const nextLine = Math.min(span.idx + 1, total - 1);
            if (ta) {
              const nextRange = rangeOfLine(nextLine);
              ta.setSelectionRange(nextRange.start, nextRange.start);
              updateStatusDisplay();
            }
          }

          const isSingle = singleEl ? !!singleEl.checked : true;
          if (!isSingle && span && typeof span.idx === 'number') {
            const total = lineCount();
            if (span.idx + 1 < total) {
              setTimeout(() => readLine(span.idx + 1), 0);
            } else {
              // 直接调用endSession，不先调用setBusy(false)
              endSession('eof');
            }
          } else {
            // 直接调用endSession，不先调用setBusy(false)
            endSession('completed');
          }
        }
      };
      
      currentSegmentUtterance.onerror = (event) => {
        // 只有在不是预期的中断情况下才记录错误
        if (event.error !== 'interrupted' || 
            (event.error === 'interrupted' && segmentVolume > 0 && !stopRequested && !paused)) {
          console.error(`播放段落 ${index + 1} 失败:`, event.error);
        }
        
        currentSegmentUtterance = null;
        
        // 如果错误是interrupted，检查是否是因为音量调至0导致的，或者是因为用户操作导致的
        if (event.error === 'interrupted') {
          // 检查是否是因为音量调至0导致的
          if (segmentVolume === 0) {
            console.log('音量为0导致的暂停，不是真正的错误');
            // 不调用setBusy(false)，保持播放状态
            return;
          }
          
          // 检查是否是因为用户操作（如停止、暂停等）导致的
          if (stopRequested || paused) {
            console.log('用户操作导致的暂停，不是错误');
            // 不调用setBusy(false)，保持播放状态
            return;
          }
          
          // 其他interrupted情况，可能是系统资源限制等
          console.log('未知原因的interrupted错误，尝试继续播放下一段');
          // 尝试播放下一段
          if (index + 1 < textSegments.length) {
            setTimeout(() => playSegment(index + 1, span), 100);
            return;
          }
        }
        
        // 隐藏播放状态指示器
        if (playIndicatorEl) {
          playIndicatorEl.style.display = 'none';
          playIndicatorEl.classList.remove('playing');
        }
        
        // 使用setTimeout避免堆叠追踪，并添加扩展上下文检查
        setTimeout(() => {
          // 检查扩展上下文是否仍然有效
          if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
            setBusy(false);
          } else {
            console.log('[ip_panel.js] Extension context invalidated, skipping setBusy call');
          }
        }, 0);
      };
      
      ss.speak(currentSegmentUtterance);
    } catch (e) {
      console.error('播放段落失败:', e);
      // 使用setTimeout避免堆叠追踪，并添加扩展上下文检查
      setTimeout(() => {
        // 检查扩展上下文是否仍然有效
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
          setBusy(false);
        } else {
          console.log('[ip_panel.js] Extension context invalidated, skipping setBusy call');
        }
      }, 0);
    }
  }
  
  // 使用分段播放方式朗读文本
  function speakWithSegments(text, span) {
    setBusy(true);
    isSegmentedMode = true;
    textSegments = splitTextIntoSegments(text);
    currentSegmentIndex = 0;
    
    // 初始化分段音量为当前滑块值
    segmentVolume = parseFloat(volEl ? volEl.value : '1') || 1;
    console.log(`初始化分段播放，音量设置为: ${segmentVolume}`);
    
    if (textSegments.length > 0) {
      console.log(`文本已分割为 ${textSegments.length} 个段落`);
      playSegment(0, span);
    } else {
      // 使用setTimeout避免堆叠追踪，并添加扩展上下文检查
      setTimeout(() => {
        // 检查扩展上下文是否仍然有效
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
          setBusy(false);
          isSegmentedMode = false;
        } else {
          console.log('[ip_panel.js] Extension context invalidated, skipping setBusy call');
        }
      }, 0);
    }
  }
  
  // 应用新的音量设置到当前播放的段落
  function applyVolumeToCurrentSegment(newVolume, span) {
    segmentVolume = newVolume;
    
    if (isSegmentedMode && currentSegmentUtterance) {
      // 直接更新当前播放段落的音量
      currentSegmentUtterance.volume = newVolume;
      console.log(`段落音量已更新为: ${newVolume}`);
    } else if (isSegmentedMode) {
      // 如果当前没有段落在播放，但处于分段模式，重新开始当前段落
      playSegment(currentSegmentIndex, span);
      console.log(`重新播放段落，音量设置为: ${newVolume}`);
    }
  }

  function lineCount(){
    const v = String(ta.value||'');
    return v.split('\n').length;
  }

  // Update status display
  function updateStatusDisplay(){
    if (!lineInfoEl || !progressEl || !ta) return;
    
    const totalLines = lineCount();
    const currentLine = lineIdxAtCaret() + 1; // Convert to 1-based index
    const progress = totalLines > 0 ? Math.round((currentLine / totalLines) * 100) : 0;
    
    // 根据当前语言设置显示正确的文本
    const linesText = currentLang === 'zh' ? '行' : 'Lines';
    lineInfoEl.textContent = `${currentLine}/${totalLines} ${linesText}`;
    progressEl.textContent = `${progress}%`;
  }

  function speak(text, span){
    // 使用分段播放方法，这样可以更好地控制音量
    speakWithSegments(text, span);
    
    // 保留原始逻辑作为备用，以防分段播放出现问题
    /*
    setBusy(true);
    try{
      const ss = window.speechSynthesis;
      ss.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (selVoice) {
        const v = (ss.getVoices()||[]).find(v=>v.name===selVoice.value);
        if (v) u.voice = v;
      }
      u.rate   = parseFloat(rateEl ? rateEl.value : '1')   || 1;
      u.pitch  = parseFloat(pitchEl ? pitchEl.value : '1')  || 1;
      
      // 如果音量过滤器已启用，将音量设置为1.0，由过滤器控制
      if (isFilterEnabled) {
        // 音量过滤器会在重写的speak方法中设置音量
        // 这里不需要做特殊处理
      } else {
        // 如果过滤器未启用，使用原始音量设置
        u.volume = parseFloat(volEl ? volEl.value : '1') || 1;
      }
      
      u.onend = ()=>{
        if (span) markRead(span.start,span.end);
        setBusy(false);
        
        // Update status display
        if (span && typeof span.idx === 'number') {
          // If there is line number information, update to the next line
          const total = lineCount();
          const nextLine = Math.min(span.idx + 1, total - 1);
          if (ta) {
            const nextRange = rangeOfLine(nextLine);
            ta.setSelectionRange(nextRange.start, nextRange.start);
            updateStatusDisplay();
          }
        }

        const isSingle = singleEl ? !!singleEl.checked : true;
        if (!isSingle && span && typeof span.idx === 'number'){
          const total = lineCount();
          if (span.idx + 1 < total){
            setTimeout(()=> readLine(span.idx + 1), 0);
          }else{
            endSession('eof');
          }
        }
      };
      u.onerror = ()=>{
        setBusy(false);
      };
      ss.speak(u);
    }catch(e){
      setBusy(false);
    }
    */
  }

  function caret(){ 
    if (!ta) return 0;
    return ta.selectionStart|0; 
  }
  function lineRangeAt(pos){
    if (!ta) return {start: 0, end: 0};
    const v = String(ta.value||'');
    const s = v.lastIndexOf('\n',Math.max(0,pos-1))+1;
    const ni= v.indexOf('\n',pos);
    const e = (ni===-1)?v.length:ni;
    return {start:s,end:e};
  }
  function lineIdxAtCaret(){
    if (!ta) return 0;
    const v = String(ta.value||'');
    const p = caret();
    let row=0, i=0;
    while(i<p){
      const j = v.indexOf('\n',i);
      if (j===-1 || j>=p) break;
      row++; i=j+1;
    }
    return row;
  }
  function rangeOfLine(idx){
    if (!ta) return {start: 0, end: 0};
    const v = String(ta.value||'');
    let s=0,row=0;
    while(row<idx && s<v.length){
      const j = v.indexOf('\n',s);
      if (j===-1){ s=v.length; break; }
      s=j+1; row++;
    }
    let e = v.indexOf('\n',s);
    if (e===-1) e=v.length;
    return {start:s,end:e};
  }
  function selectRange(s,e){
    if (!ta) return;
    ta.focus();
    ta.setSelectionRange(s,e);
  }

  function scrollLineIntoView(idx){
    if (!ta || !followEl || !followEl.checked) return;
    try{
      // 使用最简单直接的方法：基于行数比例计算滚动位置
      const range = rangeOfLine(idx);
      if (!range) {
        console.warn(`[scrollLineIntoView] 无法获取行${idx}的范围`);
        return;
      }
      
      // 保存当前选择
      const currentSelection = ta.selectionStart;
      const currentEnd = ta.selectionEnd;
      
      // 获取行高
      const cs = getComputedStyle(ta);
      let lh;
      
      if (cs.lineHeight !== 'normal') {
        lh = parseFloat(cs.lineHeight);
      } else {
        lh = parseFloat(cs.fontSize) * 1.2;
      }
      
      if (isNaN(lh) || lh <= 0) {
        lh = (parseFloat(cs.fontSize)||16) * 1.2;
      }
      
      // 记录当前滚动位置
      const originalScrollTop = ta.scrollTop;
      
      // 计算目标行在文本区域中的位置
      // 使用一个简单但可靠的方法：基于行数比例
      const totalLines = lineCount();
      const scrollRatio = idx / totalLines;
      
      // 计算目标滚动位置，使目标行显示在文本区域正中间
      // 目标位置 = (总高度 * 比例) - (可视高度的一半) + (行高的一半)
      const targetScrollTop = Math.max(0, (ta.scrollHeight * scrollRatio) - (ta.clientHeight / 2) + (lh / 2));
      
      // 直接设置滚动位置
      ta.scrollTop = targetScrollTop;
      
      // 恢复之前的选择
      ta.setSelectionRange(currentSelection, currentEnd);
      
      // 添加调试日志
      console.log(`[scrollLineIntoView] 行${idx}: 原始位置=${originalScrollTop}px, 目标位置=${targetScrollTop}px, 行高=${lh}px, 总行数=${totalLines}`);
    }catch(e){
      console.error('[scrollLineIntoView] Error:', e);
      
      // 如果出错，回退到最简单的方法
      try {
        const cs = getComputedStyle(ta);
        const lh = parseFloat(cs.lineHeight) || (parseFloat(cs.fontSize)||16)*1.2;
        const totalLines = lineCount();
        const scrollRatio = idx / totalLines;
        const targetScrollTop = Math.max(0, (ta.scrollHeight * scrollRatio) - (ta.clientHeight / 2) + (lh / 2));
        ta.scrollTop = targetScrollTop;
        console.log(`[scrollLineIntoView] 回退方法: 行${idx}, 滚动到=${ta.scrollTop}px`);
      } catch (fallbackError) {
        console.error('[scrollLineIntoView] 回退方法也失败:', fallbackError);
      }
    }
  }

  function readLine(idx){
    if (!ta) return;
    if (!session) startSession();
    const r = rangeOfLine(idx);
    const v = String(ta.value||'');
    const t = v.slice(r.start,r.end);
    
    // Update status display
    updateStatusDisplay();
    
    if (t.trim().length===0){
      // If it's an empty line and not in single paragraph mode, continue to the next line
      const isSingle = singleEl ? !!singleEl.checked : true;
      if (!isSingle){
        const total = lineCount();
        if (idx + 1 < total){
          setTimeout(()=> readLine(idx + 1), 0);
        }else{
          endSession('eof');
        }
      }
      return;
    }
    selectRange(r.start,r.end);
    scrollLineIntoView(idx);
    speak(t,{start:r.start,end:r.end,idx});
  }

  // 历史记录功能 - 全局函数
  // 从存储获取历史记录
  function getHistoryFromStorage() {
    return new Promise((resolve) => {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['ip13p_history'], (result) => {
          if (chrome.runtime.lastError) {
            console.error('Chrome storage error:', chrome.runtime.lastError);
            resolve([]);
          } else {
            resolve(result.ip13p_history || []);
          }
        });
      } else {
        try {
          const history = localStorage.getItem('ip13p_history');
          resolve(history ? JSON.parse(history) : []);
        } catch (e) {
          console.error('Failed to get history from localStorage:', e);
          resolve([]);
        }
      }
    });
  }
  
  // 保存历史记录到存储
  function saveHistoryToStorage(historyItems) {
    return new Promise((resolve) => {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ip13p_history: historyItems}, () => {
          if (chrome.runtime.lastError) {
            console.error('Chrome storage error:', chrome.runtime.lastError);
            resolve(false);
          } else {
            resolve(true);
          }
        });
      } else {
        try {
          localStorage.setItem('ip13p_history', JSON.stringify(historyItems));
          resolve(true);
        } catch (e) {
          console.error('Failed to save history to localStorage:', e);
          resolve(false);
        }
      }
    });
  }
  
  // 添加历史记录
  function addHistoryItem(content) {
    if (!content || content.trim() === '') return;
    
    getHistoryFromStorage().then(historyItems => {
      // 检查是否已存在相同内容的历史记录
      const existingIndex = historyItems.findIndex(item => item.content === content);
      
      if (existingIndex !== -1) {
        // 如果已存在，更新时间戳并移到最前面
        historyItems[existingIndex].timestamp = Date.now();
        const existingItem = historyItems.splice(existingIndex, 1)[0];
        historyItems.unshift(existingItem);
      } else {
        // 如果不存在，添加新记录
        historyItems.unshift({
          content: content,
          timestamp: Date.now()
        });
      }
      
      // 限制最多保存100条记录
      if (historyItems.length > 100) {
        historyItems = historyItems.slice(0, 100);
      }
      
      saveHistoryToStorage(historyItems);
    });
  }

  function beginReadAt(idx){
    stopRequested = false;
    // 开始阅读时，移除可能存在的闪烁效果
    if (btnRead) {
      btnRead.classList.remove('completed-flash');
      btnRead.classList.remove('completed');
      btnRead.classList.add('playing');
      btnRead.classList.remove('paused');
    }
    if (btnPause) {
      btnPause.classList.remove('paused');
      btnPause.classList.remove('playing');
    }
    
    // 更新状态文字为"播放中"
    updateStatusText('playing');
    
    if (!session) startSession();
    readLine(idx);
    
    // 添加历史记录
    if (ta && ta.value) {
      addHistoryItem(ta.value);
    }
  }

  if (ta) {
    ta.addEventListener('dblclick', ()=>{
      // 双击阅读时，移除可能存在的闪烁效果
      if (btnRead) {
        btnRead.classList.remove('completed-flash');
        btnRead.classList.remove('completed');
        btnRead.classList.add('playing');
        btnRead.classList.remove('paused');
      }
      if (btnPause) {
        btnPause.classList.remove('paused');
        btnPause.classList.remove('playing');
      }
      
      // 更新状态文字为"播放中"
      updateStatusText('playing');
      
      setTimeout(()=> beginReadAt(lineIdxAtCaret()), 0);
    }, true);

    ta.addEventListener('keydown', (ev)=>{
      if (ev.key==='Enter' && (ev.ctrlKey||ev.metaKey)){
        ev.preventDefault();
        // 快捷键朗读时，移除可能存在的闪烁效果
        if (btnRead) {
          btnRead.classList.remove('completed-flash');
          btnRead.classList.remove('completed');
          btnRead.classList.add('playing');
          btnRead.classList.remove('paused');
        }
        if (btnPause) {
          btnPause.classList.remove('paused');
          btnPause.classList.remove('playing');
        }
        
        // 更新状态文字为"播放中"
        updateStatusText('playing');
        
        beginReadAt(lineIdxAtCaret());
      }
      if (ev.key.toLowerCase()==='r' && (ev.ctrlKey||ev.metaKey)){
        ev.preventDefault();
        // 快捷键朗读时，移除可能存在的闪烁效果
        if (btnRead) {
          btnRead.classList.remove('completed-flash');
          btnRead.classList.remove('completed');
          btnRead.classList.add('playing');
          btnRead.classList.remove('paused');
        }
        if (btnPause) {
          btnPause.classList.remove('paused');
          btnPause.classList.remove('playing');
        }
        
        // 更新状态文字为"播放中"
        updateStatusText('playing');
        
        beginReadAt(lineIdxAtCaret());
      }
      if (ev.key==='ArrowRight'){
        const p = ta.selectionStart|0;
        const r = lineRangeAt(p);
        if (p>=r.end){
          const next = r.end+1;
          const v = String(ta.value||'');
          if (next<=v.length){
            ev.preventDefault();
            ta.setSelectionRange(next,next);
          }
        }
      }
    });
  }

  if (btnRead) btnRead.addEventListener('click', ()=>{
    // 点击播放按钮时，移除可能存在的闪烁效果
    if (btnRead) {
      btnRead.classList.remove('completed-flash');
      btnRead.classList.remove('completed');
      btnRead.classList.add('playing');
      btnRead.classList.remove('paused');
    }
    if (btnPause) {
      btnPause.classList.remove('paused');
      btnPause.classList.remove('playing');
    }
    
    // 更新状态文字为"播放中"
    updateStatusText('playing');
    
    beginReadAt(lineIdxAtCaret());
  });
  if (btnPrev) btnPrev.addEventListener('click', ()=>{
    beginReadAt(Math.max(0, lineIdxAtCaret()-1));
    
    // 添加黄色闪烁效果
    if (btnPrev) {
      btnPrev.classList.add('nav-flash');
      setTimeout(() => {
        btnPrev.classList.remove('nav-flash');
      }, 1000);
    }
  });
  if (btnNext) btnNext.addEventListener('click', ()=>{
    beginReadAt(lineIdxAtCaret()+1);
    
    // 添加黄色闪烁效果
    if (btnNext) {
      btnNext.classList.add('nav-flash');
      setTimeout(() => {
        btnNext.classList.remove('nav-flash');
      }, 1000);
    }
  });

  if (btnStop) {
    btnStop.addEventListener('click', ()=>{
      stopRequested = true;
      stopAll();
      endSession('stop');
      
      // 停止时隐藏播放状态指示器
      if (playIndicatorEl) {
        playIndicatorEl.style.display = 'none';
        playIndicatorEl.classList.remove('playing');
      }
      
      // 立即移除所有高亮状态，确保按钮变回默认无颜色状态
      if (btnRead) {
        btnRead.classList.remove('playing');
        btnRead.classList.remove('paused');
        btnRead.classList.remove('completed');
        btnRead.classList.remove('completed-flash'); // 移除闪烁效果
      }
      if (btnPause) {
        btnPause.classList.remove('paused');
        btnPause.classList.remove('playing');
        btnPause.classList.remove('completed');
      }
      
      // 更新状态文字为"已停止"
      updateStatusText('stopped');
      
      // 最后再调用setBusy(false)确保状态同步
      setBusy(false);
      
      // 手动停止后，移除completed类，确保按钮恢复默认状态
      if (btnRead) {
        btnRead.classList.remove('completed');
      }
      
      // 重置stopRequested状态，确保后续播放不受影响
      stopRequested = false;
      
      // 添加红色闪烁效果
      if (btnStop) {
        btnStop.classList.add('stop-flash');
        setTimeout(() => {
          btnStop.classList.remove('stop-flash');
        }, 1000);
      }
    });
  }

  if (btnPause) {
    btnPause.addEventListener('click', ()=>{
      try{
        const ss = window.speechSynthesis;
        if (!paused){
          ss.pause();
          paused = true;
          
          // 暂停时隐藏播放状态指示器
          if (playIndicatorEl) {
            playIndicatorEl.style.display = 'none';
            playIndicatorEl.classList.remove('playing');
          }
          
          // 暂停状态：暂停按钮蓝色高亮
          if (btnPause) {
            btnPause.classList.add('paused');
            btnPause.classList.remove('playing');
          }
          if (btnRead) {
            btnRead.classList.remove('playing');
            btnRead.classList.remove('paused');
          }
          
          // 更新状态文字为"已暂停"
          updateStatusText('paused');
        }else{
          ss.resume();
          paused = false;
          
          // 恢复播放时，只有当音量大于0时才显示播放状态指示器
          const currentVolume = parseFloat(volEl ? volEl.value : '1') || 1;
          if (playIndicatorEl && currentVolume > 0) {
            playIndicatorEl.style.display = 'flex';
            playIndicatorEl.classList.add('playing');
          }
          
          // 恢复播放：播放按钮绿色高亮
          if (btnRead) {
            btnRead.classList.add('playing');
            btnRead.classList.remove('paused');
          }
          if (btnPause) {
            btnPause.classList.remove('paused');
            btnPause.classList.remove('playing');
          }
          
          // 更新状态文字为"播放中"
          updateStatusText('playing');
        }
      }catch(e){}
    });
  }

  if (btnClose) {
    btnClose.addEventListener('click', () => {
      // Find the floating window containing ip_panel.html and hide it
      const panel = document.getElementById('tts-ip-panel');
      if (panel) {
        panel.style.display = 'none';
        // Update storage status
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
          chrome.storage.local.set({inputPanelVisible: false});
        }
      } else {
        // Try to call window.tts.hideInputPanel if available
        try {
          if (window.parent && window.parent.tts && window.parent.tts.hideInputPanel) {
            window.parent.tts.hideInputPanel();
          } else if (window.tts && window.tts.hideInputPanel) {
            window.tts.hideInputPanel();
          } else {
            // If nothing works, try to close current window (fallback)
            window.close();
          }
        } catch (e) {
          console.error('Error closing input panel:', e);
          // Last resort: try to close the window
          window.close();
        }
      }
    });
  }

  [selVoice, rateEl, pitchEl, volEl, fontSize, fgEl, bgEl, lockEl, followEl, singleEl, hlEl].forEach(el=>{
    if (!el) return;
    const evt = (el.tagName==='SELECT' || el.type==='checkbox') ? 'change' : 'input';
    el.addEventListener(evt, savePrefs);
  });

  // Special handling for single paragraph mode checkbox
  if (singleEl) {
    singleEl.addEventListener('change', () => {
      // Save preference when single paragraph mode changes
      savePrefs();
      
      // If switching to non-single paragraph mode and currently reading, continue reading next line
      const isSingle = !!singleEl.checked;
      if (!isSingle && session && !stopRequested) {
        // Get the currently reading line index
        const currentIdx = lineIdxAtCaret();
        const total = lineCount();
        if (currentIdx + 1 < total) {
          setTimeout(() => readLine(currentIdx + 1), 0);
        }
      }
    });
  }

  function isWindowMode(){
    const panel = document.getElementById('tts-ip-panel');
    return !!(panel && panel.classList && panel.classList.contains('window-mode'));
  }

  // Initialization
  if (isWindowMode()) {
    // Initialization in window mode
    setupResizeForTab();
  } else {
    // Initialization in tab mode
    const isInFloatingWindow = window.parent !== window;
    if (!isInFloatingWindow) {
      // Do not auto-maximize window, keep original size
      // Add resize functionality when running in tab
      setupResizeForTab();
    } else {
      // In floating window, do not auto-maximize, keep original size
      // But ensure window is visible
      const winEl = document.getElementById('ip13p-window');
      if (winEl) {
        winEl.style.position = 'relative';
        winEl.style.left = '0';
        winEl.style.top = '0';
        winEl.style.width = '100%';
        winEl.style.height = '100%';
      }
    }
  }

  // Load preferences
  loadPrefs();

  // Refresh voice list
  refreshVoices();
  
  // Add resize functionality for tabs
  function setupResizeForTab() {
    // Find the panel element created by content.js
    const panel = document.getElementById('tts-ip-panel');
    if (!panel) {
      console.log('Resizing: tts-ip-panel element not found');
      return;
    }
    
    console.log('Resizing: Starting to set up tab resize functionality');
    
    // Do not override styles set by content.js, use current styles directly
    // Create resize handles
    const resizers = ['right', 'bottom']; // 移除了corner调整手柄
    let currentResizer = null;
    let isResizing = false;
    let startX, startY, startWidth, startHeight;
    
    resizers.forEach(type => {
      const resizer = document.createElement('div');
      resizer.className = `ip-panel-resizer ip-panel-resizer-${type}`;
      resizer.dataset.type = type;
      
      // Set initial style
      resizer.style.display = 'block';
      
      // Add handle to window
      panel.appendChild(resizer);
      console.log(`Resizing: Created ${type} handle`);
      
      // Add resize event
      resizer.addEventListener('mousedown', (e) => {
        console.log(`Resizing: ${type} handle pressed`);
        isResizing = true;
        currentResizer = type;
        startX = e.clientX;
        startY = e.clientY;
        startWidth = parseInt(panel.style.width) || parseInt(window.getComputedStyle(panel).width, 10);
        startHeight = parseInt(panel.style.height) || parseInt(window.getComputedStyle(panel).height, 10);
        
        console.log(`Resizing: Start position(${startX},${startY}), Size(${startWidth}x${startHeight})`);
        
        e.preventDefault();
        e.stopPropagation();
      });
      
      // Add double-click maximize event
      resizer.addEventListener('dblclick', (e) => {
        console.log(`Resizing: ${type} handle double-clicked`);
        e.preventDefault();
        e.stopPropagation();
        
        if (isMaximized) {
          restoreWindow();
        } else {
          maximizeWindow();
        }
      });
    });
    
    // Add top and left drag bars to allow normal window resizing
    const topResizer = document.createElement('div');
    topResizer.className = 'ip-panel-resizer ip-panel-resizer-top';
    topResizer.dataset.type = 'top';
    topResizer.style.display = 'block';
    panel.appendChild(topResizer);
    
    const leftResizer = document.createElement('div');
    leftResizer.className = 'ip-panel-resizer ip-panel-resizer-left';
    leftResizer.dataset.type = 'left';
    leftResizer.style.display = 'block';
    panel.appendChild(leftResizer);
    
    // Add event handlers for top and left drag bars
    topResizer.addEventListener('mousedown', (e) => {
      isResizing = true;
      currentResizer = 'top';
      startX = e.clientX;
      startY = e.clientY;
      startWidth = parseInt(panel.style.width) || parseInt(window.getComputedStyle(panel).width, 10);
      startHeight = parseInt(panel.style.height) || parseInt(window.getComputedStyle(panel).height, 10);
      const startTop = parseInt(panel.style.top) || parseInt(window.getComputedStyle(panel).top, 10);
      
      e.preventDefault();
      e.stopPropagation();
      
      // Save starting position
      topResizer.startTop = startTop;
    });
    
    leftResizer.addEventListener('mousedown', (e) => {
      isResizing = true;
      currentResizer = 'left';
      startX = e.clientX;
      startY = e.clientY;
      startWidth = parseInt(panel.style.width) || parseInt(window.getComputedStyle(panel).width, 10);
      startHeight = parseInt(panel.style.height) || parseInt(window.getComputedStyle(panel).height, 10);
      const startLeft = parseInt(panel.style.left) || parseInt(window.getComputedStyle(panel).left, 10);
      
      e.preventDefault();
      e.stopPropagation();
      
      // Save starting position
      leftResizer.startLeft = startLeft;
    });
    
    // Add double-click maximize event to top and left drag bars
    topResizer.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      if (isMaximized) {
        restoreWindow();
      } else {
        maximizeWindow();
      }
    });
    
    leftResizer.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      if (isMaximized) {
        restoreWindow();
      } else {
        maximizeWindow();
      }
    });
    
    // Global mousemove and mouseup event handlers
    document.addEventListener('mousemove', (e) => {
      if (!isResizing || !currentResizer) return;
      
      console.log(`Resizing: mousemove event triggered, resizer=${currentResizer}`);
      
      if (currentResizer === 'right') {
        const width = startWidth + e.clientX - startX;
        console.log(`Resizing: right handle, new width=${width}px`);
        if (width > 300) { // minimum width
          panel.style.width = `${width}px`;
          console.log(`Resizing: set width to ${width}px`);
        }
      } else if (currentResizer === 'bottom') {
        const height = startHeight + e.clientY - startY;
        console.log(`Resizing: bottom handle, new height=${height}px`);
        if (height > 200) { // minimum height
          panel.style.height = `${height}px`;
          console.log(`Resizing: set height to ${height}px`);
        }
      } else if (currentResizer === 'top') {
        const height = startHeight - (e.clientY - startY);
        const top = topResizer.startTop + (e.clientY - startY);
        console.log(`Resizing: top handle, new height=${height}px, new top=${top}px`);
        if (height > 200) { // minimum height
          panel.style.height = `${height}px`;
          panel.style.top = `${top}px`;
          console.log(`Resizing: set height to ${height}px, top to ${top}px`);
        }
      } else if (currentResizer === 'left') {
        const width = startWidth - (e.clientX - startX);
        const left = leftResizer.startLeft + (e.clientX - startX);
        console.log(`Resizing: left handle, new width=${width}px, new left=${left}px`);
        if (width > 300) { // minimum width
          panel.style.width = `${width}px`;
          panel.style.left = `${left}px`;
          console.log(`Resizing: set width to ${width}px, left to ${left}px`);
        }
      }
      
      // Use debouncing technique to optimize editor size update performance
      if (!window.resizeUpdateRequested) {
        window.resizeUpdateRequested = true;
        requestAnimationFrame(() => {
          updateEditorSize();
          window.resizeUpdateRequested = false;
        });
      }
    });
    
    document.addEventListener('mouseup', () => {
      isResizing = false;
      currentResizer = null;
    });
    
    // Function to update editor area size
    function updateEditorSize() {
      const editorWrap = document.querySelector('.ip13p-editorwrap');
      const textArea = document.getElementById('ip13p-text');
      
      if (editorWrap && textArea) {
        console.log('Starting editor size update');
        
        // Get current computed style of the panel
        const panelStyle = window.getComputedStyle(panel);
        const panelHeight = parseInt(panelStyle.height, 10);
        const panelWidth = parseInt(panelStyle.width, 10);
        
        console.log(`Panel size: ${panelWidth}x${panelHeight}`);
        
        // Calculate height of title bar and toolbar
        const titleBar = document.querySelector('.ip13p-titlebar');
        const toolBar = document.querySelector('.ip13p-toolbar');
        const titleBarHeight = titleBar ? titleBar.offsetHeight : 0;
        const toolBarHeight = toolBar ? toolBar.offsetHeight : 0;
        
        console.log(`Title bar height: ${titleBarHeight}, Toolbar height: ${toolBarHeight}`);
        
        // Calculate available height for editor area
        const availableHeight = panelHeight - titleBarHeight - toolBarHeight - 20; // 20px for padding
        
        console.log(`Available height: ${availableHeight}`);
        
        // Reset editor wrapper styles to let flex layout work naturally
        editorWrap.style.flex = '1';
        editorWrap.style.minHeight = '0';
        editorWrap.style.overflow = 'hidden';
        
        // Reset text area styles to let flex layout work naturally
        textArea.style.flex = '1';
        textArea.style.height = '100%';
        textArea.style.width = '100%';
        textArea.style.minHeight = '0';
        textArea.style.boxSizing = 'border-box';
        
        // If available height is too small, set a minimum value
        if (availableHeight < 200) {
          editorWrap.style.minHeight = '200px';
          textArea.style.minHeight = '180px';
        }
        
        // Force recalculate layout
        editorWrap.style.display = 'none';
        editorWrap.offsetHeight; // trigger reflow
        editorWrap.style.display = 'flex';
        
        console.log('Editor size update completed');
      }
    }
    
    // Initial update of editor size
    setTimeout(updateEditorSize, 100);
    
    // Initialize language after all DOM elements are ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        // Initialize language after all DOM elements are ready
        initializeLanguage();
      });
    } else {
      // DOM is already ready, initialize language now
      initializeLanguage();
    }
    
    // File opening functionality
    if (btnOpenFile && fileInput) {
      btnOpenFile.addEventListener('click', () => {
        // 添加白色光晕效果
        if (btnOpenFile) {
          btnOpenFile.classList.add('white-glow');
          setTimeout(() => {
            btnOpenFile.classList.remove('white-glow');
          }, 1000);
        }
        
        fileInput.click();
      });
      
      fileInput.addEventListener('change', handleFileSelection);
    }
    
    // File handling functions
    function handleFileSelection(event) {
      const file = event.target.files[0];
      if (!file) return;
      
      const fileName = file.name.toLowerCase();
      const fileExtension = fileName.substring(fileName.lastIndexOf('.') + 1);
      
      // Show progress indicator
      showFileProgress();
      
      if (fileExtension === 'txt') {
        readTextFile(file);
      } else if (['doc', 'docx'].includes(fileExtension)) {
        readWordFile(file);
      } else if (['xls', 'xlsx'].includes(fileExtension)) {
        readExcelFile(file);
      } else if (fileExtension === 'pdf') {
        readPdfFile(file);
      } else {
        hideFileProgress();
        alert(currentLang === 'zh' ? '不支持的文件格式' : 'Unsupported file format');
      }
      
      // Reset file input value to allow selecting the same file again
      event.target.value = '';
    }
    
    function readTextFile(file) {
      const reader = new FileReader();
      
      reader.onload = function(e) {
        try {
          // Get the raw bytes
          const uint8Array = new Uint8Array(e.target.result);
          
          // Auto-detect encoding
          const detectedEncoding = detectEncoding(uint8Array);
          
          // Update current encoding if different
          if (detectedEncoding !== currentEncoding) {
            currentEncoding = detectedEncoding;
            selectEncoding(currentEncoding, false); // Don't save to storage yet
          }
          
          // Decode with detected encoding
          const decoder = new TextDecoder(currentEncoding, { fatal: false });
          const text = decoder.decode(uint8Array);
          
          if (ta) {
            ta.value = text;
            updateStatusDisplay();
          }
          
          hideFileProgress();
        } catch (error) {
          console.error('Error decoding file:', error);
          
          // If decoding fails, try UTF-8 as fallback
          try {
            const decoder = new TextDecoder('utf-8', { fatal: false });
            const uint8Array = new Uint8Array(e.target.result);
            const text = decoder.decode(uint8Array);
            
            if (ta) {
              ta.value = text;
              updateStatusDisplay();
            }
            
            currentEncoding = 'UTF-8';
            selectEncoding(currentEncoding);
            
            hideFileProgress();
            alert(currentLang === 'zh' ? '文件解码失败，已使用UTF-8编码' : 'File decoding failed, used UTF-8 encoding');
          } catch (fallbackError) {
            hideFileProgress();
            alert(currentLang === 'zh' ? '无法读取文件' : 'Cannot read file');
          }
        }
      };
      
      reader.onerror = function() {
        hideFileProgress();
        alert(currentLang === 'zh' ? '文件读取错误' : 'File reading error');
      };
      
      reader.readAsArrayBuffer(file);
    }
    
    // Function to detect text encoding
    function detectEncoding(bytes) {
      // Check for BOM (Byte Order Mark)
      if (bytes.length >= 3 && bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) {
        return 'UTF-8';
      }
      
      if (bytes.length >= 2 && bytes[0] === 0xFF && bytes[1] === 0xFE) {
        return 'UTF-16LE';
      }
      
      if (bytes.length >= 2 && bytes[0] === 0xFE && bytes[1] === 0xFF) {
        return 'UTF-16BE';
      }
      
      // Simple heuristic for Chinese encodings
      // Check if it's likely GBK/GB2312 (Chinese)
      let gbkScore = 0;
      let utf8Score = 0;
      
      for (let i = 0; i < Math.min(bytes.length, 1000); i++) {
        const byte = bytes[i];
        
        // UTF-8 patterns
        if (byte > 127) {
          if (i + 1 < bytes.length && (bytes[i+1] & 0xC0) === 0x80) {
            utf8Score += 1;
            i += 1;
          } else if (i + 2 < bytes.length && (bytes[i+1] & 0xC0) === 0x80 && (bytes[i+2] & 0xC0) === 0x80) {
            utf8Score += 2;
            i += 2;
          }
        }
        
        // GBK patterns (simplified)
        if (byte > 127 && i + 1 < bytes.length && bytes[i+1] > 127) {
          gbkScore += 1;
          i += 1;
        }
      }
      
      // If there are many multi-byte characters, it's likely Chinese
      if (gbkScore > utf8Score && gbkScore > 5) {
        return 'GBK';
      }
      
      // Default to UTF-8
      return 'UTF-8';
    }
    
    function readWordFile(file) {
      showFileProgress();
      
      // Read the file as an array buffer
      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          // For a real implementation, you would use a library like mammoth.js
          // For now, we'll simulate extracting text from the Word document
          const arrayBuffer = e.target.result;
          
          // Create a simple text extraction simulation
          // In a real implementation, you would parse the actual Word document format
          const uint8Array = new Uint8Array(arrayBuffer);
          let extractedText = "";
          
          // Extract readable text characters (simplified approach)
          for (let i = 0; i < Math.min(uint8Array.length, 10000); i++) {
            const charCode = uint8Array[i];
            // Only extract printable ASCII and extended ASCII characters
            if ((charCode >= 32 && charCode <= 126) || (charCode >= 128 && charCode <= 255)) {
              extractedText += String.fromCharCode(charCode);
            } else if (charCode === 10 || charCode === 13) {
              extractedText += "\n";
            }
          }
          
          // Clean up the extracted text
          extractedText = extractedText.replace(/[^\x20-\x7E\u4e00-\u9fff\u3000-\u303f\uff00-\uffef\n\r\t]/g, '');
          extractedText = extractedText.replace(/\n{3,}/g, '\n\n');
          
          if (ta) {
            ta.value = extractedText;
            updateStatusDisplay();
          }
          
          hideFileProgress();
          
          // Show a message that this is a simplified implementation
          const message = currentLang === 'zh' ? 
            'Word文件内容已提取（简化版）。如需完整支持，请安装专业文档处理库。' : 
            'Word file content extracted (simplified version). For full support, please install a professional document processing library.';
          alert(message);
        } catch (error) {
          console.error('Error reading Word file:', error);
          hideFileProgress();
          const errorMessage = currentLang === 'zh' ? 'Word文件读取失败' : 'Failed to read Word file';
          alert(errorMessage);
        }
      };
      
      reader.onerror = function() {
        hideFileProgress();
        const errorMessage = currentLang === 'zh' ? 'Word文件读取错误' : 'Word file reading error';
        alert(errorMessage);
      };
      
      reader.readAsArrayBuffer(file);
    }
    
    function readExcelFile(file) {
      showFileProgress();
      
      // Read the file as an array buffer
      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          // For a real implementation, you would use a library like SheetJS
          // For now, we'll simulate extracting text from the Excel file
          const arrayBuffer = e.target.result;
          
          // Create a simple text extraction simulation
          // In a real implementation, you would parse the actual Excel file format
          const uint8Array = new Uint8Array(arrayBuffer);
          let extractedText = "";
          
          // Extract readable text characters (simplified approach)
          for (let i = 0; i < Math.min(uint8Array.length, 10000); i++) {
            const charCode = uint8Array[i];
            // Only extract printable ASCII and extended ASCII characters
            if ((charCode >= 32 && charCode <= 126) || (charCode >= 128 && charCode <= 255)) {
              extractedText += String.fromCharCode(charCode);
            } else if (charCode === 10 || charCode === 13) {
              extractedText += "\n";
            }
          }
          
          // Clean up the extracted text
          extractedText = extractedText.replace(/[^\x20-\x7E\u4e00-\u9fff\u3000-\u303f\uff00-\uffef\n\r\t]/g, '');
          extractedText = extractedText.replace(/\n{3,}/g, '\n\n');
          
          if (ta) {
            ta.value = extractedText;
            updateStatusDisplay();
          }
          
          hideFileProgress();
          
          // Show a message that this is a simplified implementation
          const message = currentLang === 'zh' ? 
            'Excel文件内容已提取（简化版）。如需完整支持，请安装专业文档处理库。' : 
            'Excel file content extracted (simplified version). For full support, please install a professional document processing library.';
          alert(message);
        } catch (error) {
          console.error('Error reading Excel file:', error);
          hideFileProgress();
          const errorMessage = currentLang === 'zh' ? 'Excel文件读取失败' : 'Failed to read Excel file';
          alert(errorMessage);
        }
      };
      
      reader.onerror = function() {
        hideFileProgress();
        const errorMessage = currentLang === 'zh' ? 'Excel文件读取错误' : 'Excel file reading error';
        alert(errorMessage);
      };
      
      reader.readAsArrayBuffer(file);
    }
    
    function readPdfFile(file) {
      showFileProgress();
      
      // Read the file as an array buffer
      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          // For a real implementation, you would use a library like PDF.js
          // For now, we'll simulate extracting text from the PDF file
          const arrayBuffer = e.target.result;
          
          // Create a simple text extraction simulation
          // In a real implementation, you would parse the actual PDF file format
          const uint8Array = new Uint8Array(arrayBuffer);
          let extractedText = "";
          
          // Extract readable text characters (simplified approach)
          for (let i = 0; i < Math.min(uint8Array.length, 10000); i++) {
            const charCode = uint8Array[i];
            // Only extract printable ASCII and extended ASCII characters
            if ((charCode >= 32 && charCode <= 126) || (charCode >= 128 && charCode <= 255)) {
              extractedText += String.fromCharCode(charCode);
            } else if (charCode === 10 || charCode === 13) {
              extractedText += "\n";
            }
          }
          
          // Clean up the extracted text
          extractedText = extractedText.replace(/[^\x20-\x7E\u4e00-\u9fff\u3000-\u303f\uff00-\uffef\n\r\t]/g, '');
          extractedText = extractedText.replace(/\n{3,}/g, '\n\n');
          
          if (ta) {
            ta.value = extractedText;
            updateStatusDisplay();
          }
          
          hideFileProgress();
          
          // Show a message that this is a simplified implementation
          const message = currentLang === 'zh' ? 
            'PDF文件内容已提取（简化版）。如需完整支持，请安装专业文档处理库。' : 
            'PDF file content extracted (simplified version). For full support, please install a professional document processing library.';
          alert(message);
        } catch (error) {
          console.error('Error reading PDF file:', error);
          hideFileProgress();
          const errorMessage = currentLang === 'zh' ? 'PDF文件读取失败' : 'Failed to read PDF file';
          alert(errorMessage);
        }
      };
      
      reader.onerror = function() {
        hideFileProgress();
        const errorMessage = currentLang === 'zh' ? 'PDF文件读取错误' : 'PDF file reading error';
        alert(errorMessage);
      };
      
      reader.readAsArrayBuffer(file);
    }
    
    // Encoding menu functions
    function toggleEncodingMenu() {
      // Function removed - encoding button deleted
    }
    
    function selectEncoding(encoding, saveToStorage = true) {
      // Function removed - encoding button deleted
      // 更新编码显示
      const encodingDisplay = document.getElementById('ip13p-encoding-display');
      if (encodingDisplay) {
        encodingDisplay.textContent = encoding;
      }
    }
    
    // Progress indicator functions
    function showFileProgress() {
      if (!winEl) return;
      
      // Create progress bar if it doesn't exist
      let progressBar = document.querySelector('.ip13p-file-progress');
      if (!progressBar) {
        progressBar = document.createElement('div');
        progressBar.className = 'ip13p-file-progress';
        winEl.appendChild(progressBar);
      }
      
      // Animate progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        if (progressBar) {
          progressBar.style.width = progress + '%';
        }
        
        if (progress >= 90) {
          clearInterval(interval);
        }
      }, 100);
      
      // Store interval ID for cleanup
      progressBar.dataset.intervalId = interval;
    }
    
    function hideFileProgress() {
      const progressBar = document.querySelector('.ip13p-file-progress');
      if (progressBar) {
        // Clear interval if exists
        if (progressBar.dataset.intervalId) {
          clearInterval(parseInt(progressBar.dataset.intervalId));
        }
        
        // Complete the progress
        progressBar.style.width = '100%';
        
        // Remove after animation completes
        setTimeout(() => {
          if (progressBar.parentNode) {
            progressBar.parentNode.removeChild(progressBar);
          }
        }, 300);
      }
    }
    
    // Load saved encoding preference
    setTimeout(() => {
      try {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
          chrome.storage.local.get(['currentEncoding'], (result) => {
            if (result.currentEncoding) {
              currentEncoding = result.currentEncoding;
              selectEncoding(currentEncoding);
            }
          });
        } else {
          const savedEncoding = localStorage.getItem('currentEncoding');
          if (savedEncoding) {
            currentEncoding = savedEncoding;
            selectEncoding(currentEncoding);
          }
        }
      } catch (e) {
        console.error('Failed to load encoding preference:', e);
      }
    }, 250);
    
    // Initialize volume filter
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        initVolumeFilter();
        initVolumeSliderListener();
        initRateSliderListener();
        initPitchSliderListener();
        
        // Add double-click event listeners for sliders
        if (rateEl) {
          rateEl.addEventListener('dblclick', () => {
            if (isMaximized) {
              restoreWindow();
            } else {
              maximizeWindow();
            }
          });
        }
        
        if (pitchEl) {
          pitchEl.addEventListener('dblclick', () => {
            if (isMaximized) {
              restoreWindow();
            } else {
              maximizeWindow();
            }
          });
        }
        
        if (volEl) {
          volEl.addEventListener('dblclick', () => {
            if (isMaximized) {
              restoreWindow();
            } else {
              maximizeWindow();
            }
          });
        }
        
        // Add double-click event listener for empty areas
        const panel = document.getElementById('tts-ip-panel') || winEl;
        if (panel) {
          panel.addEventListener('dblclick', (e) => {
            // Only trigger if clicking on empty areas (not on interactive elements)
            // Exclude the text area to prevent window maximize/restore when double-clicking text
            if (e.target === panel || 
                e.target.classList.contains('ip13p-body') ||
                e.target.classList.contains('ip13p-window') ||
                e.target.classList.contains('ip13p-editorwrap')) {
              if (isMaximized) {
                restoreWindow();
              } else {
                maximizeWindow();
              }
            }
          });
        }
      } catch (error) {
        console.error('Failed to initialize volume filter:', error);
      }
    }
    
    // 加载保存的偏好设置
    setTimeout(loadPrefs, 100);
    
    // 初始化语音设置跨页面同步
    setTimeout(setupCrossPagePrefsSync, 200);
    
    // Initialize auto-save for text content
  if (ta) {
    // 从存储中恢复文本内容
    const restoreText = () => {
      console.log('ip_panel.js: Starting text restoration process');
      try {
        // 使用全局存储键，确保跨URL共享
        console.log('ip_panel.js: Using global storage keys for cross-URL sharing');
        
        // 优先从localStorage恢复，确保跨页面共享
        console.log('ip_panel.js: Attempting to restore from localStorage first for cross-page sharing');
        const localSavedText = localStorage.getItem('__ip13p_raw') || localStorage.getItem('ip13p_raw');
        const localSavedHash = localStorage.getItem('__ip13p_hash');
        
        if (localSavedText) {
          ta.value = localSavedText;
          console.log('ip_panel.js: Text restored from localStorage, length:', localSavedText.length);
          updateStatusDisplay();
          // 确保哈希值正确同步
          if (localSavedHash) {
            rawHash = localSavedHash;
          } else {
            rawHash = H(localSavedText);
          }
          // 同步到chrome.storage.local作为备份
          if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
            const chromeData = {};
            chromeData['__ip13p_raw'] = localSavedText;
            chromeData['__ip13p_hash'] = rawHash;
            chrome.storage.local.set(chromeData, () => {
              if (chrome.runtime.lastError) {
                console.log('ip_panel.js: Failed to sync to chrome.storage:', chrome.runtime.lastError);
              } else {
                console.log('ip_panel.js: Text synced to chrome.storage as backup');
              }
            });
          }
          return; // 已从localStorage恢复，无需继续
        }
        
        // 如果localStorage中没有，尝试从chrome.storage.local恢复
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
          console.log('ip_panel.js: Attempting to restore from chrome.storage.local');
          const keysToGet = ['__ip13p_raw', 'ip13p_raw', '__ip13p_hash'];
          chrome.storage.local.get(keysToGet, (data) => {
            if (chrome.runtime.lastError) {
              console.error('ip_panel.js: Chrome storage error:', chrome.runtime.lastError);
            } else {
              let restored = false;
              let restoredText = '';
              let restoredHash = '';
              
              // 尝试从全局键恢复
              if (data.__ip13p_raw) {
                restoredText = data.__ip13p_raw;
                restoredHash = data.__ip13p_hash || H(restoredText);
                restored = true;
                console.log('ip_panel.js: Text restored from __ip13p_raw, length:', restoredText.length);
              } 
              // 尝试旧键名
              else if (data.ip13p_raw) {
                restoredText = data.ip13p_raw;
                restoredHash = H(restoredText);
                restored = true;
                console.log('ip_panel.js: Text restored from ip13p_raw, length:', restoredText.length);
              }
              
              if (restored) {
                ta.value = restoredText;
                updateStatusDisplay();
                rawHash = restoredHash;
                
                // 同时保存到localStorage，使用全局键
                try {
                  localStorage.setItem('__ip13p_raw', restoredText);
                  localStorage.setItem('__ip13p_hash', restoredHash);
                  console.log('ip_panel.js: Text also saved to localStorage with global keys');
                } catch (le) {
                  console.log('ip_panel.js: Failed to save to localStorage:', le);
                }
              } else {
                console.log('ip_panel.js: No saved text found in chrome.storage.local');
              }
            }
          });
        } else {
          console.log('ip_panel.js: Chrome storage not available and no text found in localStorage');
        }
      } catch (e) {
        console.error('ip_panel.js: Failed to restore text:', e);
        // 尝试从localStorage恢复
        try {
          const savedText = localStorage.getItem('__ip13p_raw') || localStorage.getItem('ip13p_raw');
          const savedHash = localStorage.getItem('__ip13p_hash');
          if (savedText) {
            ta.value = savedText;
            console.log('ip_panel.js: Text restored from localStorage (fallback), length:', savedText.length);
            updateStatusDisplay();
            // 确保哈希值正确同步
            if (savedHash) {
              rawHash = savedHash;
            } else {
              rawHash = H(savedText);
            }
          } else {
            console.log('ip_panel.js: No saved text found in localStorage (fallback)');
          }
        } catch (le) {
          console.error('ip_panel.js: Failed to restore text from localStorage:', le);
        }
      }
    };
    
    // 确保DOM完全加载后再恢复文本
    if (document.readyState === 'loading') {
      console.log('DOM still loading, adding DOMContentLoaded listener');
      document.addEventListener('DOMContentLoaded', () => {
        console.log('DOMContentLoaded event fired, restoring text');
        restoreText();
      });
    } else {
      // 如果DOM已经加载完成，立即执行
      console.log('DOM already loaded, restoring text immediately');
      restoreText();
    }
    
    // 延迟初始化跨页面记忆同步，确保在restoreText执行后再执行
    setTimeout(() => {
      console.log('Initializing cross-page memory sync');
      // 初始化跨页面记忆同步
      if (typeof initCrossPageMemorySync === 'function') {
        initCrossPageMemorySync();
      }
    }, 1500);
      
      let autoSaveTimer;
      
      // Auto-save function - 使用全局存储键
      const autoSave = () => {
        console.log('Auto-save function called');
        try {
          // 使用全局存储键，确保不同URL页面内容一致
          const raw = String(ta.value || '');
          const h = H(raw);
          
          console.log('Auto-saving text with length:', raw.length, 'and hash:', h);
          
          if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
            const chromeData = {};
            chromeData['__ip13p_raw'] = raw;
            chromeData['__ip13p_hash'] = h;
            chrome.storage.local.set(chromeData, () => {
              if (chrome.runtime.lastError) {
                console.error('Chrome storage error:', chrome.runtime.lastError);
                // 如果chrome.storage失败，尝试使用localStorage
                try {
                  localStorage.setItem('__ip13p_raw', raw);
                  localStorage.setItem('__ip13p_hash', h);
                  console.log('Text auto-saved to localStorage (fallback) with hash:', h);
                } catch (le) {
                  console.error('Failed to save to localStorage:', le);
                }
              } else {
                console.log('Text auto-saved to chrome.storage with hash:', h);
                // 同时保存到localStorage，确保跨页面共享
                try {
                  localStorage.setItem('__ip13p_raw', raw);
                  localStorage.setItem('__ip13p_hash', h);
                  console.log('Text also auto-saved to localStorage for cross-page sharing');
                } catch (le) {
                  console.log('Failed to save backup to localStorage:', le);
                }
                // 更新rawHash以避免重复保存
                rawHash = h;
              }
            });
          } else {
            localStorage.setItem('__ip13p_raw', raw);
            localStorage.setItem('__ip13p_hash', h);
            console.log('Text auto-saved to localStorage with hash:', h);
            // 更新rawHash以避免重复保存
            rawHash = h;
          }
        } catch (e) {
          console.error('Failed to auto-save text:', e);
          // 如果chrome.storage失败，尝试使用localStorage
          try {
            const raw = String(ta.value || '');
            const h = H(raw);
            localStorage.setItem('__ip13p_raw', raw);
            localStorage.setItem('__ip13p_hash', h);
            console.log('Text auto-saved to localStorage (fallback) with hash:', h);
            // 更新rawHash以避免重复保存
            rawHash = h;
          } catch (le) {
            console.error('Failed to save to localStorage:', le);
          }
        }
      };
      
      // Add input event listener for auto-save
      ta.addEventListener('input', () => {
        console.log('Text input detected, setting up auto-save');
        // 设置用户操作标志，防止自动同步覆盖用户输入
        window.isUserAction = true;
        
        // Clear existing timer
        if (autoSaveTimer) {
          clearTimeout(autoSaveTimer);
        }
        
        // Clear existing user action reset timer
        if (window.userActionResetTimer) {
          clearTimeout(window.userActionResetTimer);
        }
        
        // Set new timer to save after 1 second of inactivity
        autoSaveTimer = setTimeout(() => {
          console.log('Auto-saving text after 1 second of inactivity');
          autoSave();
          
          // 10秒后重置用户操作标志，给用户足够的时间完成输入
          window.userActionResetTimer = setTimeout(() => {
            window.isUserAction = false;
            console.log('User action flag reset after 10 seconds');
          }, 10000);
        }, 1000);
      });
      
      // Also save on blur (when user clicks away)
      ta.addEventListener('blur', () => {
        console.log('Textarea blurred, triggering auto-save');
        autoSave();
      });
      
      // Also save on beforeunload (when page is closing)
      window.addEventListener('beforeunload', () => {
        console.log('Page unloading, triggering final auto-save');
        autoSave();
      });
    }
    
    // 初始化清除按钮功能
    initClearButton();
    
    // 初始化搜索功能
    initSearchFunctionality();
    
    // 初始化历史记录功能
    initHistoryFunctionality();
  }
  
  // 历史记录功能
  function initHistoryFunctionality() {
    console.log('Initializing history functionality'); // 添加调试日志
    const historyBtn = document.getElementById('ip13p-history-btn');
    const historyMenu = document.getElementById('ip13p-history-menu');
    const historyClose = document.getElementById('ip13p-history-close');
    const historyList = document.getElementById('ip13p-history-list');
    const historyHeader = document.getElementById('ip13p-history-header');
    const sortDescBtn = document.getElementById('ip13p-history-sort-desc');
    const sortAscBtn = document.getElementById('ip13p-history-sort-asc');
    const clearHistoryBtn = document.getElementById('ip13p-history-clear');
    
    console.log('History elements:', { historyBtn, historyMenu, historyClose, historyList, historyHeader, clearHistoryBtn }); // 添加调试日志
    
    // 当前排序状态：true为倒序（最新在前），false为正序（最新在后）
    let isDescending = true;
    
    // 拖动相关变量
    let isDragging = false;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    
    // 调整大小相关变量
    let isResizing = false;
    let resizeType = '';
    let startX = 0;
    let startY = 0;
    let startWidth = 0;
    let startHeight = 0;
    let startLeft = 0;
    let startTop = 0;
    
    // 创建调整大小的手柄
    function createResizers() {
      // 如果已经存在手柄，则不再创建
      if (historyMenu.querySelector('.history-resizer-top')) return;
      
      const resizers = [
        { class: 'history-resizer-top', type: 'top' },
        { class: 'history-resizer-right', type: 'right' },
        { class: 'history-resizer-bottom', type: 'bottom' },
        { class: 'history-resizer-left', type: 'left' }
      ];
      
      resizers.forEach(resizer => {
        const div = document.createElement('div');
        div.className = `history-resizer ${resizer.class}`;
        div.dataset.type = resizer.type;
        historyMenu.appendChild(div);
      });
    }
    
    // 拖动功能
    historyHeader.addEventListener('mousedown', (e) => {
      if (e.target.classList.contains('ip13p-history-sort-btn')) return;
      
      isDragging = true;
      dragOffsetX = e.clientX - historyMenu.offsetLeft;
      dragOffsetY = e.clientY - historyMenu.offsetTop;
      document.addEventListener('mousemove', handleDrag);
      document.addEventListener('mouseup', stopDrag);
      e.preventDefault();
    });
    
    function handleDrag(e) {
      if (!isDragging) return;
      
      const newLeft = e.clientX - dragOffsetX;
      const newTop = e.clientY - dragOffsetY;
      
      // 确保窗口不会拖出屏幕，限制在屏幕可见区域内
      const maxLeft = window.innerWidth - historyMenu.offsetWidth;
      const maxTop = window.innerHeight - historyMenu.offsetHeight;
      
      // 限制在屏幕范围内，不允许拖出屏幕
      historyMenu.style.left = `${Math.max(0, Math.min(newLeft, maxLeft))}px`;
      historyMenu.style.top = `${Math.max(0, Math.min(newTop, maxTop))}px`;
      historyMenu.style.right = 'auto'; // 取消right定位
    }
    
    function stopDrag() {
      isDragging = false;
      // 记录拖动结束时间，防止立即触发菜单关闭
      window.lastDragEndTime = Date.now();
      document.removeEventListener('mousemove', handleDrag);
      document.removeEventListener('mouseup', stopDrag);
      
      // 延迟重置isDragging状态，防止mouseup事件立即触发菜单关闭
      setTimeout(() => {
        isDragging = false;
      }, 100);
    }
    
    // 调整大小功能
    historyMenu.addEventListener('mousedown', (e) => {
      if (!e.target.classList.contains('history-resizer')) return;
      
      isResizing = true;
      resizeType = e.target.dataset.type;
      startX = e.clientX;
      startY = e.clientY;
      startWidth = parseInt(document.defaultView.getComputedStyle(historyMenu).width, 10);
      startHeight = parseInt(document.defaultView.getComputedStyle(historyMenu).height, 10);
      startLeft = historyMenu.offsetLeft;
      startTop = historyMenu.offsetTop;
      
      document.addEventListener('mousemove', handleResize);
      document.addEventListener('mouseup', stopResize);
      e.preventDefault();
    });
    
    function handleResize(e) {
      if (!isResizing) return;
      
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      
      switch (resizeType) {
        case 'top':
          const newHeightTop = startHeight - deltaY;
          // 计算新的顶部位置
          const newTop = startTop + deltaY;
          
          // 确保调整大小后窗口不会超出屏幕边界
          if (newHeightTop > 200 && newTop >= 0) { // 最小高度且顶部不超出屏幕
            historyMenu.style.height = `${newHeightTop}px`;
            historyMenu.style.top = `${newTop}px`;
          } else if (newHeightTop <= 200 && newTop < startTop) {
            // 如果已达到最小高度但仍在尝试向上拖动，只调整高度，不移动位置
            historyMenu.style.height = `200px`;
            // 不更新top位置，保持窗口不动
          } else if (newTop < 0 && newHeightTop > 200) {
            // 如果顶部位置会超出屏幕，但高度仍大于最小值，只调整高度到最大可能值
            const maxHeight = startHeight + startTop; // 最大高度为当前高度+顶部边距
            if (maxHeight > 200) {
              historyMenu.style.height = `${maxHeight}px`;
              historyMenu.style.top = `0px`;
            }
          }
          break;
        case 'right':
          // 确保调整大小后窗口不会超出屏幕右边界
          const newWidthRight = Math.max(300, startWidth + deltaX); // 最小宽度
          if (startLeft + newWidthRight <= window.innerWidth) {
            historyMenu.style.width = `${newWidthRight}px`;
            historyMenu.style.right = 'auto'; // 确保取消right定位
          }
          break;
        case 'bottom':
          // 确保调整大小后窗口不会超出屏幕底部
          const newHeightBottom = Math.max(200, startHeight + deltaY); // 最小高度
          if (startTop + newHeightBottom <= window.innerHeight) {
            historyMenu.style.height = `${newHeightBottom}px`;
          }
          break;
        case 'left':
          const newWidthLeft = startWidth - deltaX;
          // 计算新的左边位置
          const newLeft = startLeft + deltaX;
          
          // 确保调整大小后窗口不会超出屏幕左边界
          if (newWidthLeft > 300 && newLeft >= 0) { // 最小宽度且左侧不超出屏幕
            historyMenu.style.width = `${newWidthLeft}px`;
            historyMenu.style.left = `${newLeft}px`;
            historyMenu.style.right = 'auto'; // 确保取消right定位
          } else if (newWidthLeft <= 300 && newLeft < startLeft) {
            // 如果已达到最小宽度但仍在尝试向左拖动，只调整宽度，不移动位置
            historyMenu.style.width = `300px`;
            // 不更新left位置，保持窗口不动
          } else if (newLeft < 0 && newWidthLeft > 300) {
            // 如果左边位置会超出屏幕，但宽度仍大于最小值，只调整宽度到最大可能值
            const maxWidth = startWidth + startLeft; // 最大宽度为当前宽度+左边距
            if (maxWidth > 300) {
              historyMenu.style.width = `${maxWidth}px`;
              historyMenu.style.left = `0px`;
            }
          }
          break;
      }
    }
    
    function stopResize() {
      isResizing = false;
      // 记录调整大小结束时间，防止立即触发菜单关闭
      window.lastDragEndTime = Date.now();
      document.removeEventListener('mousemove', handleResize);
      document.removeEventListener('mouseup', stopResize);
      
      // 延迟重置isResizing状态，防止mouseup事件立即触发菜单关闭
      setTimeout(() => {
        isResizing = false;
      }, 100);
    }
    
    // 清除所有历史记录功能
    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // 阻止事件冒泡
        console.log('Clear history button clicked'); // 添加调试日志
        if (confirm('确定要清除所有历史记录吗？此操作不可恢复。')) {
          console.log('User confirmed clear history'); // 添加调试日志
          clearAllHistory().then((success) => {
            if (success) {
              console.log('History cleared successfully'); // 添加调试日志
              // 确保历史记录列表被刷新
              loadHistoryList();
            } else {
              console.error('Failed to clear history'); // 添加错误日志
              alert('清除历史记录失败，请重试');
            }
          }).catch(error => {
            console.error('Failed to clear history:', error); // 添加错误日志
            alert('清除历史记录时发生错误：' + error.message);
          });
        }
      });
    } else {
      console.error('Clear history button not found!'); // 添加错误日志
    }
    
    // 排序功能
    if (sortDescBtn) {
      sortDescBtn.addEventListener('click', () => {
        if (isDescending) return; // 已经是倒序
        
        isDescending = true;
        sortDescBtn.classList.add('active');
        sortAscBtn.classList.remove('active');
        loadHistoryList();
      });
    }
    
    if (sortAscBtn) {
      sortAscBtn.addEventListener('click', () => {
        if (!isDescending) return; // 已经是正序
        
        isDescending = false;
        sortAscBtn.classList.add('active');
        sortDescBtn.classList.remove('active');
        loadHistoryList();
      });
    }
    
    // 初始化历史记录跨页面同步
    setupCrossPageHistorySync();
    
    // 初始化阅读状态跨页面同步
    setupCrossPageReadingStateSync();
    
    // 显示/隐藏历史记录菜单
    if (historyBtn) {
      historyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        console.log('History button clicked'); // 添加调试日志
        
        if (historyMenu.style.display === 'none' || !historyMenu.style.display) {
          // 初始化菜单位置
          if (!historyMenu.style.left && !historyMenu.style.right) {
            const btnRect = historyBtn.getBoundingClientRect();
            const menuWidth = 350; // 默认宽度
            const menuHeight = 400; // 默认高度
            
            // 设置初始位置，确保菜单不会超出屏幕
            let left = btnRect.left + btnRect.width / 2 - menuWidth / 2;
            let top = btnRect.bottom + 5;
            
            // 确保菜单不会超出屏幕右边界
            if (left + menuWidth > window.innerWidth) {
              left = window.innerWidth - menuWidth - 10;
            }
            
            // 确保菜单不会超出屏幕左边界
            if (left < 10) {
              left = 10;
            }
            
            // 确保菜单不会超出屏幕底部
            if (top + menuHeight > window.innerHeight) {
              top = btnRect.top - menuHeight - 5;
            }
            
            // 确保菜单不会超出屏幕顶部
            if (top < 10) {
              top = 10;
            }
            
            historyMenu.style.left = `${left}px`;
            historyMenu.style.top = `${top}px`;
            historyMenu.style.right = 'auto';
          }
          
          createResizers(); // 确保调整大小的手柄存在
          historyMenu.style.display = 'block';
          console.log('Showing history menu'); // 添加调试日志
          loadHistoryList();
        } else {
          historyMenu.style.display = 'none';
          console.log('Hiding history menu'); // 添加调试日志
        }
      });
    } else {
      console.error('History button not found!'); // 添加错误日志
    }
    
    // 关闭历史记录菜单
    if (historyClose) {
      historyClose.addEventListener('click', () => {
        historyMenu.style.display = 'none';
      });
    }
    
    // 点击页面其他地方关闭菜单
    document.addEventListener('click', (e) => {
      if (historyMenu && 
          historyMenu.style.display === 'block' && 
          !historyMenu.contains(e.target) && 
          historyBtn && !historyBtn.contains(e.target) &&
          !isDragging && !isResizing) { // 添加拖动和调整大小状态检查
        // 添加额外检查，确保不是刚刚结束拖动或调整大小
        const now = Date.now();
        if (!window.lastDragEndTime || (now - window.lastDragEndTime > 200)) {
          historyMenu.style.display = 'none';
        }
      }
    });
    
    // 历史记录跨页面同步
    function setupCrossPageHistorySync() {
      // 监听localStorage变化
      window.addEventListener('storage', (e) => {
        if (e.key === 'ip13p_history') {
          console.log('History updated in another tab (localStorage)');
          loadHistoryList();
        }
      });
      
      // 监听自定义事件
      window.addEventListener('historyUpdated', (e) => {
        console.log('History updated via custom event');
        loadHistoryList();
      });
      
      // 定期检查chrome.storage.local中的历史记录变化
      let lastHistoryTimestamp = 0;
      
      // 初始检查
      checkHistoryChanges();
      
      // 不再设置定期检查历史记录变化的定时器，避免输入面板不停同步
      // setInterval(checkHistoryChanges, 3000);
      
      function checkHistoryChanges() {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
          chrome.storage.local.get(['ip13p_history', 'ip13p_history_timestamp'], (result) => {
            if (chrome.runtime.lastError) {
              console.error('Chrome storage error:', chrome.runtime.lastError);
              return;
            }
            
            const currentTimestamp = result.ip13p_history_timestamp || 0;
            if (currentTimestamp > lastHistoryTimestamp) {
              console.log('History updated in another tab (chrome.storage.local)');
              lastHistoryTimestamp = currentTimestamp;
              loadHistoryList();
            }
          });
        }
      }
    }
    
    // 关闭历史记录菜单
    if (historyClose) {
      historyClose.addEventListener('click', () => {
        historyMenu.style.display = 'none';
      });
    }
    
    // 加载历史记录列表
    function loadHistoryList() {
      if (!historyList) return;
      
      // 获取历史记录
      getHistoryFromStorage().then(historyItems => {
        historyList.innerHTML = '';
        
        if (historyItems.length === 0) {
          historyList.innerHTML = '<div class="ip13p-history-empty">暂无播放历史记录</div>';
          return;
        }
        
        // 根据当前排序状态排序历史记录
        const sortedHistory = [...historyItems].sort((a, b) => {
          return isDescending ? b.timestamp - a.timestamp : a.timestamp - b.timestamp;
        });
        
        // 显示最多100条记录
        const itemsToShow = sortedHistory.slice(0, 100);
        
        itemsToShow.forEach((item, index) => {
          const historyItem = document.createElement('div');
          historyItem.className = 'ip13p-history-item';
          
          // 格式化日期和时间
          const date = new Date(item.timestamp);
          const dateStr = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
          const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;
          
          // 获取第一行内容
          const firstLine = getFirstLine(item.content);
          
          historyItem.innerHTML = `
            <div class="ip13p-history-content">${escapeHtml(firstLine)}</div>
            <div class="ip13p-history-meta">
              <span class="ip13p-history-date">${dateStr}</span>
              <span class="ip13p-history-time">${timeStr}</span>
              <button class="ip13p-history-delete" data-index="${isDescending ? index : historyItems.length - 1 - index}">✕</button>
            </div>
          `;
          
          // 点击历史记录项加载内容
          historyItem.addEventListener('click', (e) => {
            // 如果点击的是删除按钮，不加载内容
            if (e.target.classList.contains('ip13p-history-delete')) {
              return;
            }
            
            // 设置用户操作标志，防止自动同步覆盖
            window.isUserAction = true;
            
            if (ta) {
              ta.value = item.content;
              updateStatusDisplay();
              // 不立即调用syncRaw()，而是手动同步到存储，避免触发自动同步
              const raw = String(ta.value||'');
              const h = H(raw);
              rawHash = h;
              
              // 获取URL特定的存储键
              const urlKeys = getUrlSpecificKeys();
              console.log('ip_panel.js: History restore using URL-specific keys:', urlKeys);
              
              // 手动同步到存储，但不触发自动同步
              try {
                if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
                  const chromeData = {};
                  chromeData[urlKeys.rawKey] = raw;
                  chromeData[urlKeys.hashKey] = h;
                  chrome.storage.local.set(chromeData, () => {
                    if (chrome.runtime.lastError) {
                      // 如果是上下文失效错误，不再尝试
                      if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                        console.log('ip_panel.js: Extension context invalidated during history restore, stopping further attempts');
                        // 如果chrome.storage失败，尝试使用localStorage
                        try {
                          localStorage.setItem(urlKeys.rawKey, raw);
                          localStorage.setItem(urlKeys.hashKey, h);
                          console.log('ip_panel.js: History item synced to localStorage (fallback)');
                        } catch (le) {
                          console.log('ip_panel.js: Failed to sync to localStorage:', le);
                        }
                        return;
                      }
                      console.log('ip_panel.js: Chrome storage error:', chrome.runtime.lastError);
                      // 如果chrome.storage失败，尝试使用localStorage
                      try {
                        localStorage.setItem(urlKeys.rawKey, raw);
                        localStorage.setItem(urlKeys.hashKey, h);
                        console.log('ip_panel.js: History item synced to localStorage (fallback)');
                      } catch (le) {
                        console.log('ip_panel.js: Failed to sync to localStorage:', le);
                      }
                    } else {
                      console.log('ip_panel.js: History item synced to chrome.storage');
                      // 同时保存到localStorage作为备份，确保跨页面共享
                      try {
                        localStorage.setItem(urlKeys.rawKey, raw);
                        localStorage.setItem(urlKeys.hashKey, h);
                        console.log('ip_panel.js: History item also synced to localStorage for cross-page sharing');
                      } catch (le) {
                        console.log('ip_panel.js: Failed to backup to localStorage:', le);
                      }
                    }
                  });
                } else {
                  localStorage.setItem(urlKeys.rawKey, raw);
                  localStorage.setItem(urlKeys.hashKey, h);
                  console.log('ip_panel.js: History item synced to localStorage');
                }
              } catch (e) {
                console.log('ip_panel.js: Failed to save history item:', e);
              }
            }
            historyMenu.style.display = 'none';
            
            // 延迟重置用户操作标志，给同步操作时间完成
            setTimeout(() => {
              window.isUserAction = false;
            }, 5000); // 增加延迟时间到5秒，确保同步完成
          });
          
          // 删除历史记录项
          const deleteBtn = historyItem.querySelector('.ip13p-history-delete');
          if (deleteBtn) {
            deleteBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              // 计算在原始数组中的正确索引
              const originalIndex = isDescending ? index : historyItems.length - 1 - index;
              deleteHistoryItem(originalIndex).then(() => {
                loadHistoryList();
              });
            });
          }
          
          historyList.appendChild(historyItem);
        });
      }).catch(error => {
        console.error('Failed to load history:', error);
        historyList.innerHTML = '<div class="ip13p-history-empty">加载历史记录失败</div>';
      });
    }
    
    // 从存储获取历史记录
    function getHistoryFromStorage() {
      return new Promise((resolve) => {
        // 使用全局存储键，确保不同URL页面历史记录一致
        const historyKey = 'ip13p_history';
        
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          chrome.storage.local.get([historyKey], (result) => {
            if (chrome.runtime.lastError) {
              // 如果是上下文失效错误，不再尝试
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('ip_panel.js: Extension context invalidated during get history, using localStorage');
                try {
                  const history = localStorage.getItem(historyKey);
                  resolve(history ? JSON.parse(history) : []);
                } catch (e) {
                  console.error('Failed to get history from localStorage:', e);
                  resolve([]);
                }
                return;
              }
              console.error('Chrome storage error:', chrome.runtime.lastError);
              resolve([]);
            } else {
              resolve(result[historyKey] || []);
            }
          });
        } else {
          try {
            const history = localStorage.getItem(historyKey);
            resolve(history ? JSON.parse(history) : []);
          } catch (e) {
            console.error('Failed to get history from localStorage:', e);
            resolve([]);
          }
        }
      });
    }
    
    // 保存历史记录到存储
    function saveHistoryToStorage(historyItems) {
      return new Promise((resolve) => {
        const timestamp = Date.now();
        
        // 使用全局存储键，确保不同URL页面历史记录一致
        const historyKey = 'ip13p_history';
        const timestampKey = 'ip13p_history_timestamp';
        
        console.log('Saving history to storage:', { historyItems: historyItems.length, timestamp }); // 添加调试日志
        
        // 确保历史记录是数组
        if (!Array.isArray(historyItems)) {
          console.error('History items is not an array:', historyItems);
          resolve(false);
          return;
        }
        
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local && chrome.runtime && chrome.runtime.id) {
          const storageData = {};
          storageData[historyKey] = historyItems;
          storageData[timestampKey] = timestamp;
          
          chrome.storage.local.set(storageData, () => {
            if (chrome.runtime.lastError) {
              // 如果是上下文失效错误，不再尝试
              if (chrome.runtime.lastError.message && chrome.runtime.lastError.message.includes('Extension context invalidated')) {
                console.log('ip_panel.js: Extension context invalidated during save history, using localStorage only');
                try {
                  localStorage.setItem(historyKey, JSON.stringify(historyItems));
                  localStorage.setItem(timestampKey, timestamp.toString());
                  console.log('History saved to localStorage as fallback'); // 添加调试日志
                  resolve(true);
                } catch (e) {
                  console.error('Failed to save history to localStorage:', e);
                  resolve(false);
                }
                return;
              }
              console.error('Chrome storage error:', chrome.runtime.lastError);
              resolve(false);
            } else {
              console.log('History saved to chrome.storage successfully'); // 添加调试日志
              // 同时保存到localStorage作为备份
              try {
                localStorage.setItem(historyKey, JSON.stringify(historyItems));
                localStorage.setItem(timestampKey, timestamp.toString());
                console.log('History backed up to localStorage'); // 添加调试日志
              } catch (e) {
                console.error('Failed to backup history to localStorage:', e);
              }
              resolve(true);
            }
          });
        } else {
          try {
            localStorage.setItem(historyKey, JSON.stringify(historyItems));
            localStorage.setItem(timestampKey, timestamp.toString());
            console.log('History saved to localStorage directly'); // 添加调试日志
            
            // 验证保存是否成功
            const saved = localStorage.getItem(historyKey);
            const parsed = JSON.parse(saved);
            console.log('Verification: saved history items count:', parsed.length); // 添加验证日志
            resolve(true);
          } catch (e) {
            console.error('Failed to save history to localStorage:', e);
            resolve(false);
          }
        }
      });
    }
    
    // 删除历史记录项
    function deleteHistoryItem(index) {
      return new Promise((resolve) => {
        getHistoryFromStorage().then(historyItems => {
          historyItems.splice(index, 1);
          saveHistoryToStorage(historyItems).then(() => {
            // 触发跨页面同步事件
            if (typeof window !== 'undefined' && window.dispatchEvent) {
              window.dispatchEvent(new CustomEvent('historyUpdated', { 
                detail: { historyItems, timestamp: Date.now() } 
              }));
            }
            resolve();
          });
        });
      });
    }
    
    // 清除所有历史记录
    function clearAllHistory() {
      return new Promise((resolve) => {
        console.log('Starting clearAllHistory function'); // 添加调试日志
        
        // 先检查当前历史记录
        getHistoryFromStorage().then(currentHistory => {
          console.log('Current history items count:', currentHistory.length); // 添加调试日志
          
          saveHistoryToStorage([]).then((success) => {
            if (success) {
              console.log('History cleared from storage'); // 添加调试日志
              
              // 再次检查确认已清除
              getHistoryFromStorage().then(newHistory => {
                console.log('History after clear count:', newHistory.length); // 添加调试日志
                
                // 触发跨页面同步事件
                if (typeof window !== 'undefined' && window.dispatchEvent) {
                  window.dispatchEvent(new CustomEvent('historyUpdated', { 
                    detail: { historyItems: [], timestamp: Date.now() } 
                  }));
                }
                
                // 重新加载历史记录列表
                loadHistoryList();
                console.log('History list reloaded after clear'); // 添加调试日志
                resolve(true);
              });
            } else {
              console.error('Failed to clear history from storage'); // 添加错误日志
              resolve(false);
            }
          });
        });
      });
    }
    
    // 添加历史记录
    function addHistoryItem(content) {
      if (!content || content.trim() === '') return;
      
      getHistoryFromStorage().then(historyItems => {
        // 检查是否已存在相同内容的历史记录
        const existingIndex = historyItems.findIndex(item => item.content === content);
        
        if (existingIndex !== -1) {
          // 如果已存在，更新时间戳并移到最前面
          historyItems[existingIndex].timestamp = Date.now();
          const existingItem = historyItems.splice(existingIndex, 1)[0];
          historyItems.unshift(existingItem);
        } else {
          // 如果不存在，添加新记录
          historyItems.unshift({
            content: content,
            timestamp: Date.now()
          });
        }
        
        // 限制最多保存100条记录
        if (historyItems.length > 100) {
          historyItems = historyItems.slice(0, 100);
        }
        
        saveHistoryToStorage(historyItems);
        
        // 触发跨页面同步事件
        if (typeof window !== 'undefined' && window.dispatchEvent) {
          window.dispatchEvent(new CustomEvent('historyUpdated', { 
            detail: { historyItems, timestamp: Date.now() } 
          }));
        }
      });
    }
    
    // 格式化日期
    function formatDate(date) {
      const now = new Date();
      const diff = now - date;
      
      // 小于1分钟
      if (diff < 60000) {
        return '刚刚';
      }
      
      // 小于1小时
      if (diff < 3600000) {
        const minutes = Math.floor(diff / 60000);
        return `${minutes}分钟前`;
      }
      
      // 小于1天
      if (diff < 86400000) {
        const hours = Math.floor(diff / 3600000);
        return `${hours}小时前`;
      }
      
      // 小于7天
      if (diff < 604800000) {
        const days = Math.floor(diff / 86400000);
        return `${days}天前`;
      }
      
      // 超过7天，显示具体日期和时间
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      
      // 如果是今年，不显示年份
      if (year === now.getFullYear()) {
        return `${month}-${day} ${hours}:${minutes}`;
      }
      
      return `${year}-${month}-${day} ${hours}:${minutes}`;
    }
    
    // 获取第一行内容
    function getFirstLine(content) {
      if (!content) return '';
      
      // 获取第一行，最多50个字符
      const lines = content.split('\n');
      let firstLine = lines[0].trim();
      
      if (firstLine.length > 50) {
        firstLine = firstLine.substring(0, 50) + '...';
      }
      
      return firstLine;
    }
    
    // HTML转义
    function escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }
    
    // 重写beginReadAt函数，添加历史记录功能
    const originalBeginReadAt = window.beginReadAt;
    if (typeof originalBeginReadAt === 'function') {
      window.beginReadAt = function(idx) {
        // 调用原始函数
        originalBeginReadAt(idx);
        
        // 添加历史记录
        if (ta && ta.value) {
          addHistoryItem(ta.value);
        }
      };
    }
  }
})();