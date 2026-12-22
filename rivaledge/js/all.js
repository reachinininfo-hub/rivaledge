// ==========================================
// 1. GLOBAL CONFIGURATION & ENDPOINTS (config.js)
// ==========================================
const GOOGLE_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbxWpK2aoFHUXsCBBSd93v9MO5kSPrXUOtwYwPzEj_6uOC7yqGl848eR9XPz04loryF_/exec";
const BENEFICIARY_UPI = "rivaledgeventuresinfo@okhdfcbank";
const BENEFICIARY_NAME = "rivaledge ventures";
const ADMIN_SECRET_PIN = "1234";

// Global Toast Dispatcher
function showToast(message, type = 'success') {
  const toast = document.getElementById('toastNotification');
  const toastMsg = document.getElementById('toastMessage');
  const toastIcon = document.getElementById('toastIcon');

  if (!toast || !toastMsg || !toastIcon) {
    alert(message);
    return;
  }

  toastMsg.innerText = message;

  if (type === 'success') {
    toastIcon.className = "w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0";
    toastIcon.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
  } else if (type === 'error') {
    toastIcon.className = "w-7 h-7 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0";
    toastIcon.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i>';
  } else {
    toastIcon.className = "w-7 h-7 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center shrink-0";
    toastIcon.innerHTML = '<i class="fa-solid fa-info"></i>';
  }

  toast.classList.remove('translate-y-20', 'opacity-0');
  setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 4200);
}

// Utility: Direct Fetch POST without preflight failure
async function sendDataToScript(payload) {
  return fetch(GOOGLE_WEBHOOK_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });
}

// Utility: File to Base64 with image auto-compression
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    if (file.type && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDim = 1200;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => resolve(e.target.result);
      };
      reader.onerror = error => reject(error);
    } else {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    }
  });
}

// ==========================================
// 2. MAIN HOMEPAGE & WEBHOOK LOGIC (main.js)
// ==========================================
let dynamicJobsList = [];

// Hero Metrics Value Animator
function animateValue(elementId, start, end, duration, isDecimal = false) {
  const obj = document.getElementById(elementId);
  if (!obj) return;
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const easeOut = 1 - (1 - progress) * (1 - progress);
    const currentVal = start + (end - start) * easeOut;
    obj.innerText = isDecimal ? currentVal.toFixed(1) : Math.floor(currentVal).toLocaleString('en-IN');
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      obj.innerText = isDecimal ? end.toFixed(1) : Math.floor(end).toLocaleString('en-IN');
    }
  };
  window.requestAnimationFrame(step);
}

async function fetchLiveMetrics() {
  try {
    const res = await fetch(`${GOOGLE_WEBHOOK_URL}?action=getMetrics&_t=${Date.now()}`);
    const data = await res.json();
    if (data && data.candidatesEnrolled) {
      animateValue('metricEnrolled', 0, parseInt(data.candidatesEnrolled), 1200, false);
      animateValue('metricCtcMin', 0, parseFloat(data.ctcMin), 1000, true);
      animateValue('metricCtcMax', 0, parseFloat(data.ctcMax), 1000, true);
      animateValue('metricRate', 0, parseFloat(data.placementRate), 1200, true);
    }
  } catch (err) {
    console.warn("Offline fallback for metrics:", err);
  }
}

