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

async function fetchDynamicJobs() {
  const grid = document.getElementById('jobGrid');
  if (!grid) return;

  try {
    const res = await fetch(`${GOOGLE_WEBHOOK_URL}?action=getJobs&_t=${Date.now()}`);
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      dynamicJobsList = data;
      renderJobCards(dynamicJobsList);
    }
  } catch (err) {
    console.warn("Jobs fetch note:", err);
  }
}

function renderJobCards(jobs) {
  const grid = document.getElementById('jobGrid');
  if (!grid) return;

  grid.innerHTML = jobs.map(j => `
    <div class="job-card ${j.category} bg-white rounded-3xl p-6 border border-slate-200/90 hover:border-brand-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
      <div class="space-y-3">
        <div class="flex justify-between items-center text-xs">
          <span class="px-3 py-1 rounded-full font-bold bg-blue-50 text-blue-700">${j.badge || 'Recruiter Track'}</span>
          <span class="text-slate-500 font-medium"><i class="fa-solid fa-clock text-brand-500 mr-1"></i> ${j.duration || 'Full-Time'}</span>
        </div>
        <h3 class="text-lg font-bold text-slate-900">${j.title}</h3>
        <p class="text-xs text-slate-500 leading-relaxed">${j.description}</p>
        
        <div class="space-y-1.5 py-3 border-y border-slate-100 text-xs">
          <div class="flex justify-between"><span class="text-slate-500">Program Fee:</span> <strong class="text-slate-800">${j.fee}</strong></div>
          <div class="flex justify-between"><span class="text-slate-500">Expected CTC:</span> <strong class="text-emerald-600 font-bold">${j.salary}</strong></div>
        </div>
      </div>

      <div class="pt-5 flex gap-2">
        <button onclick="openApplyModal('${j.title}', '${j.salary}', '${j.fee}')" class="flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs transition shadow-md shadow-brand-600/20">
          Apply with Resume
        </button>
        <a href="candidate-portal.html?tab=pay" class="px-3.5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs flex items-center justify-center" title="Start Registration">
          <i class="fa-solid fa-bolt text-brand-600"></i>
        </a>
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

// Hero Section: Quick Book Free Counseling Handler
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

window.addEventListener('DOMContentLoaded', () => {
  fetchLiveMetrics();
  fetchLiveStories();
  fetchDynamicJobs();
});