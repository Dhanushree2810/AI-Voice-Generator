document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const form = document.getElementById('tts-form');
    const textInput = document.getElementById('text-input');
    const languageSelect = document.getElementById('language-select');
    const generateBtn = document.getElementById('generate-btn');
    const downloadBtn = document.getElementById('download-btn');
    const btnContent = document.getElementById('btn-content');
    const loader = document.getElementById('spinner');
    const charCount = document.getElementById('char-count');
    const textError = document.getElementById('text-error');
    
    // Audio elements
    const audioContainer = document.getElementById('audio-player-container');
    const audioElement = document.getElementById('audio-element');
    const audioSource = document.getElementById('audio-source');
    const audioFilename = document.getElementById('audio-filename');
    
    // Error elements
    const globalError = document.getElementById('general-error');
    const errorText = document.getElementById('error-text');
    const closeErrorBtn = document.getElementById('close-error');

    // Create shake animation style
    const style = document.createElement('style');
    style.innerHTML = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
      20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    .shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
    `;
    document.head.appendChild(style);

    // Character counter
    textInput.addEventListener('input', () => {
        const count = textInput.value.length;
        charCount.textContent = count;
        
        // Remove error styling on input
        if (count > 0 && textInput.classList.contains('textarea-error')) {
            textInput.classList.remove('textarea-error');
            textError.style.display = 'none';
        }
    });

    // Close global error
    closeErrorBtn.addEventListener('click', () => {
        globalError.classList.add('hidden');
    });

    function setLoadingState(isLoading) {
        if (isLoading) {
            btnContent.style.opacity = '0';
            loader.classList.remove('hidden');
            generateBtn.disabled = true;
            generateBtn.style.cursor = 'wait';
        } else {
            btnContent.style.opacity = '1';
            loader.classList.add('hidden');
            generateBtn.disabled = false;
            generateBtn.style.cursor = 'pointer';
        }
    }

    function showError(message) {
        errorText.textContent = message;
        globalError.classList.remove('hidden');
    }

    // Handle form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const text = textInput.value.trim();
        const language = languageSelect.value;
        
        // Validation
        if (!text) {
            textInput.classList.add('textarea-error');
            textError.style.display = 'block';
            textInput.focus();
            
            // Add shake animation
            textInput.classList.add('shake');
            setTimeout(() => textInput.classList.remove('shake'), 500);
            return;
        }

        // Hide previous errors/players
        globalError.classList.add('hidden');
        audioContainer.classList.add('hidden');
        downloadBtn.classList.add('hidden');
        
        // Pause audio if currently playing
        audioElement.pause();
        
        // Set loading state
        setLoadingState(true);
        
        try {
            const response = await fetch('/api/convert', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: text,
                    language: language
                })
            });
            
            const data = await response.json();
            
            if (response.ok && data.success) {
                // Success - setup audio player
                audioSource.src = data.audio_url;
                audioElement.load(); // Force reload of the audio element
                audioFilename.textContent = data.filename;
                
                // Show player and download button
                audioContainer.classList.remove('hidden');
                downloadBtn.classList.remove('hidden');
                downloadBtn.href = data.audio_url;
                
                // Play audio automatically
                audioElement.play().catch(err => {
                    console.log('Autoplay prevented by browser:', err);
                });
            } else {
                // API Error
                showError(data.error || 'Failed to generate speech.');
            }
        } catch (error) {
            showError('Network error. Please try again later.');
            console.error('Error:', error);
        } finally {
            setLoadingState(false);
        }
    });
});
