// Standalone Modular Navbar Component (Strictly Fixed on Top Across All Pages)
function renderRivalEdgeNavbar() {
  const navbarHTML = `
    <!-- Top Fixed Wrapper (Never disappears on scroll) -->
    <div id="fixed-navbar-wrapper" class="fixed top-0 left-0 w-full z-[9999] shadow-lg bg-white">
      
      <!-- Top Announcement Bar -->
      <header class="bg-darknavy-950 text-slate-300 text-xs py-2 px-4 border-b border-slate-800 tracking-wide">
        <div class="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <div class="flex flex-wrap items-center gap-3 sm:gap-4 justify-center md:justify-start">
            <span class="inline-flex items-center gap-1.5 text-amber-400 font-semibold">
              <i class="fa-solid fa-shield-halved"></i> CIN: U85100BR2026PTC086384
            </span>
            <span class="hidden sm:inline text-slate-700">|</span>
            <span class="inline-flex items-center gap-1.5 text-slate-300">
              <i class="fa-solid fa-location-dot text-upred-500"></i> Bhutnath Metro Station, CP-83, Patna - 800026
            </span>
          </div>
          <div class="flex items-center gap-4 text-[11px] sm:text-xs">
            <a href="mailto:rivaledgeventurespvtltd@gmail.com" class="hover:text-white transition flex items-center gap-1">
              <i class="fa-regular fa-envelope text-upred-500"></i> rivaledgeventurespvtltd@gmail.com
            </a>
            <span class="text-slate-700">|</span>
            <a href="candidate-portal.html?tab=pay" class="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1">
              <i class="fa-solid fa-bolt"></i> Candidate Portal
            </a>
          </div>
        </div>
      </header>

      <!-- Main Navigation Bar -->
      <nav class="bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex items-center justify-between h-20 sm:h-24 w-full">
            
            <!-- LEFT SIDE: Logo & Explore Tracks Shifted Completely Left -->
            <div class="flex items-center gap-4 sm:gap-6 shrink-0 mr-auto">
              <a href="index.html#home" class="flex items-center gap-3 py-1 group">
                <div class="h-14 w-14 sm:h-16 sm:w-16 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
                  <svg viewBox="0 0 100 100" class="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="pureGoldNavFixed" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#fff4c2"/>
                        <stop offset="25%" stop-color="#f59e0b"/>
                        <stop offset="60%" stop-color="#b45309"/>
                        <stop offset="85%" stop-color="#d97706"/>
                        <stop offset="100%" stop-color="#fef08a"/>
                      </linearGradient>
                      <filter id="goldGlowNavFixed" x="-20%" y="-20%" width="150%" height="150%">
                        <feDropShadow dx="1" dy="3" stdDeviation="2.5" flood-color="#78350f" flood-opacity="0.5"/>
                        <feDropShadow dx="0" dy="1" stdDeviation="1" flood-color="#000000" flood-opacity="0.3"/>
                      </filter>
                    </defs>
                    <path d="M 12 74 Q 45 86 84 48" fill="none" stroke="url(#pureGoldNavFixed)" stroke-width="5" stroke-linecap="round" filter="url(#goldGlowNavFixed)"/>
                    <path d="M 22 70 L 22 24 L 46 24 Q 58 24 58 36 Q 58 48 46 48 L 22 48 M 38 48 L 54 70" fill="none" stroke="url(#pureGoldNavFixed)" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round" filter="url(#goldGlowNavFixed)"/>
                    <path d="M 52 36 L 68 70 L 84 18" fill="none" stroke="url(#pureGoldNavFixed)" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round" filter="url(#goldGlowNavFixed)"/>
                    <polygon points="84,10 93,24 75,22" fill="url(#pureGoldNavFixed)" filter="url(#goldGlowNavFixed)"/>
                  </svg>
                </div>

                <div class="flex flex-col">
                  <span class="font-display font-black text-2xl sm:text-3xl tracking-tight text-slate-900 leading-tight">
                    RivalEdge<span class="text-upred-600">.</span>
                  </span>
                  <span class="text-[10px] sm:text-xs font-bold tracking-widest text-slate-400 uppercase -mt-0.5 whitespace-nowrap">
                    VENTURES PRIVATE LIMITED
                  </span>
                </div>
              </a>

              <!-- Explore Programs Dropdown -->
              <div class="relative hidden xl:block" id="exploreDropdownContainer">
                <button onclick="toggleGlobalExploreDropdown(event)" class="flex items-center gap-2 bg-upred-50 hover:bg-upred-100 text-upred-700 border border-upred-200 px-4 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm">
                  <i class="fa-solid fa-grid-2 text-[11px]"></i>
                  <span>Explore Tracks</span>
                  <i class="fa-solid fa-chevron-down text-[9px] transition-transform" id="globalDropdownArrow"></i>
                </button>

                <div id="globalExploreDropdownMenu" class="hidden absolute left-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 space-y-1 z-50">
                  <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1 block">5 Direct Placement Tracks</span>
                  
                  <a href="courses.html" class="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group">
                    <div>
                      <div class="text-xs font-bold text-slate-900 group-hover:text-upred-600">Smart Banking BRE</div>
                      <div class="text-[10px] text-slate-500">15 Days &bull; ₹18k – ₹20k CTC</div>
                    </div>
                    <span class="text-[10px] bg-upred-50 text-upred-600 font-bold px-2 py-0.5 rounded">Fast-Track</span>
                  </a>

                  <a href="courses.html" class="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group">
                    <div>
                      <div class="text-xs font-bold text-slate-900 group-hover:text-upred-600">Smart Banking Micro</div>
                      <div class="text-[10px] text-slate-500">15 Days &bull; ₹18k – ₹25k CTC</div>
                    </div>
                    <span class="text-[10px] bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded">In-Demand</span>
                  </a>

                  <a href="courses.html" class="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group">
                    <div>
                      <div class="text-xs font-bold text-slate-900 group-hover:text-upred-600">Future Banking GB</div>
                      <div class="text-[10px] text-slate-500">45 Days &bull; ₹20k – ₹30k CTC</div>
                    </div>
                    <span class="text-[10px] bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded">Flagship</span>
                  </a>

                  <a href="courses.html" class="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group">
                    <div>
                      <div class="text-xs font-bold text-slate-900 group-hover:text-upred-600">Pro Banking Insurance</div>
                      <div class="text-[10px] text-slate-500">30 Days &bull; ₹20k – ₹35k CTC</div>
                    </div>
                    <span class="text-[10px] bg-purple-50 text-purple-700 font-bold px-2 py-0.5 rounded">Advanced</span>
                  </a>

                  <a href="courses.html" class="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition group">
                    <div>
                      <div class="text-xs font-bold text-slate-900 group-hover:text-upred-600">Pro Banking Operation</div>
                      <div class="text-[10px] text-slate-500">21 Days &bull; Step-up to ₹20k</div>
                    </div>
                    <span class="text-[10px] bg-teal-50 text-teal-700 font-bold px-2 py-0.5 rounded">Career Track</span>
                  </a>
                </div>
              </div>
            </div>

            <!-- CENTER NAV: Clean Links -->
            <div class="hidden lg:flex items-center gap-7 font-bold text-sm text-slate-700 shrink-0">
              <a href="index.html#home" class="hover:text-upred-600 transition">Home</a>
              <a href="index.html#jobs" class="hover:text-upred-600 transition">Job Openings</a>
              <a href="index.html#team" class="hover:text-upred-600 transition">About Us</a>

              <!-- "More" Dropdown -->
              <div class="relative" id="moreDropdownContainer">
                <button onclick="toggleMoreDropdown(event)" class="flex items-center gap-1.5 hover:text-upred-600 transition focus:outline-none py-2">
                  <span>More</span>
                  <i class="fa-solid fa-chevron-down text-[9px] transition-transform" id="moreDropdownArrow"></i>
                </button>

                <div id="moreDropdownMenu" class="hidden absolute left-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 space-y-1 z-50">
                  <a href="index.html#workflow" class="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 text-slate-700 hover:text-upred-600 text-xs font-medium transition">
                    <i class="fa-solid fa-arrows-split-up-and-left text-slate-400"></i>
                    <span>6-Step Workflow</span>
                  </a>
                  <a href="index.html#success-stories" class="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 text-slate-700 hover:text-upred-600 text-xs font-medium transition">
                    <i class="fa-solid fa-trophy text-amber-500"></i>
                    <span>Success Stories</span>
                  </a>
                  <a href="index.html#contact" class="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 text-slate-700 hover:text-upred-600 text-xs font-medium transition">
                    <i class="fa-solid fa-headset text-slate-400"></i>
                    <span>Contact HQ</span>
                  </a>
                </div>
              </div>

              <!-- Candidate Hub Tab Link -->
              <a href="candidate-portal.html" class="flex items-center gap-2 bg-upred-50 text-upred-700 hover:bg-upred-100 border border-upred-200 px-4 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm">
                <i class="fa-solid fa-graduation-cap"></i> Candidate Hub
              </a>
            </div>

            <!-- RIGHT SIDE: EXAM FEE & REGISTRATION BUTTON -->
            <div class="flex items-center gap-3 shrink-0 ml-4">
              <div class="hidden sm:block">
                <a href="candidate-portal.html?tab=pay" class="inline-flex items-center gap-2 bg-gradient-to-r from-upred-600 to-rose-600 hover:from-upred-700 hover:to-rose-700 text-white text-xs sm:text-sm font-bold px-5 py-3 rounded-2xl shadow-lg shadow-upred-600/30 transition transform hover:-translate-y-0.5 whitespace-nowrap">
                  <i class="fa-solid fa-qrcode text-amber-300"></i>
                  <span>Pay Exam Fee & Register</span>
                </a>
              </div>

              <!-- Mobile Toggle Button -->
              <button id="globalMobileToggle" class="lg:hidden p-2.5 rounded-xl text-slate-700 hover:bg-slate-100 transition" aria-label="Toggle Navigation">
                <i class="fa-solid fa-bars text-2xl"></i>
              </button>
            </div>

          </div>
        </div>

        <!-- Mobile Drawer Menu -->
        <div id="globalMobileMenu" class="hidden lg:hidden bg-white border-t border-slate-200 px-6 py-5 space-y-3 font-medium text-slate-700 shadow-xl max-h-[80vh] overflow-y-auto">
          <a href="index.html#home" class="block py-2 hover:text-upred-600 font-semibold">Home</a>
          <a href="index.html#jobs" class="block py-2 hover:text-upred-600">Job Openings</a>
          <a href="index.html#team" class="block py-2 hover:text-upred-600">About Us (Directors & Team)</a>
          <a href="index.html#workflow" class="block py-2 hover:text-upred-600">6-Step Workflow</a>
          <a href="index.html#success-stories" class="block py-2 hover:text-upred-600">Success Stories</a>
          <a href="index.html#contact" class="block py-2 hover:text-upred-600">Contact Patna Office</a>
          <a href="candidate-portal.html" class="block py-2 text-upred-600 font-bold">Candidate Hub</a>
          <div class="pt-2">
            <a href="candidate-portal.html?tab=pay" class="block text-center py-3 bg-upred-600 text-white font-bold rounded-xl text-sm shadow">
              Pay Exam Fee & Register
            </a>
          </div>
        </div>
      </nav>
    </div>
  `;

  const placeholder = document.getElementById('navbar-placeholder');
  if (placeholder) {
    placeholder.innerHTML = navbarHTML;
  } else {
    document.body.insertAdjacentHTML('afterbegin', navbarHTML);
  }

  adjustBodyPadding();
  initNavbarEvents();
}

