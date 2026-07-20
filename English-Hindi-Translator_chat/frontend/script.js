const API = "http://127.0.0.1:8000";

// Helper to handle JSON requests to backend
async function postJSON(path, body) {
  const response = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Request failed with status ${response.status}`);
  }

  return response;
}

// Function to translate text from English to Hindi
async function translateText() {
  const inputEl = document.getElementById("input");
  const outputEl = document.getElementById("output");
  const translateBtn = document.getElementById("translate-btn");
  const statusIndicator = document.getElementById("status-indicator");

  const text = inputEl.value.trim();
  if (!text) {
    alert("Please enter some English text first.");
    return;
  }

  try {
    // UI Loading State
    translateBtn.disabled = true;
    translateBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Translating...</span>';
    outputEl.placeholder = "Translating text to Hindi...";
    statusIndicator.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Translating...';

    const r = await fetch(API + "/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    if (!r.ok) {
      throw new Error(`Server returned status: ${r.status}`);
    }

    const d = await r.json();
    
    // Set output value
    outputEl.value = d.translation;
    statusIndicator.innerHTML = '<i class="fa-solid fa-check text-success"></i> Translation Complete';

    // Speak automatically
    await speakHindiText(d.translation);

  } catch (error) {
    console.error(error);
    statusIndicator.innerHTML = '<i class="fa-solid fa-circle-exclamation text-danger"></i> Failed';
    alert("Translation Error: " + error.message);
  } finally {
    translateBtn.disabled = false;
    translateBtn.innerHTML = '<span>Translate</span> <i class="fa-solid fa-arrow-right"></i>';
    outputEl.placeholder = "Hindi translation will appear here...";
  }
}

// Main function to stream Hindi audio from server and play it
async function speakHindiText(text) {
  const speakBtn = document.getElementById("speak-hindi-btn");
  const statusIndicator = document.getElementById("status-indicator");

  if (!text || !text.trim()) return;

  try {
    // UI Playing State
    speakBtn.disabled = true;
    speakBtn.classList.add("speaking");
    speakBtn.innerHTML = '<i class="fa-solid fa-circle-play fa-spin"></i> <span>Playing...</span>';
    statusIndicator.innerHTML = '<i class="fa-solid fa-volume-high fa-beat"></i> Speaking Hindi...';

    const response = await postJSON("/speak", { text });
    const blob = await response.blob();
    
    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);

    audio.onended = () => {
      resetSpeakHindiBtn();
      statusIndicator.innerHTML = 'Ready';
    };

    audio.onerror = () => {
      resetSpeakHindiBtn();
      statusIndicator.innerHTML = 'Ready';
      alert("Error playing Hindi speech audio.");
    };

    await audio.play();

  } catch (error) {
    console.error(error);
    resetSpeakHindiBtn();
    statusIndicator.innerHTML = 'Ready';
    alert("Speech Error: " + error.message);
  }
}

// Helper to reset the Speak Hindi button
function resetSpeakHindiBtn() {
  const speakBtn = document.getElementById("speak-hindi-btn");
  speakBtn.disabled = false;
  speakBtn.classList.remove("speaking");
  speakBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i> <span>Speak Hindi</span>';
}

// Trigger manual speak
async function manualSpeakHindi() {
  const text = document.getElementById("output").value.trim();
  if (!text) {
    alert("Please translate something first.");
    return;
  }
  await speakHindiText(text);
}

// Voice input recognition for English
function startSpeech() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    alert("Speech Recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge.");
    return;
  }

  const rec = new SR();
  rec.lang = "en-US";
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  const speakBtn = document.getElementById("speak-btn");
  const statusIndicator = document.getElementById("status-indicator");

  speakBtn.classList.add("listening");
  speakBtn.disabled = true;
  speakBtn.innerHTML = '<i class="fa-solid fa-circle-dot fa-fade"></i> <span>Listening...</span>';
  statusIndicator.innerHTML = 'Listening to English voice input...';

  rec.onresult = async (e) => {
    const transcript = e.results[0][0].transcript;
    document.getElementById("input").value = transcript;
    updateCharCount();
    await translateText();
  };

  rec.onerror = (e) => {
    console.error(e);
    if (e.error === "no-speech") {
      alert("Voice Input Error: No speech was detected. Make sure your microphone is plugged in, not muted, and speak immediately after clicking the button.");
    } else if (e.error === "not-allowed") {
      alert("Voice Input Error: Microphone permission denied. Please allow microphone access in your browser settings (usually a lock/mic icon in the address bar).");
    } else {
      alert("Voice Input Error: " + e.error);
    }
    resetSpeakBtn();
    statusIndicator.innerHTML = 'Ready';
  };

  rec.onend = () => {
    resetSpeakBtn();
  };

  rec.start();
}

// Helper to reset the Speak button
function resetSpeakBtn() {
  const speakBtn = document.getElementById("speak-btn");
  speakBtn.classList.remove("listening");
  speakBtn.disabled = false;
  speakBtn.innerHTML = '<i class="fa-solid fa-microphone"></i> <span>Speak</span>';
}

// Update input textarea character count
function updateCharCount() {
  const text = document.getElementById("input").value;
  document.getElementById("char-count").innerText = `${text.length} / 5000`;
}

// Clear all inputs
function clearInput() {
  document.getElementById("input").value = "";
  document.getElementById("output").value = "";
  updateCharCount();
  document.getElementById("status-indicator").innerHTML = "Ready";
}

// Copy translated text to clipboard
function copyTranslation() {
  const text = document.getElementById("output").value;
  if (!text) return;
  navigator.clipboard.writeText(text);
  
  const copyBtn = document.getElementById("copy-btn");
  copyBtn.innerHTML = '<i class="fa-solid fa-check" style="color: #10b981;"></i>';
  setTimeout(() => {
    copyBtn.innerHTML = '<i class="fa-solid fa-copy"></i>';
  }, 2000);
}
