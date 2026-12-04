document.getElementById('yr').textContent = new Date().getFullYear();

const stageData = {
  kharif: {
    title: "खरीफ़ (Kharif) — जून से अक्टूबर",
    crops: "मुख्य फ़सल: सोयाबीन, कपास",
    items: [
      "बुवाई के समय: डीएपी, ज़िंक सल्फेट",
      "बढ़वार के समय: यूरिया, पोटाश",
      "कटाई के बाद: सोयाबीन खल, भूसा (पशुओं के लिए)"
    ]
  },
  rabi: {
    title: "रबी (Rabi) — अक्टूबर से मार्च",
    crops: "मुख्य फ़सल: गेहूं, चना",
    items: [
      "बुवाई के समय: डीएपी, एनपीके कॉम्प्लेक्स",
      "सिंचाई के साथ: यूरिया (टॉप ड्रेसिंग)",
      "कटाई के बाद: चुन्नी, गेहूं का भूसा, पशु आहार"
    ]
  },
  zaid: {
    title: "ज़ायद (Zaid) — मार्च से जून (छोटी अवधि)",
    crops: "देवास में सीमित खेती, ज़्यादातर सिंचित ज़मीन पर",
    items: [
      "मिट्टी की तैयारी: जैविक खाद, गोबर खाद",
      "पशुओं के लिए: मिनरल मिश्रण व कॉन्संट्रेट पूरे साल ज़रूरी",
      "अगली खरीफ़ बुवाई की तैयारी इसी समय शुरू करें"
    ]
  }
};

function renderStage(stage){
  const d = stageData[stage];
  const panel = document.getElementById('stagePanel');
  panel.innerHTML = `<h4>${d.title}</h4><ul>${d.items.map(i=>`<li>${i}</li>`).join('')}</ul><div class="stage-crops">${d.crops}</div>`;
  document.querySelectorAll('.tab').forEach(t=>t.dataset.active = (t.dataset.stage===stage) ? "true" : "false");
}

document.querySelectorAll('.tab').forEach(btn=>{
  btn.addEventListener('click', ()=> renderStage(btn.dataset.stage));
});

renderStage('kharif');

/* ---------------- Market updates blog (persisted, shared with all visitors) ---------------- */
let ownerMode = false;
let postsCache = [];

function escapeHtml(str){
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

async function loadPosts(){
  try{
    const res = await window.storage.get('posts', true);
    return res ? JSON.parse(res.value) : [];
  }catch(err){
    return [];
  }
}

async function savePosts(posts){
  try{
    const result = await window.storage.set('posts', JSON.stringify(posts), true);
    if(!result) console.error('पोस्ट सेव नहीं हो पाई');
  }catch(err){
    console.error('Storage error:', err);
  }
}

function renderPosts(){
  const grid = document.getElementById('postGrid');
  if(!postsCache.length){
    grid.innerHTML = '<div class="empty-state">अभी कोई अपडेट नहीं है। जल्द ही यहां ताज़ा भाव और स्टॉक की जानकारी मिलेगी।</div>';
    return;
  }
  grid.innerHTML = postsCache.map((p, i) => `
    <div class="post-card">
      <div class="post-date mono">${escapeHtml(p.date)}</div>
      <h4>${escapeHtml(p.title)}</h4>
      <p>${escapeHtml(p.body)}</p>
      ${ (p.prices && p.prices.length) ? `<table class="price-table">${p.prices.map(r => `<tr><td>${escapeHtml(r.name)}</td><td>${escapeHtml(r.price)}</td></tr>`).join('')}</table>` : '' }
      ${ ownerMode ? `<button class="post-delete" data-idx="${i}">पोस्ट हटाएं</button>` : '' }
    </div>
  `).join('');

  if(ownerMode){
    grid.querySelectorAll('.post-delete').forEach(btn => {
      btn.addEventListener('click', async () => {
        const idx = parseInt(btn.dataset.idx, 10);
        postsCache.splice(idx, 1);
        await savePosts(postsCache);
        renderPosts();
      });
    });
  }
}

document.getElementById('ownerToggle').addEventListener('click', () => {
  ownerMode = !ownerMode;
  document.getElementById('ownerPanel').classList.toggle('open', ownerMode);
  document.getElementById('ownerToggle').textContent = ownerMode ? '🔒 पैनल बंद करें (Close Panel)' : '🔓 दुकान मालिक पैनल (Owner Panel)';
  renderPosts();
});

document.getElementById('addPriceRow').addEventListener('click', () => {
  const wrap = document.getElementById('priceRows');
  const row = document.createElement('div');
  row.className = 'price-row';
  row.innerHTML = `<input type="text" placeholder="उत्पाद (जैसे यूरिया)" class="pname"><input type="text" placeholder="भाव (जैसे ₹300/बोरी)" class="pprice">`;
  wrap.appendChild(row);
});

document.getElementById('postForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('postTitle').value.trim();
  const body = document.getElementById('postBody').value.trim();
  if(!title || !body) return;

  const prices = [...document.querySelectorAll('#priceRows .price-row')].map(r => ({
    name: r.querySelector('.pname').value.trim(),
    price: r.querySelector('.pprice').value.trim()
  })).filter(r => r.name && r.price);

  const today = new Date().toLocaleDateString('hi-IN', { day:'numeric', month:'long', year:'numeric' });
  postsCache.unshift({ date: today, title, body, prices });
  await savePosts(postsCache);

  document.getElementById('postForm').reset();
  document.getElementById('priceRows').innerHTML = '';
  renderPosts();
});

(async () => {
  postsCache = await loadPosts();
  renderPosts();
})();