async function fetchLiveStories() {
  const grid = document.getElementById('storiesGrid');
  if (!grid) return;
  try {
    const res = await fetch(`${GOOGLE_WEBHOOK_URL}?action=getStories&_t=${Date.now()}`);
    const stories = await res.json();
    if (stories && Array.isArray(stories) && stories.length > 0) {
      grid.innerHTML = stories.map(s => `
        <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between hover:border-amber-400/50 transition duration-300">
          <div class="space-y-4">
            <div class="flex items-center gap-3.5">
              <img src="${s.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80'}" class="w-12 h-12 rounded-full object-cover border border-amber-400/40" alt="${s.name}">
              <div>
                <h4 class="font-bold text-white text-base">${s.name}</h4>
                <p class="text-xs text-slate-400">${s.role} &bull; <strong class="text-amber-400">${s.bank}</strong></p>
              </div>
            </div>
            <p class="text-xs text-slate-300 italic leading-relaxed">"${s.quote}"</p>
          </div>
          <div class="mt-4 pt-3 border-t border-slate-800 flex justify-between items-center text-xs">
            <span class="text-emerald-400 font-bold">CTC: ${s.ctc}</span>
            <span class="text-slate-400">${s.city}</span>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    console.warn("Offline fallback for stories:", err);
  }
}

async function fetchPortalDynamicData() {
  const grid = document.getElementById('jobGrid');
  if (!grid) return;

  try {
    const res = await fetch(`${GOOGLE_WEBHOOK_URL}?action=getPortalData&_t=${Date.now()}`);
    const data = await res.json();
    if (data && Array.isArray(data.jobs) && data.jobs.length > 0) {
      dynamicJobsList = data.jobs;
      renderJobCards(dynamicJobsList);
    } else {
      renderDefaultJobs();
    }

    if (data && Array.isArray(data.stories) && data.stories.length > 0) {
      renderSuccessStories(data.stories);
    } else {
      renderDefaultSuccessStories();
    }
  } catch (err) {
    console.warn("Portal data fetch note:", err);
    renderDefaultJobs();
    renderDefaultSuccessStories();
  }
}

function renderDefaultJobs() {
  dynamicJobsList = [
    { id: 1, title: "Branch Relationship Executive", category: "banking", bank: "HDFC Bank", salary: "₹3.6L - ₹4.5L CTC", location: "Patna", description: "Manage branch walk-ins, CASA accounts and cross-sell retail banking products." },
    { id: 2, title: "Retail Credit & Risk Analyst", category: "credit", bank: "ICICI Bank", salary: "₹4.2L - ₹6.0L CTC", location: "Patna HQ", description: "Underwrite personal and retail business loans with meticulous risk evaluation." },
    { id: 3, title: "Mutual Fund & Wealth Manager", category: "wealth", bank: "AU Small Finance", salary: "₹4.8L - ₹7.5L CTC", location: "Patna Metro", description: "Advise HNI clients on mutual funds, life insurance and high-yield investment portfolios." }
  ];
  renderJobCards(dynamicJobsList);
}

function renderJobCards(jobs) {
  const grid = document.getElementById('jobGrid');
  if (!grid) return;

  grid.innerHTML = jobs.map(j => `
    <div class="job-card ${j.category} bg-white rounded-3xl p-6 border border-slate-200/90 hover:border-brand-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
      <div class="space-y-3">
        <div class="flex justify-between items-center text-xs">
          <span class="px-3 py-1 rounded-full font-bold bg-blue-50 text-blue-700">${j.badge || j.bank || 'Recruiter Track'}</span>
          <span class="text-slate-500 font-medium"><i class="fa-solid fa-clock text-brand-500 mr-1"></i> ${j.duration || 'Full-Time'}</span>
        </div>
        <h3 class="text-lg font-bold text-slate-900">${j.title}</h3>
        <p class="text-xs text-slate-500 leading-relaxed">${j.description || j.desc}</p>
        
        <div class="space-y-1.5 py-3 border-y border-slate-100 text-xs">
          <div class="flex justify-between"><span class="text-slate-500">Program Fee:</span> <strong class="text-slate-800">${j.fee || '₹499'}</strong></div>
          <div class="flex justify-between"><span class="text-slate-500">Expected CTC:</span> <strong class="text-emerald-600 font-bold">${j.salary || j.ctc}</strong></div>
        </div>
      </div>

      <div class="pt-5 flex gap-2">
        <button onclick="openApplyModal('${j.title}', '${j.salary || j.ctc}', '${j.fee || '₹499'}')" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs transition shadow-md shadow-brand-600/20">
          Apply with Resume
        </button>
        <a href="candidate-portal.html?tab=pay" class="px-3.5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs flex items-center justify-center" title="Start Registration">
          <i class="fa-solid fa-bolt text-brand-600"></i>
        </a>
      </div>
    </div>
  `).join('');
}

function renderDefaultSuccessStories() {
  const stories = [
    { name: "Priyanshu Sharma", role: "Branch Relationship Executive", bank: "HDFC Bank, Patna", ctc: "₹4.2 LPA", quote: "RivalEdge ki training aur CBT ki wajah se mera HDFC me selection ho gaya!" },
    //{ name: "Puja Kumari", role: "Retail Credit Analyst", bank: "ICICI Bank, Muzaffarpur", ctc: "₹5.0 LPA", quote: "Finacle CBS ki practical training ne mujhe interview me sabse alag khada kiya." },
    //{ name: "Abhishek Anand", role: "Operations Teller", bank: "Axis Bank, Gaya", ctc: "₹3.8 LPA", quote: "Bihar se nikal kar corporate banker banne ka sapna sach hua hai." }
  ];
  renderSuccessStories(stories);
}

function renderSuccessStories(list) {
  const grid = document.getElementById('storiesGrid');
  if (!grid) return;
  grid.innerHTML = list.map(s => `
    <div class="p-7 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
      <div class="flex items-center gap-3">
        <div class="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center">${s.name.charAt(0)}</div>
        <div>
          <h4 class="font-bold text-white text-sm">${s.name}</h4>
          <p class="text-xs text-amber-400">${s.role} &bull; ${s.bank}</p>
        </div>
      </div>
      <p class="text-xs text-slate-300 italic">"${s.quote}"</p>
      <div class="pt-2 border-t border-slate-800 flex justify-between items-center text-xs">
        <span class="text-slate-400">Package:</span>
        <strong class="text-emerald-400">${s.ctc || s.pkg}</strong>
      </div>
    </div>
  `).join('');
}

function filterJobs(category) {
  document.querySelectorAll('.job-filter').forEach(btn => {
    btn.classList.remove('bg-brand-600', 'text-white', 'active');
    btn.classList.add('bg-white', 'text-slate-700');
  });
  event.target.classList.remove('bg-white', 'text-slate-700');
  event.target.classList.add('bg-brand-600', 'text-white', 'active');

  if (category === 'all') {
    renderJobCards(dynamicJobsList);
  } else {
    const filtered = dynamicJobsList.filter(j => j.category === category);
    renderJobCards(filtered);
  }
}

function openApplyModal(title, salary, fee) {
  document.getElementById('modalJobTitle').innerText = title;
  document.getElementById('modalJobDetails').innerText = `Expected CTC: ${salary} • Program Fee: ${fee}`;
  document.getElementById('jobModal').classList.remove('hidden');
}

function closeApplyModal() {
  document.getElementById('jobModal').classList.add('hidden');
}

async function handleJobApplicationSubmit(e) {
  e.preventDefault();
  const jobTitle = document.getElementById('modalJobTitle').innerText;
  const name = document.getElementById('appJobName').value.trim();
  const mobile = document.getElementById('appJobMobile').value.trim();
  const email = document.getElementById('appJobEmail').value.trim() || 'N/A';
  const status = document.getElementById('appJobStatus').value;
  const resumeInput = document.getElementById('appJobResume');
  const btn = document.getElementById('btnSubmitJobApp');

  if (!resumeInput.files || resumeInput.files.length === 0) {
    showToast("Please upload your resume file (PDF/Word)!", "error");
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner animate-spin"></i> Uploading Resume...';

  try {
    const resumeData = await fileToBase64(resumeInput.files[0]);

    await sendDataToScript({
      type: 'JOB_APPLICATION',
      jobRole: jobTitle,
      name: name,
      mobile: mobile,
      email: email,
      state: 'Bihar',
      status: status,
      resumeName: resumeInput.files[0].name,
      resumeData: resumeData
    });

    showToast(`Application with resume for ${jobTitle} recorded!`, 'success');
    btn.disabled = false;
    btn.innerHTML = 'Submit Application';
    closeApplyModal();

    setTimeout(() => {
      window.location.href = "candidate-portal.html?tab=pay";
    }, 1200);
  } catch (err) {
    showToast("Error submitting application.", "error");
    btn.disabled = false;
    btn.innerHTML = 'Submit Application';
  }
}

async function handleHeroCounselingSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('heroLeadName').value.trim();
  const mobile = document.getElementById('heroLeadMobile').value.trim();
  const email = document.getElementById('heroLeadEmail').value.trim() || 'N/A';
  const grad = document.getElementById('heroLeadGrad').value;
  const role = document.getElementById('heroLeadRole').value;
  const slot = document.getElementById('heroLeadSlot').value;
  const btn = document.getElementById('btnHeroLeadSubmit');

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner animate-spin mr-1"></i> Registering Callback...';

  await sendDataToScript({
    type: 'COUNSELING_INQUIRY',
    name: name,
    mobile: mobile,
    email: email,
    qualification: grad,
    targetRole: role,
    preferredSlot: slot,
    message: `Book Free Career Counseling - Preferred Slot: ${slot}`,
    status: 'New Student Lead (Hero Fast Desk)'
  });

  showToast('Counseling request submitted! Our senior counselor will call you shortly.', 'success');
  btn.disabled = false;
  btn.innerHTML = '<i class="fa-solid fa-phone-volume mr-1"></i> Request Free Counseling Call &rarr;';
  document.getElementById('heroCounselingForm').reset();
}

async function handleInquirySubmit(e) {
  e.preventDefault();
  const name = document.getElementById('contactName').value.trim();
  const mobile = document.getElementById('contactMobile').value.trim();
  const email = document.getElementById('contactEmail').value.trim() || 'N/A';
  const role = document.getElementById('contactRole').value;
  const message = document.getElementById('contactMessage').value.trim() || 'General counseling query';
  const btn = document.getElementById('btnSubmitContact');

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner animate-spin"></i> Syncing to Google Sheets...';

  await sendDataToScript({
    type: 'COUNSELING_INQUIRY',
    name: name,
    mobile: mobile,
    email: email,
    targetRole: role,
    message: message,
    status: 'New Student Lead'
  });

  showToast('Counseling request registered! Our Patna HR desk will contact you.', 'success');
  btn.disabled = false;
  btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Submit Inquiry to Google Sheets Database';
  document.getElementById('contactInquiryForm').reset();
}

// ==========================================
// 3. NAVBAR LOGIC (navbar.js)
// ==========================================
function renderRivalEdgeNavbar() {
  const navbarHTML = `
    <div id="fixed-navbar-wrapper" class="fixed top-0 left-0 w-full z-[9999] shadow-lg bg-white">
      <header class="bg-darknavy-950 text-slate-300 text-xs py-2 px-4 border-b border-slate-800 tracking-wide">
        <div class="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <div class="flex flex-wrap items-center gap-3 sm:gap-4 justify-center md:justify-start">
            <span class="inline-flex items-center gap-1.5 text-amber-400 font-semibold"><i class="fa-solid fa-shield-halved"></i> CIN: U85100BR2026PTC086384</span>
            <span class="hidden sm:inline text-slate-700">|</span>
            <span class="inline-flex items-center gap-1.5 text-slate-300"><i class="fa-solid fa-location-dot text-upred-500"></i> Bhutnath Metro Station, Patna - 800026</span>
          </div>
          <div class="flex items-center gap-4 text-[11px] sm:text-xs">
            <a href="mailto:rivaledgeventurespvtltd@gmail.com" class="hover:text-white transition flex items-center gap-1"><i class="fa-regular fa-envelope text-upred-500"></i> rivaledgeventurespvtltd@gmail.com</a>
            <span class="text-slate-700">|</span>
            <a href="candidate-portal.html?tab=pay" class="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"><i class="fa-solid fa-bolt"></i> Candidate Portal</a>
          </div>
        </div>
      </header>
      <nav class="bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
          <a href="#home" class="font-black text-2xl text-slate-900">RivalEdge<span class="text-upred-600">.</span></a>
          <div class="hidden lg:flex items-center gap-7 font-bold text-sm text-slate-700">
            <a href="#home">Home</a><a href="#jobs">Job Openings</a><a href="#workflow">6-Step Workflow</a><a href="#success-stories">Success Stories</a><a href="#team">About Us</a><a href="#contact">Contact HQ</a>
          </div>
          <a href="candidate-portal.html?tab=pay" class="bg-upred-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl">Pay Fee & Register</a>
        </div>
      </nav>
    </div>
  `;
  const placeholder = document.getElementById('navbar-placeholder');
  if (placeholder) placeholder.innerHTML = navbarHTML;
}

// ==========================================
// 4. FOOTER & ADMIN MODAL (footer.js)
// ==========================================
function renderRivalEdgeFooter() {
  const footerHTML = `
    <footer class="bg-slate-950 text-slate-400 text-xs py-12 border-t border-slate-800 mt-auto">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>&copy; 2026 RivalEdge Ventures Private Limited. All Rights Reserved.</div>
        <button onclick="openAdminModal()" class="text-slate-600 hover:text-amber-400 transition font-mono text-[10px]"><i class="fa-solid fa-lock"></i> Admin Portal</button>
      </div>
    </footer>
    <div id="adminModal" class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm hidden flex items-center justify-center p-4">
      <div class="bg-slate-900 border border-slate-800 text-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
        <div class="flex justify-between items-center border-b border-slate-800 pb-3">
          <h3 class="font-bold text-base text-white">Admin Command Panel</h3>
          <button onclick="closeAdminModal()" class="text-slate-400 hover:text-white font-bold">&times;</button>
        </div>
        <div id="adminLoginBlock" class="space-y-4">
          <input type="password" id="adminPinInput" placeholder="Enter PIN (1234)" class="w-full bg-slate-800 border rounded-xl px-3.5 py-2.5 text-white">
          <button onclick="verifyAdminPin()" class="w-full py-2.5 bg-brand-600 text-white font-bold rounded-xl">Unlock</button>
        </div>
        <div id="adminEditBlock" class="hidden space-y-3 text-xs">
          <p class="text-emerald-400 font-bold">Admin Verified Successfully!</p>
        </div>
      </div>
    </div>
  `;
  const placeholder = document.getElementById('footer-placeholder');
  if (placeholder) placeholder.innerHTML = footerHTML;
}

function openAdminModal() { document.getElementById('adminModal').classList.remove('hidden'); }
function closeAdminModal() { document.getElementById('adminModal').classList.add('hidden'); }
function verifyAdminPin() {
  if (document.getElementById('adminPinInput').value === ADMIN_SECRET_PIN) {
    document.getElementById('adminLoginBlock').classList.add('hidden');
    document.getElementById('adminEditBlock').classList.remove('hidden');
  } else { alert('Incorrect PIN!'); }
}

// ==========================================
// 5. INITIALIZATION
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
  renderRivalEdgeNavbar();
  renderRivalEdgeFooter();
  fetchLiveMetrics();
  fetchPortalDynamicData();
});