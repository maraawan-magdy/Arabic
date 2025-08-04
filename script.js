// Coca-Cola HBC Safety Briefing - Animations and Logic
// ScrollReveal for entrance animations
// QRCode.js already loaded via CDN

// Global state variables
let currentRuleIndex = 0;
let correctAnswersCount = 0;
let currentVisitorId = null; // NEW: To store the ID of the registered visitor
// Add a flag to track if the video has been watched
let videoWatched = false;

const rulesAndQuestions = [
  { type: 'rule', id: 'rule1' },
  { type: 'question', id: 'question1', correctAnswer: 'b' },
  { type: 'rule', id: 'rule2' },
  { type: 'question', id: 'question2', correctAnswer: 'a' },
  { type: 'rule', id: 'rule3' },
  { type: 'question', id: 'question3', correctAnswer: 'b' },
  { type: 'rule', id: 'rule4' },
  { type: 'question', id: 'question4', correctAnswer: 'a' },
  { type: 'rule', id: 'rule5' },
  { type: 'question', id: 'question5', correctAnswer: 'a' },
  { type: 'rule', id: 'rule6' },
  { type: 'question', id: 'question6', correctAnswer: 'b' },
  { type: 'rule', id: 'rule7' },
  { type: 'question', id: 'question7', correctAnswer: 'b' },
  { type: 'rule', id: 'rule8' },
  { type: 'question', id: 'question8', correctAnswer: 'b' },
  { type: 'rule', 'id': 'rule9' },
  { type: 'question', id: 'question9', correctAnswer: 'b' },
  { type: 'rule', id: 'rule10' },
  { type: 'question', id: 'question10', correctAnswer: 'a' },
  { type: 'rule', id: 'rule11' } // Final QR page
];

// --- Utility Functions for UI Control ---
function showPage(pageId) {
  const allPages = document.querySelectorAll('[data-page]');
  allPages.forEach(page => {
    page.classList.remove('visible');
    page.classList.add('hidden');
  });

  const targetPage = document.getElementById(pageId);
  if (targetPage) {
    targetPage.classList.remove('hidden');
    // Trigger reflow to ensure transition plays
    void targetPage.offsetWidth; 
    targetPage.classList.add('visible');
  }
}

function updateProgressBar() {
  const progressBar = document.getElementById('progressBar');
  if (progressBar) {
    const progress = ((currentRuleIndex + 1) / rulesAndQuestions.length) * 100;
    progressBar.style.width = `${progress}%`;
  }
}

// --- App Logic ---

window.addEventListener('DOMContentLoaded', function () {
  if (window.ScrollReveal) {
    ScrollReveal().reveal('.hero', { distance: '60px', duration: 1200, origin: 'top', opacity: 0, delay: 100 });
  }

  // Nav link click: show only the relevant section, highlight active
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const sectionId = this.getAttribute('data-section');
      
      // Hide all main sections and show the selected one
      showPage(sectionId);

      // Set active class
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      this.classList.add('active');

      // Scroll to section (if needed, though showPage handles visibility)
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Highlight nav link as active on scroll (simplified for main sections)
  window.addEventListener('scroll', function() {
    const sections = ['welcome', 'instructions']; // Only these are directly navigable from header
    let current = 'welcome';
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 80) {
        current = id;
      }
    }
    document.querySelectorAll('.nav-link').forEach(l => {
      l.classList.toggle('active', l.getAttribute('data-section') === current);
    });
  });
  
  // Add event listener to automatically proceed when safety video ends
  const safetyVideo = document.getElementById('safety-video');
  if (safetyVideo) {
    safetyVideo.addEventListener('ended', function() {
      // Set the video watched flag
      videoWatched = true;
      // Enable the next button
      const nextButton = document.querySelector('#instructions .btn');
      if (nextButton) {
        nextButton.disabled = false;
        nextButton.style.opacity = '1';
      }
      // Automatically proceed to the next page
      startRulesQuestions();
    });
  }
});

function showVisitorForm() {
  showPage('visitor-form');
}

// New function to handle visitor registration with proper async handling
function handleVisitorRegistration() {
  const fullname = document.getElementById('fullname').value;
  const nationalid = document.getElementById('nationalid').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  const bloodtype = document.getElementById('bloodtype').value;

  // Input validation
  if (!fullname || !nationalid || !email || !phone || !bloodtype) {
    alert('يرجى ملء جميع حقول معلومات الزائر.');
    return;
  }

  // Disable the button to prevent multiple submissions
  const nextButton = event.target;
  nextButton.disabled = true;
  nextButton.textContent = 'جاري الحفظ...';

  // Call the async registerVisitor function
  registerVisitor()
    .then(success => {
      if (success) {
        showInstructions(); // Proceed to the next page if registration is successful
      } else {
        alert("فشل التسجيل. يرجى المحاولة مرة أخرى."); // Handle failure
      }
    })
    .catch(error => {
      console.error('فشل التسجيل:', error);
      alert("حدث خطأ أثناء حفظ معلوماتك. يرجى المحاولة مرة أخرى.");
    })
    .finally(() => {
      // Re-enable the button
      nextButton.disabled = false;
      nextButton.textContent = 'التالي';
    });
}


