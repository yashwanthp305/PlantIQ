let stream = null;

// ================= 1. SEARCH FILTERING =================
function filterContent() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    // Adjust these classes to match the cards you want to hide/show
    const cards = document.querySelectorAll('.stat-card, .market-row, .chart-card');
    
    cards.forEach(card => {
        const text = card.innerText.toLowerCase();
        card.style.display = text.includes(query) ? "" : "none";
    });
}

// ================= 2. VOICE-TO-TEXT (Translator) =================
function startVoiceSearch() {
    const searchInput = document.getElementById('searchInput');
    const micBtn = document.getElementById('micBtn');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice features require Chrome or Edge.");
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN'; // Sets it for Indian accent recognition

    recognition.onstart = () => {
        micBtn.style.color = "#d93025"; // Turns the mic RED so you know it's listening
        console.log("Listening...");
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        searchInput.value = transcript; // "Translates" your voice to the input box
        filterContent(); // Automatically runs the search
    };

    recognition.onend = () => {
        micBtn.style.color = ""; // Turns back to gray
    };

    recognition.onerror = (err) => {
        console.error("Mic error:", err.error);
        micBtn.style.color = "";
    };

    recognition.start();
}

// ================= 3. CAMERA & PREDICTION =================
async function openCamera() {
    const container = document.getElementById('camera-container');
    container.style.display = 'block';
    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        document.getElementById('video').srcObject = stream;
    } catch (err) {
        alert("Camera access denied.");
        container.style.display = 'none';
    }
}

async function captureAndPredict() {
    const video = document.getElementById('video');
    const resultDiv = document.getElementById('prediction-result');
    const canvas = document.createElement('canvas');
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    
    const imageData = canvas.toDataURL('image/jpeg');
    resultDiv.innerHTML = "Analyzing leaf...";

    try {
        const res = await fetch("/predict-disease", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: imageData })
        });
        const data = await res.json();
        resultDiv.innerHTML = `Diagnosis: ${data.disease}`;
    } catch (e) {
        resultDiv.innerHTML = "Server error.";
    }
}

function closeCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }
    document.getElementById('camera-container').style.display = 'none';
}
let chemStream = null;

// ================= CHEMICAL DOCTOR MODULE =================

async function openChemScanner() {
    const overlay = document.getElementById('chemOverlay');
    overlay.style.display = 'flex';
    try {
        // Specifically requests the back camera for scanning labels
        chemStream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: "environment" } 
        });
        document.getElementById('chemVideo').srcObject = chemStream;
    } catch (err) {
        alert("Camera access denied. Please enable camera to scan labels.");
        overlay.style.display = 'none';
    }
}

function closeChemScanner() {
    if (chemStream) {
        chemStream.getTracks().forEach(track => track.stop());
    }
    document.getElementById('chemOverlay').style.display = 'none';
}

async function processChemical(btn) {
    if (!btn) return;
    
    const acresInput = document.getElementById('farmSize').value;
    const acres = acresInput ? parseFloat(acresInput) : 1;
    
    // UI Feedback: Show the farmer the AI is working
    const originalText = btn.innerText;
    btn.innerText = "Analyzing Label...";
    btn.disabled = true;

    try {
        const response = await fetch('/api/analyze-chemical', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ 
                image: "captured_frame_data", // Placeholder for OCR data
                acres: acres 
            })
        });
        
        if (!response.ok) throw new Error('Server Unreachable');
        const data = await response.json();
        
        // Update the Dashboard Card
        document.getElementById('chem-placeholder').style.display = 'none';
        const resultsBox = document.getElementById('chem-results');
        resultsBox.style.display = 'block';
        
        document.getElementById('res-name').innerText = data.name;
        document.getElementById('res-dosage').innerText = `Total Safe Limit: ${data.total_dosage}`;
        document.getElementById('res-effects').innerText = data.effects;
        
        // Update Risk Colors
        const badge = document.getElementById('risk-lvl');
        badge.innerText = data.risk;
        badge.style.background = data.color;
        document.getElementById('chem-status-card').style.borderColor = data.color;
        
        // Set Alternatives
        let altHtml = "<div style='margin-top:10px;'><strong>Safe Alternatives:</strong><br>";
        data.alternatives.forEach(alt => altHtml += `• ${alt} `);
        altHtml += "</div>";
        document.getElementById('res-alt').innerHTML = altHtml;

        if(data.avoid) {
            setTimeout(() => alert("⚠️ TOXICITY ALERT: This chemical is harmful. Please use the suggested alternatives."), 300);
        }

    } catch (error) {
        console.error("Chemical Error:", error);
        alert("Could not connect to Chemical AI. Check if app.py is running.");
    } finally {
        btn.innerText = originalText;
        btn.disabled = false;
        closeChemScanner();
    }
}

