const API_URL = 'http://127.0.0.1:5000/api/chat';
let currentStringValues = {};
let currentLang = 'en';

const STRINGS = {
    en: {
        headerTitle: "Welfare Assistant",
        headerSubtitle: "Ask about government schemes",
        inputPlaceholder: "Type your query here (e.g. 'I am a farmer')",
        welcomeMsg: "Hello! How can I help you today? You can ask me about various government schemes. For example: 'What schemes are available for farmers?'",
        fallbackError: "Sorry, I couldn't connect to the server. Please ensure the backend is running.",
        eligibilityStr: "Eligibility",
        benefitsStr: "Benefits"
    },
    ta: {
        headerTitle: "நலத்திட்ட உதவியாளர்",
        headerSubtitle: "அரசு திட்டங்கள் பற்றி கேட்கலாம்",
        inputPlaceholder: "உங்கள் கேள்வியை இங்கு தட்டச்சு செய்யவும் (எ.கா. 'நான் ஒரு விவசாயி')",
        welcomeMsg: "வணக்கம்! நான் உங்களுக்கு எப்படி உதவ முடியும்? நீங்கள் பல்வேறு அரசு திட்டங்களைப் பற்றி என்னிடம் கேட்கலாம். எடுத்துக்காட்டாக: 'விவசாயிகளுக்கு என்ன திட்டங்கள் உள்ளன?'",
        fallbackError: "மன்னிக்கவும், சேவையகத்துடன் இணைக்க முடியவில்லை. பின்தள சேவையகம் (backend) இயங்குகிறதா என சரிபார்க்கவும்.",
        eligibilityStr: "தகுதிகள்",
        benefitsStr: "நன்மைகள்"
    }
}

// UI State Management
function selectLanguage(lang) {
    currentLang = lang;
    currentStringValues = STRINGS[lang];
    
    // Update Chat UI Strings
    document.getElementById('header-title').textContent = currentStringValues.headerTitle;
    document.getElementById('header-subtitle').textContent = currentStringValues.headerSubtitle;
    document.getElementById('user-input').placeholder = currentStringValues.inputPlaceholder;

    // Switch Screens
    document.getElementById('language-screen').classList.remove('active');
    document.getElementById('chat-screen').classList.add('active');

    // Show initial welcome message
    document.getElementById('chat-history').innerHTML = ''; // Clear history
    addMessageToChat(currentStringValues.welcomeMsg, 'bot');
}

function resetApp() {
    document.getElementById('chat-screen').classList.remove('active');
    document.getElementById('language-screen').classList.add('active');
}

// Chat Logic
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

async function sendMessage() {
    const inputEl = document.getElementById('user-input');
    const message = inputEl.value.trim();
    if (!message) return;

    // Display user message
    addMessageToChat(message, 'user');
    inputEl.value = '';
    
    // Show typing indicator
    const typingId = showTypingIndicator();

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: message, language: currentLang })
        });
        
        if (!response.ok) throw new Error("Network response was not ok");
        
        const data = await response.json();
        removeTypingIndicator(typingId);
        
        // Display Bot Reply
        addMessageToChat(data.reply, 'bot');
        
        // Render Scheme Card if provided
        if (data.scheme) {
            renderSchemeCard(data.scheme);
        }

    } catch (error) {
        console.error("Error:", error);
        removeTypingIndicator(typingId);
        addMessageToChat(currentStringValues.fallbackError, 'bot');
    }
}

function addMessageToChat(text, sender) {
    const history = document.getElementById('chat-history');
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;
    
    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    bubble.textContent = text;
    
    msgDiv.appendChild(bubble);
    history.appendChild(msgDiv);
    scrollToBottom();
}

function renderSchemeCard(schemeData) {
    const history = document.getElementById('chat-history');
    const template = document.getElementById('scheme-card-template');
    const clone = template.content.cloneNode(true);
    
    const lang = currentLang; // en or ta
    
    // Populate Data
    clone.querySelector('.scheme-category').textContent = schemeData.category || "General";
    clone.querySelector('.scheme-title').textContent = schemeData.name[lang];
    clone.querySelector('.scheme-desc').textContent = schemeData.description[lang];
    
    // Update labels based on language
    const detailsLabels = clone.querySelectorAll('.detail-item strong');
    detailsLabels[0].textContent = currentStringValues.eligibilityStr;
    detailsLabels[1].textContent = currentStringValues.benefitsStr;

    clone.querySelector('.scheme-eligibility').textContent = schemeData.eligibility[lang];
    clone.querySelector('.scheme-benefits').textContent = schemeData.benefits[lang];
    
    // Wrap in message container to align like a bot message
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message bot';
    msgDiv.appendChild(clone);
    
    history.appendChild(msgDiv);
    scrollToBottom();
}

function showTypingIndicator() {
    const history = document.getElementById('chat-history');
    const msgDiv = document.createElement('div');
    const id = 'typing-' + Date.now();
    msgDiv.id = id;
    msgDiv.className = 'message bot';
    
    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble typing-indicator';
    bubble.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';
    
    msgDiv.appendChild(bubble);
    history.appendChild(msgDiv);
    scrollToBottom();
    return id;
}

function removeTypingIndicator(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function scrollToBottom() {
    const history = document.getElementById('chat-history');
    history.scrollTop = history.scrollHeight;
}