function registerVisitor() {
  console.log('تم استدعاء registerVisitor()');
  
  const fullname = document.getElementById('fullname').value;
  const nationalid = document.getElementById('nationalid').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  const bloodtype = document.getElementById('bloodtype').value;

  console.log('تم جمع بيانات النموذج:', { fullname, nationalid, email, phone, bloodtype });

  // Check if database is available
  if (typeof database === 'undefined') {
    console.error('قاعدة البيانات غير محددة!');
    alert('لم يتم تهيئة قاعدة بيانات Firebase. يرجى تحديث الصفحة والمحاولة مرة أخرى.');
    return Promise.resolve(false);
  }

  console.log('قاعدة البيانات متوفرة، جاري المتابعة مع الحفظ...');

  // Define visitorData object
  const visitorData = {
    fullname,
    nationalid,
    email,
    phone,
    bloodtype,
    timestamp: new Date().toISOString()
  };

  console.log('بيانات الزائر المراد حفظها:', visitorData);

  try {
    // Use Firebase v8 syntax for database operations
    const newVisitorRef = database.ref('visitors').push();
    currentVisitorId = newVisitorRef.key; // Capture the unique ID generated by push()
    
    console.log('معرف الزائر المُنشأ:', currentVisitorId);
    console.log('جاري محاولة الحفظ في Firebase...');

    // Use .set() on the reference to save the data
    return newVisitorRef.set(visitorData)
      .then(() => {
        console.log("✅ تم حفظ بيانات الزائر بنجاح مع المعرف:", currentVisitorId);
        return true; // Return true on successful save
      })
      .catch(error => {
        console.error("❌ خطأ في حفظ بيانات الزائر:", error);
        console.error("رمز الخطأ:", error.code);
        console.error("رسالة الخطأ:", error.message);
        
        // More specific error messages
        if (error.code === 'PERMISSION_DENIED') {
          alert("تم رفض الإذن. يرجى التحقق من قواعد قاعدة بيانات Firebase.");
        } else if (error.code === 'NETWORK_ERROR') {
          alert("خطأ في الشبكة. يرجى التحقق من اتصالك بالإنترنت.");
        } else {
          alert("خطأ في حفظ البيانات: " + error.message + ". يرجى المحاولة مرة أخرى.");
        }
        return false; // Return false on error
      });
  } catch (error) {
    console.error('استثناء في registerVisitor:', error);
    alert('خطأ غير متوقع: ' + error.message);
    return Promise.resolve(false);
  }
}

// ... (rest of your script.js code, including showInstructions, etc.) ...
function showInstructions() {
  showPage('instructions');
  // Reset the video watched flag when showing the instructions page
  videoWatched = false;
  // Disable the next button
  const nextButton = document.querySelector('#instructions .btn');
  if (nextButton) {
    nextButton.disabled = true;
    nextButton.style.opacity = '0.5';
  }
}

function startRulesQuestions() {
  // Only proceed if the video has been watched or if we're bypassing this check for testing
  if (!videoWatched) {
    alert("الرجاء مشاهدة فيديو السلامة قبل المتابعة.");
    return;
  }
  
  correctAnswersCount = 0; // Reset score
  currentRuleIndex = 0; // Start from the beginning
  showPage('rule-section'); // Show the container for rules/questions
  displayCurrentRuleOrQuestion();
}

function displayCurrentRuleOrQuestion() {
  const ruleSectionContainer = document.getElementById('rule-section');
  const allRuleQuestionPages = ruleSectionContainer.querySelectorAll('.rule-page, .question-page');
  
  allRuleQuestionPages.forEach(page => {
    page.classList.remove('visible');
    page.classList.add('hidden');
  });

  if (currentRuleIndex < rulesAndQuestions.length) {
    const currentPageData = rulesAndQuestions[currentRuleIndex];
    const currentPageElement = document.getElementById(currentPageData.id);
    
    if (currentPageElement) {
      currentPageElement.classList.remove('hidden');
      void currentPageElement.offsetWidth; // Trigger reflow 
      currentPageElement.classList.add('visible');

      // Reset radio buttons for questions
      if (currentPageData.type === 'question') {
        const form = currentPageElement.querySelector('form');
        if (form) form.reset();
        const tryAgainSpan = currentPageElement.querySelector('.try-again');
        if (tryAgainSpan) tryAgainSpan.style.display = 'none';
      }
      
      // Generate QR code for rule11
      if (currentPageData.id === 'rule11') {
        if (currentVisitorId) {
          // Use the full URL for the hosted page
          const fullURL = `${window.location.origin}${window.location.pathname.replace('index.html', '')}display-info.html?id=${currentVisitorId}`;
          generateQRCode(fullURL, 'rule11-qrcanvas');
        } else {
          console.error("لم يتم العثور على معرف الزائر لإنشاء رمز الاستجابة السريعة.");
          generateQRCode("خطأ: معرف الزائر مفقود.", 'rule11-qrcanvas');
        }
      }
      
      updateProgressBar();
    }
  } else {
    // All rules/questions completed, now explicitly call endQuiz
    // This path is taken if the last item in rulesAndQuestions is a question
    // and the user answers it correctly.
    endQuiz(); 
  }
}

