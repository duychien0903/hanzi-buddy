(() => {
  'use strict';
  const COURSE = window.COURSE;
  const COURSE_WORDS = COURSE.units.flatMap(unit => unit.words);
  let WORDS = COURSE_WORDS.slice();
  let HSK_WORDS = [];
  const HSK_SOURCE = 'https://raw.githubusercontent.com/bezlant/hsk-3-vocabulary/main/hsk-3.0-vocabulary.json';
  const HSK_DB = 'hanzi-buddy-data';
  const HSK_STORE = 'datasets';
  const HSK_KEY = 'hsk-3.0-vocabulary-v1';
  const PAGE_SIZE = 50;
  let dictionaryPage = 0;
  const STORE_KEY = 'hanzi-buddy-plus-v1';
  const $ = id => document.getElementById(id);
  const now = () => Date.now();
  const dayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const emptyState = () => ({version:1, cards:{}, activeUnit:0, wordIndexes:{}, daily:{date:dayKey(),seconds:0}, totalSeconds:0, streak:0, lastStudy:'', quiz:{correct:0,attempts:0}, goal:10});
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (!saved || saved.version !== 1) return emptyState();
        return {...emptyState(), ...saved, cards: saved.cards && typeof saved.cards === 'object' ? saved.cards : {}, quiz: {...emptyState().quiz, ...saved.quiz}, daily: {...emptyState().daily, ...saved.daily}};
    } catch { return emptyState(); }
  }
  let state = loadState();
  if (state.daily.date !== dayKey()) state.daily = {date:dayKey(), seconds:0};
  let activeTab = 'home', subTab = 'grammar', flipped = false, quizQueue = [], quizAt = 0, quizLocked = false, quizCurrent = null;
  let sessionStarted = now(), toastTimer;

  function persist() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { notify('Không thể lưu dữ liệu — bộ nhớ trình duyệt có thể đã đầy.'); } }
  function notify(message) { const el=$('toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2500); }
  function unitFor(word) { return COURSE.units.find(unit => unit.id === word.unit); }
  function wordMeaning(word) { return word.vi || word.en || '—'; }
  function formatHskLevel(level) { return String(level) === '7-9' ? 'HSK 7–9' : `HSK ${level}`; }
  function currentDeckId() { return $('studyDeck').value || 'course'; }
  function currentDeckWords() {
    const deck = currentDeckId();
    if (deck === 'course') return currentUnit().words;
    const level = deck.slice(4);
    return HSK_WORDS.filter(word => String(word.level) === level);
  }
  function openHskDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(HSK_DB, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(HSK_STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async function getCachedHsk() {
    const db = await openHskDb();
    return new Promise((resolve, reject) => {
      const request = db.transaction(HSK_STORE, 'readonly').objectStore(HSK_STORE).get(HSK_KEY);
      request.onsuccess = () => { db.close(); resolve(request.result || null); };
      request.onerror = () => { db.close(); reject(request.error); };
    });
  }
  async function saveCachedHsk(words) {
    const db = await openHskDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(HSK_STORE, 'readwrite');
      tx.objectStore(HSK_STORE).put(words, HSK_KEY);
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => { db.close(); reject(tx.error); };
    });
  }
  function setHskWords(rows) {
    const vietnamese = new Map(COURSE_WORDS.map(word => [word.han, word.vi]));
    HSK_WORDS = rows.map((row, index) => ({
      id:`hsk-${row.level}-${row.simplified}-${index}`,
      han:row.simplified,
      traditional:row.traditional,
      py:row.pinyin,
      vi:vietnamese.get(row.simplified) || '',
      en:Array.isArray(row.definitions) ? row.definitions.join('; ') : String(row.definitions || ''),
      level:String(row.level),
      unit:'hsk',
      example:'',
      translation:''
    }));
    WORDS = COURSE_WORDS.concat(HSK_WORDS);
    $('hskStatus').textContent = `Đã có ${HSK_WORDS.length.toLocaleString('vi-VN')} mục HSK · lưu trên thiết bị, dùng offline · nghĩa gốc bằng tiếng Anh`;
    $('downloadHsk').textContent = 'Đã tải ✓';
    $('downloadHsk').disabled = false;
    renderDashboard(); renderStats(); renderDictionary(); renderLesson();
  }
  async function hydrateCachedHsk() {
    try { const words = await getCachedHsk(); if (Array.isArray(words)) setHskWords(words); }
    catch { $('hskStatus').textContent = 'Không đọc được bộ HSK đã lưu; thử tải lại khi có mạng.'; }
  }
  async function downloadHsk() {
    if (HSK_WORDS.length) { notify(`Đã tải ${HSK_WORDS.length.toLocaleString('vi-VN')} từ HSK.`); return; }
    if (!navigator.onLine) { notify('Kết nối mạng để tải bộ HSK lần đầu. Sau đó có thể dùng offline.'); return; }
    const button=$('downloadHsk'), progress=$('hskProgress');
    button.disabled=true; progress.hidden=false; progress.value=0;
    $('hskStatus').textContent='Đang tải bộ từ HSK 3.0…';
    try {
      const response=await fetch(HSK_SOURCE, {cache:'no-store'});
      if(!response.ok) throw new Error(`HTTP ${response.status}`);
      const total=Number(response.headers.get('content-length'))||0, reader=response.body.getReader(), chunks=[];
      let received=0;
      while(true){
        const {done,value}=await reader.read(); if(done)break;
        chunks.push(value); received+=value.length;
        if(total) progress.value=Math.min(95,Math.round(received/total*95));
      }
      const bytes=new Uint8Array(received); let offset=0;
      for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
      const rows=JSON.parse(new TextDecoder().decode(bytes));
      if(!Array.isArray(rows)||rows.length<10000) throw new Error('Dữ liệu không đầy đủ');
      await saveCachedHsk(rows);
      progress.value=100; setHskWords(rows);
      $('dictionaryList').scrollIntoView({behavior:'smooth',block:'start'});
      notify(`Đã lưu ${rows.length.toLocaleString('vi-VN')} từ HSK để học offline.`);
    } catch(error) {
      console.error(error);
      $('hskStatus').textContent='Tải chưa thành công. Kiểm tra mạng rồi thử lại.';
      notify('Không tải được dữ liệu HSK. Bộ 160 từ tiếng Việt vẫn dùng bình thường.');
    } finally { button.disabled=false; progress.hidden=true; }
  }
  function cardFor(word) { return state.cards[word.id] || null; }
  function dueWords() { return WORDS.filter(word => state.cards[word.id] && state.cards[word.id].due <= now()); }
  function learnedWords() { return WORDS.filter(word => state.cards[word.id] && state.cards[word.id].reps > 0); }
  function isKnown(word) { return !!state.cards[word.id]?.known; }
  function recordActivity(seconds=12) {
    const today=dayKey(); if(state.daily.date!==today) state.daily={date:today,seconds:0};
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate()-1);
    if(state.lastStudy!==today) { state.streak=state.lastStudy===dayKey(yesterday)?state.streak+1:1; state.lastStudy=today; }
    state.daily.seconds += seconds; state.totalSeconds=(state.totalSeconds||0)+seconds; persist(); renderDashboard(); renderStats();
  }
  function updateTime() {
    const elapsed=Math.floor((now()-sessionStarted)/1000); if(elapsed<30) return;
    const add=Math.floor(elapsed/60); sessionStarted += add*60000;
    if(add>0 && activeTab!=='home') recordActivity(add*60); else if(add>0) { state.daily.seconds += add*60; state.totalSeconds=(state.totalSeconds||0)+add*60; persist(); renderDashboard(); renderStats(); }
  }
  setInterval(updateTime,30000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')updateTime();else sessionStarted=now()});

  function speak(text) {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) { notify('Thiết bị chưa hỗ trợ phát âm.'); return; }
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(text); utterance.lang='zh-CN'; utterance.rate=.82;
    const voices=window.speechSynthesis.getVoices(); const voice=voices.find(item=>/^zh(-|_)?(CN|Hans)?/i.test(item.lang)) || voices.find(item=>/^zh/i.test(item.lang));
    if(voice) utterance.voice=voice;
    window.speechSynthesis.speak(utterance);
  }
  function showTab(tab) {
    activeTab=tab;
    document.querySelectorAll('.nav [data-tab]').forEach(button=>button.classList.toggle('active',button.dataset.tab===tab));
    document.querySelectorAll('.panel').forEach(panel=>panel.classList.toggle('active',panel.id===tab));
    if(tab==='home')renderDashboard(); if(tab==='learn'){renderUnitButtons();renderLesson();}
    if(tab==='review')startReview(); if(tab==='dictionary')renderDictionary(); if(tab==='more')renderMore();
  }
  function showSubtab(tab) {
    subTab=tab;
    document.querySelectorAll('[data-subtab]').forEach(button=>button.classList.toggle('active',button.dataset.subtab===tab));
    document.querySelectorAll('.subpanel').forEach(panel=>panel.classList.toggle('active',panel.id===tab));
    if(tab==='grammar')renderGrammar(); if(tab==='dialogues')renderDialogues(); if(tab==='progress')renderStats();
  }
  document.querySelectorAll('.nav [data-tab]').forEach(button=>button.addEventListener('click',()=>showTab(button.dataset.tab)));
  document.querySelectorAll('[data-goto]').forEach(button=>button.addEventListener('click',()=>showTab(button.dataset.goto)));
  document.querySelectorAll('[data-subtab]').forEach(button=>button.addEventListener('click',()=>showSubtab(button.dataset.subtab)));
  $('exitReview').addEventListener('click',()=>showTab('learn'));

  function renderUnitButtons() {
    const isCourse=currentDeckId()==='course';
    document.querySelector('.unit-list').hidden=!isCourse;
    document.querySelector('.grid').classList.toggle('course-deck',isCourse);
    $('unitButtons').innerHTML=COURSE.units.map((unit,index)=>{
      const done=unit.words.filter(word=>isKnown(word)).length;
      return `<button class="unit-btn ${index===state.activeUnit?'active':''}" data-unit="${index}"><span class="unit-icon">${unit.icon}</span><span><strong>${unit.title}</strong><small>${done}/${unit.words.length} từ đã nhớ</small></span></button>`;
    }).join('');
    document.querySelectorAll('[data-unit]').forEach(button=>button.addEventListener('click',()=>{state.activeUnit=Number(button.dataset.unit);persist();renderUnitButtons();renderLesson()}));
  }
  function currentUnit(){return COURSE.units[state.activeUnit] || COURSE.units[0];}
  function currentLessonWord(){const deck=currentDeckId(), words=currentDeckWords();if(!words.length)return null;const index=(state.wordIndexes[deck]||0)%words.length;return words[index];}
  function renderLesson() {
    const deck=currentDeckId(), words=currentDeckWords(), word=currentLessonWord(), index=state.wordIndexes[deck]||0;
    if(!word){$('unitTitle').textContent='Bộ HSK chưa sẵn sàng';$('unitDescription').textContent='Tải bộ từ HSK trong mục Từ điển khi có mạng, rồi quay lại học offline.';$('unitCounter').textContent='—';$('wordHanzi').textContent='下载';$('wordPinyin').textContent='xià zài';$('wordMeaning').textContent='Tải xuống';$('wordMeaning').hidden=false;$('wordExample').hidden=true;$('flipHint').hidden=true;return;}
    const unit=deck==='course'?currentUnit():null;
    $('unitTitle').textContent=unit?unit.title:formatHskLevel(word.level);
    $('unitDescription').textContent=unit?unit.description:`Từ vựng HSK ${word.level} · nghĩa gốc tiếng Anh`;
    $('unitCounter').textContent=`${index+1} / ${words.length.toLocaleString('vi-VN')} từ`;
    $('unitProgress').style.width=`${Math.round((index+1)/words.length*100)}%`;
    $('wordTopic').textContent=unit?`${unit.icon} ${unit.title.toLocaleUpperCase('vi')}`:formatHskLevel(word.level);
    $('wordHanzi').textContent=word.han; $('wordPinyin').textContent=word.py; $('wordMeaning').textContent=wordMeaning(word);
    $('wordExample').innerHTML=word.example?`<span class="zh">${word.example}</span><br>${word.translation}`:word.traditional&&word.traditional!==word.han?`Chữ phồn thể: <span class="zh">${word.traditional}</span><br>Nghĩa tiếng Anh từ bộ dữ liệu HSK.`:'Nghĩa tiếng Anh từ bộ dữ liệu HSK.';
    $('wordMeaning').hidden=!flipped; $('wordExample').hidden=!flipped; $('flipHint').hidden=flipped;
    $('knowWord').textContent=isKnown(word)?'Đã nhớ ✓':'Đã nhớ ✓';
    $('againWord').textContent=cardFor(word)?.due<=now()?'Ôn lại sau':'Học lại sau';
  }
  function flipCard(){flipped=!flipped;renderLesson()}
  $('studyCard').addEventListener('click',flipCard);
  $('studyCard').addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();flipCard();}});
  function advanceWord(offset=1){const deck=currentDeckId(),words=currentDeckWords();if(!words.length)return;state.wordIndexes[deck]=((state.wordIndexes[deck]||0)+offset+words.length)%words.length;flipped=false;renderLesson();recordActivity();}
  function schedule(word, quality) {
    const previous=state.cards[word.id]||{due:now(),interval:0,ease:2.5,reps:0,known:false};
    let next={...previous};
    if(quality==='again'){next.reps=0;next.interval=0;next.ease=Math.max(1.3,previous.ease-.2);next.due=now()+10*60*1000;next.known=false;}
    else {
      next.reps=previous.reps+1;
      next.interval=previous.reps===0?1:previous.reps===1?3:Math.max(1,Math.round(previous.interval*previous.ease));
      if(quality==='easy'){next.interval=Math.max(next.interval+1,Math.round(next.interval*1.35));next.ease=Math.min(3.2,previous.ease+.15);}
      if(quality==='hard'){next.interval=Math.max(1,Math.round(next.interval*.8));next.ease=Math.max(1.3,previous.ease-.15);}
      next.due=now()+next.interval*86400000;next.known=quality==='easy'||quality==='good';
    }
    next.last=now();state.cards[word.id]=next;persist();return next;
  }
  $('knowWord').addEventListener('click',()=>{const word=currentLessonWord();if(!word)return;schedule(word,'good');notify('Tốt lắm — thẻ sẽ quay lại theo lịch ôn.');advanceWord();renderUnitButtons();});
  $('againWord').addEventListener('click',()=>{const word=currentLessonWord();if(!word)return;schedule(word,'again');notify('Đã đưa thẻ vào danh sách ôn sớm.');advanceWord();renderUnitButtons();});
  $('nextWord').addEventListener('click',()=>advanceWord(1)); $('prevWord').addEventListener('click',()=>advanceWord(-1));
  $('speakWord').addEventListener('click',()=>{const word=currentLessonWord();if(word)speak(word.han)});
  $('studyDeck').addEventListener('change',()=>{flipped=false;state.wordIndexes[currentDeckId()]=state.wordIndexes[currentDeckId()]||0;renderUnitButtons();renderLesson()});

  function renderUnitProgress(targetId) {
    $(targetId).innerHTML=COURSE.units.map(unit=>{
      const done=unit.words.filter(word=>isKnown(word)).length, pct=Math.round(done/unit.words.length*100);
      return `<div class="unit-progress-row"><span>${unit.icon} ${unit.title}</span><div class="progressbar"><i style="width:${pct}%"></i></div><b>${pct}%</b></div>`;
    }).join('');
  }
  function renderDashboard(){
    const due=dueWords(), minutes=Math.floor((state.daily.seconds||0)/60), goal=Number(state.goal)||10;
    $('streak').textContent=state.streak; $('streakMini').textContent=`${state.streak} 🔥`;
    $('dueCount').textContent=due.length; $('knownCount').textContent=learnedWords().length;
    $('dailyCount').textContent=`${Math.min(minutes,goal)} / ${goal} phút`; $('dailyProgress').style.width=`${Math.min(100,minutes/goal*100)}%`;
    $('dailyMessage').textContent=due.length?`Bạn có ${due.length} thẻ đến hạn ôn.`:minutes>=goal?'Hoàn thành mục tiêu hôm nay — thật tuyệt!':'Bắt đầu một bài học ngắn nhé!';
    $('reviewSummary').textContent=due.length?`${due.length} thẻ đang đến hạn ôn theo lịch cách quãng.`:'Chưa có thẻ đến hạn. Bạn có thể tiếp tục học từ mới.';
    $('duePreview').innerHTML=due.length?due.slice(0,5).map(word=>`<div class="word-row"><span class="small-han">${word.han}</span><div><strong>${wordMeaning(word)}</strong><small>${word.py}</small></div><span class="badge">Ôn tập</span></div>`).join(''):'<div class="empty">🎉 Không có thẻ ôn đến hạn. Hãy học thêm từ mới hoặc mở phần ôn tập để luyện cả bộ từ.</div>';
    renderUnitProgress('unitProgressList');
  }
  function renderStats(){
    const learned=learnedWords().length, attempts=state.quiz.attempts||0, correct=state.quiz.correct||0;
    $('statKnown').textContent=learned; $('statAccuracy').textContent=attempts?`${Math.round(correct/attempts*100)}%`:'—';
    $('statStreak').textContent=`${state.streak} 🔥`; $('statMinutes').textContent=Math.floor((state.totalSeconds||0)/60);
    renderUnitProgress('progressList');
  }

  function startReview(){
    const due=dueWords(); quizQueue=due.length?due.slice():WORDS.slice(); quizAt=0;
    $('reviewTitle').textContent=due.length?'Ôn tập đến hạn':'Luyện tập tự do';
    $('reviewSubtitle').textContent=due.length?`${due.length} thẻ cần ôn theo lịch cách quãng.`:'Chưa có thẻ đến hạn — luyện thử các từ trong khóa học.';
    $('reviewProgress').style.width='0%'; renderQuestion();
  }
  function promptFor(word,mode){if(mode==='pinyin')return{label:word.han,instruction:'Chọn phiên âm pinyin đúng',correct:word.py,optionsKey:'py'};const englishOnly=!word.vi;if(mode==='listening')return{label:'🔊',instruction:englishOnly?'Nghe và chọn nghĩa tiếng Anh':'Nghe và chọn nghĩa tiếng Việt',correct:wordMeaning(word),optionsKey:'answer',audio:true};return{label:word.han,instruction:englishOnly?'Chọn nghĩa tiếng Anh đúng':'Chọn nghĩa tiếng Việt đúng',correct:wordMeaning(word),optionsKey:'answer'};}
  function renderQuestion(){
    quizLocked=false; $('nextQuestion').disabled=true; $('feedback').textContent=''; $('ratingRow').hidden=true;
    if(!quizQueue.length){$('answers').innerHTML='<div class="empty">Chưa có từ để ôn. Hãy học một chủ đề trước nhé.</div>';return;}
    if(quizAt>=quizQueue.length){quizAt=0;quizQueue=(dueWords().length?dueWords():WORDS.slice());}
    quizCurrent=quizQueue[quizAt];const mode=$('quizMode').value, prompt=promptFor(quizCurrent,mode);
    $('quizPrompt').textContent=prompt.label;$('quizInstruction').textContent=prompt.instruction;
    $('playPrompt').hidden=!(prompt.audio||mode==='meaning');
    const candidates=[];while(candidates.length<3){const candidate=WORDS[Math.floor(Math.random()*WORDS.length)];if(candidate.id!==quizCurrent.id&&!candidates.some(word=>word.id===candidate.id))candidates.push(candidate);}
    const options=[quizCurrent,...candidates].sort(()=>Math.random()-.5);
    $('answers').innerHTML=options.map(word=>`<button class="answer" data-answer="${word.id}">${prompt.optionsKey==='answer'?wordMeaning(word):word[prompt.optionsKey]}</button>`).join('');
    document.querySelectorAll('[data-answer]').forEach(button=>button.addEventListener('click',()=>chooseAnswer(button,prompt)));
    $('reviewProgress').style.width=`${Math.round(quizAt/Math.max(1,quizQueue.length)*100)}%`;
    if(mode==='listening')setTimeout(()=>speak(quizCurrent.han),200);
  }
  function chooseAnswer(button,prompt){
    if(quizLocked)return;quizLocked=true;recordActivity(18);
    const selected=WORDS.find(word=>word.id===button.dataset.answer), isCorrect=selected && selected.id===quizCurrent.id;
    state.quiz.attempts++;
    if(isCorrect){state.quiz.correct++;button.classList.add('correct');$('feedback').textContent='Chính xác! 很好！';$('feedback').style.color='#218469';}
    else {button.classList.add('wrong');$('feedback').textContent=`Chưa đúng — ${quizCurrent.han} (${quizCurrent.py}) nghĩa là “${wordMeaning(quizCurrent)}”.`;$('feedback').style.color='#ba5047';document.querySelectorAll('[data-answer]').forEach(item=>{if(item.dataset.answer===quizCurrent.id)item.classList.add('correct')});}
    document.querySelectorAll('[data-answer]').forEach(item=>item.disabled=true);persist();renderDashboard();renderStats();$('ratingRow').hidden=false;
  }
  document.querySelectorAll('[data-rating]').forEach(button=>button.addEventListener('click',()=>{
    if(!quizLocked||!quizCurrent)return;
    const scheduled=schedule(quizCurrent,button.dataset.rating);$('ratingRow').hidden=true;$('nextQuestion').disabled=false;
    const delay=scheduled.due-now();const wait=delay<3600000?'khoảng 10 phút':`khoảng ${Math.max(1,Math.round(delay/86400000))} ngày`;
    notify(`Đã lên lịch ôn lại sau ${wait}.`);renderDashboard();renderStats();
  }));
  $('quizMode').addEventListener('change',()=>{quizAt=0;renderQuestion()});$('playPrompt').addEventListener('click',()=>quizCurrent&&speak(quizCurrent.han));
  $('nextQuestion').addEventListener('click',()=>{quizAt++;renderQuestion()});

  function renderDictionary(){
    const unitValue=$('unitFilter').value||'all', levelValue=$('hskLevelFilter').value||'all', status=$('knownFilter').value||'all', query=$('searchWord').value.trim().toLocaleLowerCase('vi');
    const filtered=WORDS.filter(word=>{
      const card=cardFor(word), isDue=card&&card.due<=now();
      const levelMatch=levelValue==='all'||(levelValue==='7-9'?['7','8','9','7-9'].includes(String(word.level)):String(word.level)===levelValue);
      const text=`${word.han} ${word.traditional||''} ${word.py} ${word.vi||''} ${word.en||''} ${word.example||''}`.toLocaleLowerCase('vi');
      return (unitValue==='all'||word.unit===unitValue)&&levelMatch&&(status==='all'||(status==='known'&&isKnown(word))||(status==='due'&&isDue))&&(!query||text.includes(query));
    });
    const pageCount=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));dictionaryPage=Math.min(dictionaryPage,pageCount-1);
    const start=dictionaryPage*PAGE_SIZE, pageWords=filtered.slice(start,start+PAGE_SIZE);
    $('dictionarySummary').textContent=filtered.length?`Hiển thị ${start+1}–${Math.min(start+PAGE_SIZE,filtered.length)} / ${filtered.length.toLocaleString('vi-VN')} từ`:'Không có kết quả';
    $('prevPage').disabled=dictionaryPage===0;$('nextPage').disabled=dictionaryPage>=pageCount-1;
    $('dictionaryList').innerHTML=pageWords.length?pageWords.map(word=>{const unit=unitFor(word), source=unit?unit.title:formatHskLevel(word.level), gloss=wordMeaning(word);return `<div class="word-row"><span class="small-han">${word.han}</span><div><strong>${word.py}</strong><small>${source}${word.traditional&&word.traditional!==word.han?` · ${word.traditional}`:''}</small></div><div><strong>${gloss}</strong><small>${word.example||'Nghĩa tiếng Anh từ bộ dữ liệu HSK.'}</small></div><button class="audio" data-say="${word.id}" aria-label="Nghe ${word.han}">🔊</button></div>`}).join(''):'<div class="empty">Không tìm thấy từ phù hợp.</div>';
    document.querySelectorAll('[data-say]').forEach(button=>button.addEventListener('click',()=>{const word=WORDS.find(item=>item.id===button.dataset.say);if(word)speak(word.han)}));
  }
  COURSE.units.forEach(unit=>{const option=document.createElement('option');option.value=unit.id;option.textContent=unit.title;$('unitFilter').append(option)});
  $('searchWord').addEventListener('input',()=>{dictionaryPage=0;renderDictionary()});$('unitFilter').addEventListener('change',()=>{dictionaryPage=0;renderDictionary()});$('hskLevelFilter').addEventListener('change',()=>{dictionaryPage=0;renderDictionary()});$('knownFilter').addEventListener('change',()=>{dictionaryPage=0;renderDictionary()});
  $('prevPage').addEventListener('click',()=>{dictionaryPage=Math.max(0,dictionaryPage-1);renderDictionary()});$('nextPage').addEventListener('click',()=>{dictionaryPage++;renderDictionary()});
  $('downloadHsk').addEventListener('click',downloadHsk);

  function renderGrammar(){
    $('grammarList').innerHTML=COURSE.grammar.map((item,index)=>`<article class="grammar-item"><h3>${String(index+1).padStart(2,'0')} · ${item.title}</h3><div class="pattern">${item.pattern}</div><p>${item.note}</p><div class="grammar-example"><b>${item.example}</b><p>${item.translation}</p><p>💡 ${item.tip}</p><button class="audio" data-grammar="${index}" aria-label="Nghe ví dụ">🔊</button></div></article>`).join('');
    document.querySelectorAll('[data-grammar]').forEach(button=>button.addEventListener('click',()=>speak(COURSE.grammar[Number(button.dataset.grammar)].example.split(/[。！？]/)[0])));
  }
  function renderDialogues(){
    $('dialogList').innerHTML=COURSE.dialogues.map((dialog,index)=>`<article class="dialog-item"><h3>${String(index+1).padStart(2,'0')} · ${dialog.title}</h3><p>${dialog.scene}</p>${dialog.lines.map(line=>`<div class="dialog-line"><span class="speaker">${line[0]}</span><div><b>${line[1]}</b><small>${line[2]}</small><small>${line[3]}</small></div><button class="audio" data-dialog-say="${encodeURIComponent(line[1])}" aria-label="Nghe câu">🔊</button></div>`).join('')}</article>`).join('');
    document.querySelectorAll('[data-dialog-say]').forEach(button=>button.addEventListener('click',()=>speak(decodeURIComponent(button.dataset.dialogSay))));
  }
  function renderMore(){showSubtab(subTab)}

  $('goalSelect').value=String(state.goal||10);$('goalSelect').addEventListener('change',()=>{state.goal=Number($('goalSelect').value)||10;persist();renderDashboard();notify('Đã cập nhật mục tiêu hằng ngày.')});
  $('exportData').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({app:'Hanzi Buddy',version:1,exportedAt:new Date().toISOString(),state},null,2)],{type:'application/json'});const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=`hanzi-buddy-backup-${dayKey()}.json`;link.click();URL.revokeObjectURL(link.href);notify('Đã tải bản sao lưu.')});
  $('importDataBtn').addEventListener('click',()=>$('importData').click());
  $('importData').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{const data=JSON.parse(await file.text()), candidate=data.state;if(data.app!=='Hanzi Buddy'||data.version!==1||!candidate||typeof candidate.cards!=='object')throw new Error('invalid');state={...emptyState(),...candidate};persist();renderUnitButtons();renderLesson();renderDashboard();renderStats();renderDictionary();notify('Đã khôi phục tiến độ.')}catch{notify('Tệp sao lưu không hợp lệ hoặc không tương thích.')}finally{event.target.value=''}});
  $('resetProgress').addEventListener('click',()=>{if(confirm('Xóa toàn bộ tiến độ học đã lưu trên thiết bị này?')){state=emptyState();persist();renderAll();notify('Đã xóa tiến độ.')}});
  function renderAll(){renderDashboard();renderUnitButtons();renderLesson();renderStats();renderDictionary();renderGrammar();renderDialogues();}

  let installPrompt=null;
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;$('installBtn').hidden=false});
  $('installBtn').addEventListener('click',async()=>{if(!installPrompt){notify(/iPad|iPhone|iPod/.test(navigator.userAgent)?'Nhấn Chia sẻ → Thêm vào màn hình chính.':'Mở menu trình duyệt ⋮ → Cài đặt ứng dụng / Thêm vào màn hình chính.');return;}installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('installBtn').hidden=true});
  window.addEventListener('appinstalled',()=>notify('Đã cài Hanzi Buddy trên thiết bị!'));
  window.addEventListener('online',()=>{$('networkBadge').textContent='● Có kết nối mạng';});
  window.addEventListener('offline',()=>{$('networkBadge').textContent='● Đang offline';});
  if(!navigator.onLine)$('networkBadge').textContent='● Đang offline';
  if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{if(navigator.onLine)$('networkBadge').textContent='● Sẵn sàng offline';}).catch(()=>{$('networkBadge').textContent='● Offline chưa sẵn sàng';});
  renderAll();
  hydrateCachedHsk();
})();