async function processChemical(btn) {
    const acresInput = document.getElementById('farmSize').value;
    const acres = acresInput ? parseFloat(acresInput) : 1;
    
    // UI Feedback
    const originalText = btn.innerText;
    btn.innerText = "Connecting to AI...";
    btn.disabled = true;

    try {
        // Correcting the API call to match Flask backend
        const response = await fetch('/api/analyze-chemical', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ image: "captured_frame_data", acres: acres })
        });
        
        if (!response.ok) throw new Error('Flask Server Unreachable');
        
        const data = await response.json();
        
        // Success: Map Data to UI
        document.getElementById('chem-placeholder').style.display = 'none';
        document.getElementById('chem-results').style.display = 'block';
        document.getElementById('res-name').innerText = data.name;
        document.getElementById('res-dosage').innerText = `Total Safe Limit: ${data.total_dosage}`;
        document.getElementById('res-effects').innerText = data.effects;
        
        // Update Risk Badge
        const badge = document.getElementById('risk-lvl');
        badge.innerText = data.risk;
        badge.style.background = data.color;
        
        closeChemScanner(); // Automatically close scanner on success
    } catch (error) {
        console.error("Critical Error:", error);
        alert("AI Connection Error: Check if app.py is running and route '/api/analyze-chemical' is defined.");
    } finally {
        btn.innerText = originalText;
        btn.disabled = false;
    }
}


// ================= AUCTION & MARKET MODULE =================

let buyerApproved = false; // State for Admin Permission
let currentLang = 'en';

const auctionTranslations = {
    en: {
        bidBtn: "Increase Bid +₹",
        reqBtn: "Request Permission to Bid",
        highest: "Highest Bidder",
        lockedMsg: "Admin Approval Required"
    },
    hi: {
        bidBtn: "बोली बढ़ाएं +₹",
        reqBtn: "अनुಮತಿ ಕೇಳಿ",
        highest: "उच्चतम बोली",
        lockedMsg: "व्यवस्थापक स्वीकृति आवश्यक है"
    },
    kn: {
        bidBtn: "ಬಿಡ್ ಹೆಚ್ಚಿಸಿ +₹",
        reqBtn: "ಅನುಮತಿ ಕೇಳಿ",
        highest: "ಹೆಚ್ಚಿನ ಬಿಡ್",
        lockedMsg: "ಅಡ್ಮಿನ್ ಅನುಮತಿ ಅಗತ್ಯವಿದೆ"
    }
};

// Initial Data for the Auction
let auctionItems = [
    { id: 101, name: "Tomato", current: 1450, bidder: "Reliance", qty: "100 KGS" },
    { id: 102, name: "Mango", current: 4800, bidder: "Export Co", qty: "500 KGS" }
];

function placeBid(id) {
    if (!buyerApproved) {
        alert("Action Denied: You need Admin Permission to bid.");
        return;
    }

    const item = auctionItems.find(i => i.id === id);
    item.current += 50;
    item.bidder = "You (User ID: NEC0923019)"; // Using your university token as ID

    // Update UI
    const priceElement = document.querySelector(`#price-box-${id} .current-bid`);
    const bidderElement = document.getElementById(`bidder-${id}`);
    
    if (priceElement) {
        priceElement.innerText = `₹${item.current.toLocaleString()}`;
        priceElement.parentElement.classList.add('animate__animated', 'animate__pulse');
        setTimeout(() => priceElement.parentElement.classList.remove('animate__animated', 'animate__pulse'), 500);
    }
    if (bidderElement) bidderElement.innerText = item.bidder;
}

function toggleAdminPermission() {
    buyerApproved = !buyerApproved;
    // Notify the user of the change
    const status = buyerApproved ? "GRANTED" : "LOCKED";
    console.log(`Admin Status: ${status}`);
    
    // Refresh the auction grid to show/hide bid buttons
    if (typeof renderAuctions === "function") renderAuctions();
}


// This function now "talks" to your Python server
async function placeBidDynamic(itemId, currentPrice) {
    try {
        const response = await fetch('/api/auction/bid', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                id: itemId, 
                current_price: currentPrice,
                token: "NEC0923019" // Your student token
            })
        });

        const result = await response.json();

        if (response.status === 403) {
            // This happens if Admin hasn't clicked "Approve"
            showLockedAnimation(itemId);
            alert(result.message);
        } else {
            // Success! Update the UI dynamically
            updatePriceUI(itemId, result.new_price);
        }
    } catch (error) {
        console.error("Connection failed:", error);
    }
}

// High-end animation for "Locked" state
function showLockedAnimation(id) {
    const card = document.getElementById(`card-${id}`);
    card.classList.add('animate__animated', 'animate__headShake');
    setTimeout(() => card.classList.remove('animate__animated', 'animate__headShake'), 500);
}
// ================= EXISTING FEATURES (Search & Voice) =================
function filterContent() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        const text = card.innerText.toLowerCase();
        card.style.display = text.includes(query) ? "" : "none";
    });
}