function nextPage() {
  currentRuleIndex++;
  // If we've gone past the last rule/question, call endQuiz
  if (currentRuleIndex >= rulesAndQuestions.length) {
    endQuiz();
  } else {
    displayCurrentRuleOrQuestion();
  }
}

function checkAnswer(questionNumber, correctAnswer) {
  const questionPageElement = document.getElementById(`question${questionNumber}`);
  const selectedOption = questionPageElement.querySelector(`input[name="q${questionNumber}"]:checked`);
  const tryAgainSpan = questionPageElement.querySelector(`#try-again-${questionNumber}`);

  if (!selectedOption) {
    tryAgainSpan.textContent = 'يرجى اختيار إجابة.';
    tryAgainSpan.style.display = 'block';
    return;
  }

  if (selectedOption.value === correctAnswer) {
    correctAnswersCount++;
    tryAgainSpan.style.display = 'none';
    nextPage(); // Move to the next rule/question or end quiz
  } else {
    tryAgainSpan.textContent = 'حاول مرة أخرى';
    tryAgainSpan.style.display = 'block';
    // Optional: Clear selection to force re-selection
    selectedOption.checked = false;
  }
}

// MODIFIED: Simplified endQuiz logic
function endQuiz() {
  // Hide the rule/question container
  showPage('rule-section'); 
  if (correctAnswersCount >= 8) { // Assuming 80% pass rate for 10 questions
    showPage('result'); // Always show the result page if passed
    if (currentVisitorId) {
      // Use the full URL for the hosted page
      const fullURL = `${window.location.origin}${window.location.pathname.replace('index.html', '')}display-info.html?id=${currentVisitorId}`;
      generateQRCode(fullURL, 'result-qrcanvas'); // Generate QR on result-qrcanvas
    } else {
      console.error("لم يتم العثور على معرف الزائر لإنشاء رمز الاستجابة السريعة.");
      generateQRCode("خطأ: معرف الزائر مفقود.", 'result-qrcanvas'); // Fallback QR code
    }
  } else {
    showPage('fail'); // Show fail page if not passed
  }
}



// MODIFIED: generateQRCode now targets a specific canvas by ID
function generateQRCode(text, canvasId) {
  const canvas = document.getElementById(canvasId);

  if (!canvas) {
    console.error(`لم يتم العثور على لوحة رسم بالرمز المعرف '${canvasId}' لإنشاء رمز الاستجابة السريعة.`);
    return;
  }

  // Clear previous content on the canvas
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, canvas.width, canvas.height);

  if (window.QRCode) {
    QRCode.toCanvas(canvas, text, { width: 200, height: 200 }, function (error) {
      if (error) {
        console.error("خطأ في إنشاء رمز الاستجابة السريعة:", error);
      } else {
        console.log("تم إنشاء رمز الاستجابة السريعة بنجاح.");
      }
    });
  } else {
    console.error("مكتبة QRCode.js غير محملة.");
  }
}



// MODIFIED: downloadQRCode now targets the visible canvas
function downloadQRCode() {
  // Try to find the visible canvas
  const resultCanvas = document.getElementById("result-qrcanvas");
  const rule11Canvas = document.getElementById("rule11-qrcanvas");
  
  // Check which canvas is in a visible container
  let canvas = null;
  if (resultCanvas && resultCanvas.closest('.container:not(.hidden)')) {
    canvas = resultCanvas;
  } else if (rule11Canvas && rule11Canvas.closest('.container:not(.hidden)')) {
    canvas = rule11Canvas;
  }

  if (canvas) {
    const dataURL = canvas.toDataURL("image/png");
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = `CocaCola_HBC_Visitor_Pass_${currentVisitorId || 'unknown'}.png`; // Include ID in filename
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } else {
    console.error("لم يتم العثور على لوحة رسم مرئية لرمز الاستجابة السريعة لتحميلها.");
  }
}

// Expose functions globally
window.showVisitorForm = showVisitorForm;
window.handleVisitorRegistration = handleVisitorRegistration;
window.registerVisitor = registerVisitor;
window.showInstructions = showInstructions;
window.startRulesQuestions = startRulesQuestions;
window.nextPage = nextPage;
window.checkAnswer = checkAnswer;
window.downloadQRCode = downloadQRCode;
