const API_KEY = "TERI_API_KEY_YAHA_DAAL";
const urlInput = document.getElementById("urlInput");
const resultDiv = document.getElementById("result");
const checkBtn = document.getElementById("checkBtn");

// Ye function result dikhane aur color set karne ke liye hai
function showResult(message, type) {
    resultDiv.innerText = message;
    resultDiv.className = `show result-${type}`;
    // type = "safe", "danger", "warning", "loading"
}

async function checkURL() {
    const url = urlInput.value.trim();

    // Step 1: Input khali hai kya check karo
    if (url === "") {
        showResult("⚠️ Bhai pehle URL to daal", "warning");
        return;
    }

    // Button disable karo aur Loading dikhao
    checkBtn.disabled = true;
    showResult("Checking... Google se puch rahe hain", "loading");

    // Step 2: Basic Heuristic Checks - Khud ke rules
    if (url.includes("@")) {
        showResult("❌ DANGER: URL me @ hai. 99% Phishing link hai. Mat kholiyo.", "danger");
        checkBtn.disabled = false;
        return;
    }

    if (url.match(/^http:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/)) {
        showResult("❌ DANGER: IP address wala link hai. Bank kabhi aisa link nahi bhejta.", "danger");
        checkBtn.disabled = false;
        return;
    }

    if (url.includes("paytm-") || url.includes("sbi-kyc") || url.includes("secure-update")) {
        showResult("⚠️ SUSPICIOUS: Brand name ke saath '-' ya 'kyc' joda hai. Fake ho sakta hai.", "warning");
        checkBtn.disabled = false;
        return;
    }

    // Step 3: Google Safe Browsing API Call
    try {
        const body = {
            client: { clientId: "url-detector", clientVersion: "1.0" },
            threatInfo: {
                threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"],
                platformTypes: ["ANY_PLATFORM"],
                threatEntryTypes: ["URL"],
                threatEntries: [{ url: url }]
            }
        };

        const response = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${API_KEY}`, {
            method: "POST",
            body: JSON.stringify(body)
        });

        const data = await response.json();

        if (data.matches && data.matches.length > 0) {
            const threat = data.matches[0].threatType;
            showResult(`❌ DANGER: Google ne isko ${threat} list me daala hai. Bilkul mat kholo.`, "danger");
        } else {
            showResult("✅ SAFE: Google ki blacklist me nahi hai aur basic check bhi pass. Fir bhi dhyan se.", "safe");
        }

    } catch (error) {
        showResult("⚠️ ERROR: API se connect nahi ho paaya. Net check kar ya API key sahi daal.", "warning");
        console.error(error);
    } finally {
        // Button wapas enable kar do
        checkBtn.disabled = false;
    }
}

// Enter dabane pe bhi chal jaye
urlInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        checkURL();
    }
});