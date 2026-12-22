// Strict Security State Control (Secured 5-Step Workflow)
const candidateSecurityState = {
  feeVerified: false,
  examPassed: false,
  trainingCompleted: false
};

let dynamicExamQuestions = [];
let examTimerInterval = null;
let examSecondsLeft = 0;
let currentCandidateRef = "";
let dynamicConfiguredFee = 499;

function updateDynamicUPI() {
  const selectEl = document.getElementById('regProgramSelect');
  const amt = selectEl ? selectEl.value : dynamicConfiguredFee;
  
  const qrLabel = document.getElementById('qrAmountLabel');
  if (qrLabel) qrLabel.innerText = `Amount: ₹${amt}.00`;

  const upiString = `upi://pay?pa=${BENEFICIARY_UPI}&pn=${encodeURIComponent(BENEFICIARY_NAME)}&am=${amt}&cu=INR`;
  const qrImg = document.getElementById('dynamicUPIQRCode');
  if (qrImg) {
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(upiString)}`;
  }
}

// STRICT SECURITY: Tab Switching with Validation Checks
function switchPortalTab(tabKey) {
  if (tabKey === 'exam' && !candidateSecurityState.feeVerified) {
    showToast('Security Alert: Please complete Step 1 (Fee & Registration) and submit UTR/Screenshot first!', 'error');
    return;
  }
  if (tabKey === 'training' && !candidateSecurityState.examPassed) {
    showToast('Security Alert: Please complete the Online CBT Exam first!', 'error');
    return;
  }
  if (tabKey === 'offer' && !candidateSecurityState.trainingCompleted) {
    showToast('Security Alert: Please complete training simulation first!', 'error');
    return;
  }

  document.querySelectorAll('.portal-pane').forEach(el => el.classList.add('hidden'));
  document.querySelectorAll('.portal-tab-btn').forEach(btn => {
    btn.classList.remove('bg-upred-600', 'text-white', 'shadow-md');
    btn.classList.add('bg-white', 'text-slate-700', 'border', 'border-slate-200', 'shadow-sm');
  });

  const pane = document.getElementById(`portal-${tabKey}`);
  const btn = document.getElementById(`tabBtn-${tabKey}`);
  if (pane) pane.classList.remove('hidden');
  if (btn) {
    btn.classList.remove('bg-white', 'text-slate-700', 'border', 'border-slate-200', 'shadow-sm');
    btn.classList.add('bg-upred-600', 'text-white', 'shadow-md');
  }

  if (tabKey === 'exam') {
    startCBTTimer();
  }
}

// STEP 1: Submit Candidate Fee, Files, Generate Unique Reference ID & Unlock Exam
async function submitCandidateFee() {
  const name = document.getElementById('regCandidateName').value.trim();
  const mobile = document.getElementById('regCandidateMobile').value.trim();
  const email = document.getElementById('regCandidateEmail').value.trim() || 'N/A';
  const state = document.getElementById('regCandidateState').value;
  const amount = document.getElementById('regProgramSelect').value;
  const qualification = document.getElementById('regQualification').value;
  const utr = document.getElementById('regUTRInput').value.trim();

  const photoInput = document.getElementById('regCandidatePhoto');
  const resumeInput = document.getElementById('regCandidateResume');
  const paymentInput = document.getElementById('regPaymentScreenshot');
  const submitBtn = document.getElementById('btnSubmitFee');

  if (!name || !mobile || !utr) {
    showToast('Candidate Name, Mobile, and 12-digit UTR are mandatory!', 'error');
    return;
  }

  if (utr.length < 6) {
    showToast('Please enter a valid Bank UTR number!', 'error');
    return;
  }

  if (!photoInput.files || photoInput.files.length === 0 ||
      !resumeInput.files || resumeInput.files.length === 0 ||
      !paymentInput.files || paymentInput.files.length === 0) {
    showToast('Photo, Resume, and Payment Screenshot uploads are required!', 'error');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fa-solid fa-spinner animate-spin"></i> Generating Reference ID & Uploading Files...';

  try {
    const photoData = await fileToBase64(photoInput.files[0]);
    const resumeData = await fileToBase64(resumeInput.files[0]);
    const paymentData = await fileToBase64(paymentInput.files[0]);

    currentCandidateRef = "RV-2026-" + Math.floor(10000 + Math.random() * 90000);
    
    sessionStorage.setItem("candidateRef", currentCandidateRef);
    sessionStorage.setItem("candidateName", name);
    sessionStorage.setItem("candidateMobile", mobile);
    sessionStorage.setItem("candidateUTR", utr);
    sessionStorage.setItem("candidateState", state);
    sessionStorage.setItem("registrationDate", new Date().toLocaleString());
    sessionStorage.setItem("paymentScreenshot", paymentData);
    sessionStorage.setItem("candidatePhoto", photoData);

    await sendDataToScript({
      type: 'REGISTRATION_AND_FEE',
      name: name,
      mobile: mobile,
      email: email,
      state: state,
      amount: `₹${amount}`,
      txnId: utr,
      refNumber: currentCandidateRef,
      qualification: qualification,
      resumeName: resumeInput.files[0].name,
      photoData: photoData,
      resumeData: resumeData,
      paymentData: paymentData,
      score: 'Pending CBT Test',
      status: 'Fee & Files Verified / Exam Unlocked'
    });

    candidateSecurityState.feeVerified = true;

    document.getElementById('bannerRefNumberDisplay').innerText = currentCandidateRef;
    document.getElementById('registrationSuccessBanner').classList.remove('hidden');
    document.getElementById('examCandidateRefBadge').innerText = currentCandidateRef;
    document.getElementById('trainingCandidateRefBadge').innerText = currentCandidateRef;
    document.getElementById('offerCandidateNameLabel').innerText = name;
    document.getElementById('offerLetterRefNumber').innerText = currentCandidateRef;

    showToast(`Registration Successful! Ref: ${currentCandidateRef}`, 'success');
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Upload Files & Unlock Online CBT Exam';

    switchPortalTab('exam');
  } catch (err) {
    showToast("Error uploading files to server.", "error");
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Upload Files & Unlock Online CBT Exam';
  }
}

async function fetchDynamicQuestions() {
  const container = document.getElementById('dynamicQuestionsWrapper');
  const badge = document.getElementById('totalQuestionsCountBadge');
  const timerDisplay = document.getElementById('cbtTimerDisplay');
  if (!container) return;

  try {
    const res = await fetch(`${GOOGLE_WEBHOOK_URL}?action=getQuestions&_t=${Date.now()}`);
    const data = await res.json();

    if (Array.isArray(data) && data.length > 0) {
      dynamicExamQuestions = data;
      renderExamQuestions();
      if (timerDisplay) {
        timerDisplay.innerText = `${data.length.toString().padStart(2, '0')}:00`;
      }
    } else {
      dynamicExamQuestions = [];
      if (badge) badge.innerText = "0 Questions";
      if (timerDisplay) timerDisplay.innerText = "00:00";
    }
  } catch (err) {
    console.warn("Questions fetch note:", err);
  }
}

function renderExamQuestions() {
  const container = document.getElementById('dynamicQuestionsWrapper');
  const badge = document.getElementById('totalQuestionsCountBadge');
  if (badge) badge.innerText = `${dynamicExamQuestions.length} Questions`;
  if (!container) return;

  container.innerHTML = dynamicExamQuestions.map((q, idx) => `
    <div class="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
      <div class="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-2.5">
        <span class="font-bold text-upred-600">Question ${idx + 1} of ${dynamicExamQuestions.length}</span>
        <span>1 Mark</span>
      </div>

      <p class="text-sm font-bold text-slate-900 leading-relaxed">${q.text}</p>

      <div class="grid sm:grid-cols-2 gap-3 text-xs pt-1">
        ${q.options.map(opt => `
          <label class="flex flex-col p-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 cursor-pointer transition shadow-sm">
            <div class="flex items-center gap-2.5">
              <input type="radio" name="cbtQ_${idx}" value="${opt.key}" class="text-upred-600 focus:ring-0">
              <span class="font-bold text-upred-600 mr-1">${opt.key}.</span>
              <span class="text-slate-800 font-medium">${opt.text}</span>
            </div>
          </label>
        `).join('')}
      </div>
    </div>
  `).join('');
}

function startCBTTimer() {
  if (examTimerInterval) clearInterval(examTimerInterval);

  const totalQuestions = dynamicExamQuestions && dynamicExamQuestions.length > 0 ? dynamicExamQuestions.length : 10;
  examSecondsLeft = totalQuestions * 60;

  function updateTimerDisplay() {
    if (examSecondsLeft <= 0) {
      clearInterval(examTimerInterval);
      const timerDisplay = document.getElementById('cbtTimerDisplay');
      if (timerDisplay) timerDisplay.innerText = "00:00";
      showToast("Time is up! Submitting exam automatically...", "info");
      submitCBTExam();
      return;
    }

    const mins = Math.floor(examSecondsLeft / 60);
    const secs = examSecondsLeft % 60;
    const timerDisplay = document.getElementById('cbtTimerDisplay');
    if (timerDisplay) {
      timerDisplay.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    examSecondsLeft--;
  }

  updateTimerDisplay();
  examTimerInterval = setInterval(updateTimerDisplay, 1000);
}

// STEP 2: Submit CBT Exam with <80% evaluation & auto-progress for paid candidates
async function submitCBTExam() {
  if (dynamicExamQuestions.length === 0) {
    showToast("No exam questions currently active!", "error");
    return;
  }

  let answeredCount = 0;
  let score = 0;

  dynamicExamQuestions.forEach((q, idx) => {
    const selected = document.querySelector(`input[name="cbtQ_${idx}"]:checked`);
    if (selected) {
      answeredCount++;
      if (selected.value.trim().toUpperCase() === q.correct.trim().toUpperCase()) {
        score++;
      }
    }
  });

  const total = dynamicExamQuestions.length;
  const percentage = Math.round((score / total) * 100);
  const candidateName = document.getElementById('regCandidateName').value.trim() || 'Candidate';
  const candidateMobile = document.getElementById('regCandidateMobile').value.trim() || 'N/A';
  const candidateState = document.getElementById('regCandidateState').value || 'Bihar';
  const submitBtn = document.getElementById('btnSubmitExam');

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner animate-spin"></i> Grading & Syncing Scorecard...';
  }

  const needsTraining = percentage < 80;
  const examStatus = needsTraining ? 'You need to join our training program' : 'Exam Passed / Excellent Performance';
  const submissionRef = currentCandidateRef || sessionStorage.getItem("candidateRef") || ("RV-2026-" + Math.floor(10000 + Math.random() * 90000));

  sessionStorage.setItem("candidateScore", `${score} / ${total} (${percentage}%)`);
  sessionStorage.setItem("examStatus", examStatus);

  await sendDataToScript({
    type: 'CBT_EXAM_SUBMISSION',
    name: candidateName,
    mobile: candidateMobile,
    state: candidateState,
    refNumber: submissionRef,
    score: `${score} / ${total} (${percentage}%)`,
    status: examStatus
  });

  if (examTimerInterval) clearInterval(examTimerInterval);

  candidateSecurityState.examPassed = true;
  candidateSecurityState.trainingCompleted = true; // Auto progress for paid candidates

  const resultBox = document.getElementById('cbtResultBox');
  resultBox.classList.remove('hidden');

  resultBox.innerHTML = `
    <div class="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-3xl flex items-center justify-center mx-auto text-3xl shadow-sm">
      <i class="fa-solid fa-trophy"></i>
    </div>
    <h3 class="text-2xl font-black text-slate-900 font-heading">CBT Exam Evaluation Completed</h3>
    
    <div class="max-w-md mx-auto bg-white border border-slate-200 rounded-2xl p-5 text-left space-y-3 mt-4 text-xs shadow-sm">
      <div class="flex justify-between border-b border-slate-100 pb-2">
        <span class="text-slate-500">Reference Number:</span>
        <strong class="text-upred-600 font-mono text-sm">${submissionRef}</strong>
      </div>
      <div class="flex justify-between border-b border-slate-100 pb-2">
        <span class="text-slate-500">Candidate Name:</span>
        <strong class="text-slate-900 text-sm">${candidateName}</strong>
      </div>
      <div class="flex justify-between border-b border-slate-100 pb-2">
        <span class="text-slate-500">Total Marks Scored:</span>
        <strong class="text-emerald-700 text-sm">${score} / ${total} (${percentage}%)</strong>
      </div>
      <div class="flex justify-between items-center">
        <span class="text-slate-500">Evaluation:</span>
        <span class="px-2.5 py-1 rounded-full font-bold ${needsTraining ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}">
          ${needsTraining ? 'You need to join our training program' : 'Excellent Performance'}
        </span>
      </div>
    </div>

    ${needsTraining ? `
      <div class="max-w-md mx-auto mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs font-semibold space-y-2">
        <div><i class="fa-solid fa-triangle-exclamation mr-1 text-amber-600"></i> Aapka score 80% se kam hai, isliye aapko hamara BFSI training program join karna hoga. Kyunki aapne payment kar diya hai, aap aage badh sakte hain!</div>
        <a href="index.html#courses" target="_blank" class="inline-block px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition text-xs">
          <i class="fa-solid fa-graduation-cap mr-1"></i> Check Training Courses
        </a>
      </div>
    ` : ''}

    <div class="pt-4 flex justify-center gap-3">
      <button onclick="switchPortalTab('training')" class="px-6 py-3 rounded-xl bg-upred-600 hover:bg-upred-700 text-white font-bold text-xs uppercase tracking-wider transition shadow">
        Proceed to Training Dashboard &rarr;
      </button>
    </div>
  `;

  showToast(`Exam evaluated successfully! Ref: ${submissionRef}`, 'success');
}

// STEP 3: Simulate Corporate Selection
function simulateCorporateSelection() {
  candidateSecurityState.trainingCompleted = true;
  showToast("Corporate selection simulated! Offer letter unlocked.", "success");
  switchPortalTab('offer');
}

// STEP 4 & 5: PDF Generation with Candidate Photo & Payment Proof Screenshot
function downloadOfferDocket() {
  const name = sessionStorage.getItem("candidateName") || document.getElementById('regCandidateName')?.value.trim() || "Rahul Kumar";
  const mobile = sessionStorage.getItem("candidateMobile") || "9876543210";
  const utr = sessionStorage.getItem("candidateUTR") || "423891827361";
  const state = sessionStorage.getItem("candidateState") || "Bihar";
  const ref = sessionStorage.getItem("candidateRef") || currentCandidateRef || "RV-2026-PENDING";
  const score = sessionStorage.getItem("candidateScore") || "Verified Score";
  const regDate = sessionStorage.getItem("registrationDate") || new Date().toLocaleString();
  const examStatus = sessionStorage.getItem("examStatus") || "Qualified";
  const paymentProofImg = sessionStorage.getItem("paymentScreenshot") || "";
  const candidatePhotoImg = sessionStorage.getItem("candidatePhoto") || "";

  let roleTitle = "Branch Relationship Executive";
  let ctcDetails = "₹4,20,000/- Per Annum + Incentives";
  let statusNote = "All fee reconciliations, CBT records, and training modules marked as COMPLETED (Process Closed).";

  if (examStatus.includes(" training program") || examStatus.includes("You need to join")) {
    roleTitle = "Provisional Trainee (BFSI Skill Development Track)";
    ctcDetails = "Subject to Training Completion & Final Placement Evaluation";
    statusNote = "Candidate requires mandatory training module completion before final corporate deployment.";
  }

  const pdfContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Official Placement & Payment Dossier - ${ref}</title>
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.6; padding: 30px; margin: 0; }
        .header { border-bottom: 3px solid #e11d48; padding-bottom: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-start; }
        .company-title { font-size: 18px; font-weight: 900; color: #0f172a; }
        .cin { font-size: 11px; color: #64748b; }
        .header-right { display: flex; align-items: center; gap: 15px; }
        .ref-box { text-align: right; font-size: 11px; color: #475569; }
        .candidate-photo { width: 75px; height: 90px; object-fit: cover; border: 2px solid #e11d48; border-radius: 4px; }
        .badge { background: #059669; color: #ffffff; padding: 6px 12px; font-size: 10px; font-weight: bold; text-transform: uppercase; float: right; border-radius: 4px; }
        h2 { color: #e11d48; font-size: 16px; margin-top: 0; }
        .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 8px; margin: 15px 0; font-size: 11px; }
        .proof-section { margin-top: 20px; border-top: 2px dashed #cbd5e1; padding-top: 15px; }
        .proof-title { font-weight: bold; font-size: 13px; color: #0f172a; margin-bottom: 8px; }
        .screenshot-box { max-width: 220px; max-height: 220px; border: 1px solid #94a3b8; border-radius: 6px; padding: 4px; background: #fff; }
        .footer { margin-top: 30px; border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: 10px; color: #64748b; display: flex; justify-content: space-between; }
      </style>
    </head>
    <body>
      <div class="badge">VERIFIED DOSSIER</div>
      <div class="header">
        <div>
          <div class="company-title">RIVALEDGE VENTURES PRIVATE LIMITED</div>
          <div class="cin">Corporate Placement Cell • CIN: U85100BR2026PTC086384</div>
          <div class="cin">Bhutnath Metro Station, Patna, Bihar - 800026</div>
        </div>
        <div class="header-right">
          <div class="ref-box">
            <div>Candidate Ref: <strong>${ref}</strong></div>
            <div>Date: September 2026</div>
          </div>
          ${candidatePhotoImg ? `<img src="${candidatePhotoImg}" alt="Candidate Photo" class="candidate-photo">` : ''}
        </div>
      </div>

      <h2>Verified Placement Dossier & Payment Verification Record</h2>
      <p>Dear <strong>${name}</strong>,</p>
      <p>
        Following your assessment evaluation and registration fee verification with RivalEdge Ventures, this document confirms your official onboarding status and payment reconciliation record.
      </p>

      <div class="details-grid">
        <div><strong>Candidate Name:</strong> ${name}</div>
        <div><strong>Mobile Number:</strong> ${mobile}</div>
        <div><strong>Candidate State:</strong> ${state}</div>
        <div><strong>Registration Date/Time:</strong> ${regDate}</div>
        <div><strong>Bank UTR / Txn ID:</strong> <span style="color: #059669; font-weight: bold;">${utr}</span></div>
        <div><strong>CBT Exam Score:</strong> ${score}</div>
        <div><strong>Assigned Track / Role:</strong> ${roleTitle}</div>
        <div><strong>Offered CTC / Package:</strong> ${ctcDetails}</div>
        <div><strong>Posting Location:</strong> Regional Branch, Patna, Bihar</div>
        <div><strong>Lifecycle Evaluation:</strong> ${examStatus}</div>
      </div>

      <div class="proof-section">
        <div class="proof-title">🔒 Verified Payment Proof & Transaction Receipt</div>
        <p style="font-size: 11px; color: #475569; margin-bottom: 10px;">Candidate dwara upload kiya gaya official payment screenshot aur UTR verification:</p>
        ${paymentProofImg ? `<img src="${paymentProofImg}" alt="Payment Proof Screenshot" class="screenshot-box">` : '<p style="font-size:11px; color:red;">Payment screenshot reference not found in session.</p>'}
      </div>

      <p style="font-size: 11px; margin-top: 15px;"><strong>Status Note:</strong> ${statusNote}</p>

      <div class="footer">
        <div>Authorized Signatories: <strong>Rishikesh Raj / Abhinav Raj (Directors)</strong></div>
        <div>RivalEdge Ventures Pvt. Ltd.</div>
      </div>
    </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');
  printWindow.document.write(pdfContent);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 500);

  showToast("Secure Offer Dossier with Photo & Payment Proof generated successfully!", "success");
}

window.addEventListener('DOMContentLoaded', () => {
  const savedRef = sessionStorage.getItem("candidateRef");
  if (savedRef) {
    currentCandidateRef = savedRef;
    const examBadge = document.getElementById('examCandidateRefBadge');
    if (examBadge) examBadge.innerText = savedRef;
    const trainBadge = document.getElementById('trainingCandidateRefBadge');
    if (trainBadge) trainBadge.innerText = savedRef;
    const offerRef = document.getElementById('offerLetterRefNumber');
    if (offerRef) offerRef.innerText = savedRef;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const tab = urlParams.get('tab') || 'pay';
  switchPortalTab(tab);

  updateDynamicUPI();
  fetchDynamicQuestions();
});