function adjustBodyPadding() {
  document.body.style.paddingTop = '115px';
}

window.addEventListener('resize', adjustBodyPadding);

// Toggle Explore Tracks Dropdown
function toggleGlobalExploreDropdown(e) {
  if (e) e.stopPropagation();
  const menu = document.getElementById('globalExploreDropdownMenu');
  const arrow = document.getElementById('globalDropdownArrow');
  const moreMenu = document.getElementById('moreDropdownMenu');
  const moreArrow = document.getElementById('moreDropdownArrow');

  if (moreMenu) moreMenu.classList.add('hidden');
  if (moreArrow) moreArrow.classList.remove('rotate-180');

  if (menu) menu.classList.toggle('hidden');
  if (arrow) arrow.classList.toggle('rotate-180');
}

// Toggle More Dropdown
function toggleMoreDropdown(e) {
  if (e) e.stopPropagation();
  const menu = document.getElementById('moreDropdownMenu');
  const arrow = document.getElementById('moreDropdownArrow');
  const exploreMenu = document.getElementById('globalExploreDropdownMenu');
  const exploreArrow = document.getElementById('globalDropdownArrow');

  if (exploreMenu) exploreMenu.classList.add('hidden');
  if (exploreArrow) exploreArrow.classList.remove('rotate-180');

  if (menu) menu.classList.toggle('hidden');
  if (arrow) arrow.classList.toggle('rotate-180');
}

function initNavbarEvents() {
  const mobileBtn = document.getElementById('globalMobileToggle');
  const mobileMenu = document.getElementById('globalMobileMenu');
  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
  }

  // Close all open dropdowns when clicking outside
  document.addEventListener('click', () => {
    const exploreMenu = document.getElementById('globalExploreDropdownMenu');
    const exploreArrow = document.getElementById('globalDropdownArrow');
    const moreMenu = document.getElementById('moreDropdownMenu');
    const moreArrow = document.getElementById('moreDropdownArrow');

    if (exploreMenu && !exploreMenu.classList.contains('hidden')) {
      exploreMenu.classList.add('hidden');
      if (exploreArrow) exploreArrow.classList.remove('rotate-180');
    }
    if (moreMenu && !moreMenu.classList.contains('hidden')) {
      moreMenu.classList.add('hidden');
      if (moreArrow) moreArrow.classList.remove('rotate-180');
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderRivalEdgeNavbar);
} else {
  renderRivalEdgeNavbar();
}