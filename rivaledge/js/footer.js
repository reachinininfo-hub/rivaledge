// Standalone Modular Footer & Admin Modal
function renderRivalEdgeFooter() {
  const footerHTML = `
    <!-- Footer -->
    <footer class="bg-slate-950 text-slate-400 text-xs py-12 border-t border-slate-800 mt-auto">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-slate-800">
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold font-display">RV</div>
              <span class="font-display font-extrabold text-base text-white">RivalEdge Ventures</span>
            </div>
            <p class="text-[11px] leading-relaxed text-slate-400">
              CIN: U85100BR2026PTC086384 &bull; Patna, Bihar. Dedicated to transforming aspiring graduates into certified BFSI professionals with guaranteed placement line-ups.
            </p>
          </div>

          <div>
            <h4 class="font-bold text-white text-sm mb-3">6-Tier Pipeline</h4>
            <ul class="space-y-2 text-[11px]">
              <li>1. Registration & Assessment Fee</li>
              <li>2. Proctored Online CBT Exam</li>
              <li>3. BFSI Finishing School Training</li>
              <li>4. Corporate Mock Interviews</li>
              <li>5. Direct Scheduled Line-ups</li>
              <li>6. Appointment Offer Closure</li>
            </ul>
          </div>

          <div>
            <h4 class="font-bold text-white text-sm mb-3">Placement Tracks</h4>
            <ul class="space-y-2 text-[11px]">
              <li><a href="index.html#jobs" class="hover:text-white transition">Commercial Branch Banking</a></li>
              <li><a href="index.html#jobs" class="hover:text-white transition">Credit & Retail Underwriting</a></li>
              <li><a href="index.html#jobs" class="hover:text-white transition">Finacle CBS Operations</a></li>
              <li><a href="index.html#jobs" class="hover:text-white transition">Mutual Funds & Wealth Strategy</a></li>
            </ul>
          </div>

          <div>
            <h4 class="font-bold text-white text-sm mb-3">Office & Support</h4>
            <p class="text-[11px] text-slate-400 leading-relaxed mb-2">
              Bypass Metro Pillar CP-83, Bhutnath Metro Station, Patna, Bihar - 800026.
            </p>
            <a href="mailto:rivaledgeventurespvtltd@gmail.com" class="text-brand-400 hover:underline block text-[11px]">
              rivaledgeventurespvtltd@gmail.com
            </a>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row justify-between items-center gap-3 text-slate-500 text-[11px]">
          <div>&copy; 2026 RivalEdge Ventures Private Limited. All Rights Reserved.</div>
          <div class="flex items-center gap-4">
            <a href="index.html#home" class="hover:text-slate-400">Terms</a>
            <a href="index.html#home" class="hover:text-slate-400">Privacy</a>
            <button onclick="openAdminModal()" class="text-slate-600 hover:text-amber-400 transition font-mono text-[10px]">
              <i class="fa-solid fa-lock"></i> Admin Portal
            </button>
          </div>
        </div>
      </div>
    </footer>

    <!-- Admin Modal -->
    <div id="adminModal" class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm hidden flex items-center justify-center p-4">
      <div class="bg-slate-900 border border-slate-800 text-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-4">
        <div class="flex justify-between items-center border-b border-slate-800 pb-3">
          <div>
            <h3 class="font-bold text-base text-white">RivalEdge Admin Command</h3>
            <p class="text-xs text-slate-400">Sync live stats & candidate success stories</p>
          </div>
          <button onclick="closeAdminModal()" class="text-slate-400 hover:text-white text-xl font-bold p-1">&times;</button>
        </div>

        <div id="adminLoginBlock" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-300 mb-1">Enter 4-Digit Security PIN</label>
            <input type="password" id="adminPinInput" placeholder="Default: 1234" class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-amber-400">
          </div>
          <button onclick="verifyAdminPin()" class="w-full py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-xs transition">
            Unlock Admin Panel
          </button>
        </div>

        <div id="adminEditBlock" class="hidden space-y-4 text-xs max-h-[75vh] overflow-y-auto pr-1">
          <div class="p-3 bg-slate-800/80 rounded-xl space-y-3">
            <span class="font-bold text-amber-400 uppercase text-[10px] tracking-wider block">1. Live Counter Metrics & Exam Fee</span>
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-slate-400 mb-0.5">Enrolled (e.g. 4800)</label>
                <input type="number" id="inputEnrolled" class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white">
              </div>
              <div>
                <label class="block text-slate-400 mb-0.5">Rate % (e.g. 97.2)</label>
                <input type="number" step="0.1" id="inputRate" class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white">
              </div>
              <div>
                <label class="block text-slate-400 mb-0.5">Min CTC (LPA)</label>
                <input type="number" step="0.1" id="inputCtcMin" class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white">
              </div>
              <div>
                <label class="block text-slate-400 mb-0.5">Max CTC (LPA)</label>
                <input type="number" step="0.1" id="inputCtcMax" class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white">
              </div>
              <div class="col-span-2">
                <label class="block text-amber-400 font-bold mb-0.5">Dynamic Exam Fee (₹)</label>
                <input type="number" id="inputExamFee" placeholder="499" class="w-full bg-slate-900 border border-amber-500/50 rounded-lg p-2 text-white font-bold">
              </div>
            </div>
            <button onclick="saveAdminMetrics()" class="w-full py-2 bg-emerald-600 hover:bg-emerald-500 font-bold text-white rounded-lg transition">
              Save Metrics to Google Sheets
            </button>
          </div>

          <div class="p-3 bg-slate-800/80 rounded-xl space-y-2">
            <span class="font-bold text-indigo-400 uppercase text-[10px] tracking-wider block">2. Post New Success Story</span>
            <input type="text" id="storyName" placeholder="Candidate Name (e.g. Rohit Kumar)" class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white">
            <div class="grid grid-cols-2 gap-2">
              <input type="text" id="storyBank" placeholder="Bank (e.g. HDFC Bank)" class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white">
              <input type="text" id="storyRole" placeholder="Role (e.g. Branch Officer)" class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white">
            </div>
            <div class="grid grid-cols-2 gap-2">
              <input type="text" id="storyCtc" placeholder="CTC (e.g. ₹5.4 LPA)" class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white">
              <input type="text" id="storyCity" placeholder="City (e.g. Patna, Bihar)" class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white">
            </div>
            <textarea id="storyQuote" rows="2" placeholder="Candidate quote / testimony..." class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white"></textarea>
            <input type="text" id="storyPhoto" placeholder="Candidate Image URL (optional)" class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white">
            <button onclick="submitAdminStory(event)" class="w-full py-2 bg-indigo-600 hover:bg-indigo-500 font-bold text-white rounded-lg transition">
              Publish Story to Google Sheets
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  const placeholder = document.getElementById('footer-placeholder');
  if (placeholder) {
    placeholder.innerHTML = footerHTML;
  } else {
    document.body.insertAdjacentHTML('beforeend', footerHTML);
  }
}

function openAdminModal() {
  document.getElementById('adminModal').classList.remove('hidden');
  document.getElementById('adminLoginBlock').classList.remove('hidden');
  document.getElementById('adminEditBlock').classList.add('hidden');
  document.getElementById('adminPinInput').value = '';
}

function closeAdminModal() {
  document.getElementById('adminModal').classList.add('hidden');
}

function verifyAdminPin() {
  const pin = document.getElementById('adminPinInput').value;
  if (pin === ADMIN_SECRET_PIN) {
    document.getElementById('adminLoginBlock').classList.add('hidden');
    document.getElementById('adminEditBlock').classList.remove('hidden');
  } else {
    showToast("Incorrect Security PIN!", "error");
  }
}

async function saveAdminMetrics() {
  const enrolled = document.getElementById('inputEnrolled').value;
  const min = document.getElementById('inputCtcMin').value;
  const max = document.getElementById('inputCtcMax').value;
  const rate = document.getElementById('inputRate').value;
  const fee = document.getElementById('inputExamFee').value || 499;

  if (!enrolled || !min || !max || !rate) {
    showToast("Please fill all metric fields!", "error");
    return;
  }

  await sendDataToScript({
    action: "updateMetrics",
    enrolled: enrolled,
    ctcMin: min,
    ctcMax: max,
    rate: rate,
    examFee: fee
  });

  showToast("Metrics updated in Google Sheets!", "success");
  closeAdminModal();
  setTimeout(fetchLiveMetrics, 1200);
}

async function submitAdminStory(e) {
  if (e) e.preventDefault();
  const name = document.getElementById('storyName').value.trim();
  const bank = document.getElementById('storyBank').value.trim();
  const role = document.getElementById('storyRole').value.trim();
  const ctc = document.getElementById('storyCtc').value.trim();
  const city = document.getElementById('storyCity').value.trim();
  const quote = document.getElementById('storyQuote').value.trim();
  const photo = document.getElementById('storyPhoto').value.trim() || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80';

  if (!name || !bank || !role || !ctc) {
    showToast("Please fill all mandatory story fields!", "error");
    return;
  }

  await sendDataToScript({
    action: "addStory",
    name: name,
    bank: bank,
    role: role,
    ctc: ctc,
    city: city,
    quote: quote,
    photo: photo
  });

  showToast("Success story published!", "success");
  closeAdminModal();
  setTimeout(fetchLiveStories, 1200);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderRivalEdgeFooter);
} else {
  renderRivalEdgeFooter();
}