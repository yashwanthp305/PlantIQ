async function changeLanguage(lang) {
    // Fetch translated text from your backend API
    const response = await fetch(`/api/translate?lang=${lang}`);
    const data = await response.json();

    // Update every element that has a 'data-key' attribute
    document.querySelectorAll('[data-key]').forEach(el => {
        const key = el.getAttribute('data-key');
        if (data[key]) el.innerText = data[key];
    });
}
async function changeLanguage(lang) {
    try {
        // This calls the Python function we will create in Step 4
        const response = await fetch(`/api/translate?lang=${lang}`);
        const translations = await response.json();

        // This finds every HTML tag with 'data-key' and changes its text
        document.querySelectorAll('[data-key]').forEach(element => {
            const key = element.getAttribute('data-key');
            if (translations[key]) {
                element.innerText = translations[key];
            }
        });
        
        // Save the choice so the language stays when you refresh
        localStorage.setItem('selectedLang', lang);
    } catch (error) {
        console.error("Translation failed:", error);
    }
}

// Automatically load the saved language when the page opens
document.addEventListener('DOMContentLoaded', () => {
    const savedLang = localStorage.getItem('selectedLang') || 'en';
    changeLanguage(savedLang);
});