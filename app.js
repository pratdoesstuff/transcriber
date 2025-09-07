// Transcribe App JavaScript

class TranscribeApp {
    constructor() {
        this.currentTranscript = '';
        this.currentSummary = '';
        this.currentMeta = '';
        this.isProcessing = false;
        
        // Sample transcripts based on platform
        this.sampleTranscripts = {
            youtube_educational: "Welcome back to our channel! Today we're diving deep into the fascinating world of quantum physics. Now, I know what you're thinking - quantum physics sounds incredibly complex, and honestly, it can be. But I'm here to break it down in a way that actually makes sense. Let's start with the basics. Quantum physics is essentially the study of matter and energy at the smallest scales - we're talking about atoms and subatomic particles. At this level, things behave very differently than what we observe in our everyday world. One of the most mind-bending concepts is quantum superposition. This means that particles can exist in multiple states simultaneously until they're observed. It's like Schrödinger's famous cat thought experiment - the cat is both alive and dead until you open the box to check. Another fascinating principle is quantum entanglement, where particles become connected in such a way that measuring one instantly affects the other, regardless of the distance between them. Einstein famously called this 'spooky action at a distance' because he was uncomfortable with the implications. But experiments have repeatedly confirmed that quantum entanglement is real and plays a crucial role in quantum computing and quantum communication technologies that are being developed today.",
            
            youtube_entertainment: "What's up everyone! Welcome back to my channel. If you're new here, make sure to hit that subscribe button and ring the notification bell. Today's video is going to be absolutely wild - we're attempting the 24-hour challenge in a haunted house, and let me tell you, I'm already terrified just thinking about it. My friends Jake and Sarah are here with me, and we've got cameras set up everywhere to capture every single scary moment. The rules are simple: we have to stay in this house for a full 24 hours, no leaving, no backing out. We brought some snacks and sleeping bags, but honestly, I don't think any of us are going to get much sleep tonight. The house has a pretty dark history - it was built in 1892 and there have been multiple reports of paranormal activity over the years. Local legends say that the original owner never really left the property. We've already experienced some weird stuff just in the first hour - doors creaking, cold spots, and Jake swears he saw a shadow move across the upstairs window. This is either going to be the best content we've ever created or we're going to be running out of here screaming. Either way, you're in for a treat!",
            
            tiktok_trend: "OK so this hack literally changed my life and I need to share it with everyone! You know how your phone charger always gets tangled? Well, here's what you do - take a toilet paper roll, right? And you wrap your charger around it like this, then you slide it into the roll. Game changer! No more tangled cables ever again. Like if this helped you and follow for more life hacks that will blow your mind! Also, pro tip - you can use paper towel rolls for longer cables like laptop chargers. I've been doing this for months now and my cable drawer actually looks organized for once. My mom saw this and now she's doing it with all her cables too. It's such a simple solution but it works so well. Trust me, once you try this you'll never go back to just throwing your cables in a drawer. #lifehack #organize #phonehacks #cabletips #organization",
            
            instagram_lifestyle: "Good morning beautiful souls! Starting my day with this incredible sunrise yoga session on the beach. There's something so magical about connecting with nature first thing in the morning. I've been practicing this routine for about three months now and the mental clarity it brings is just unmatched. Today I'm wearing my favorite sustainable activewear from @ecobrand - use my code WELLNESS20 for 20% off your order. Remember, self-care isn't selfish, it's necessary. What does your morning routine look like? Drop it in the comments below! The ocean breeze, the sound of the waves, the warmth of the sun - it all combines to create this perfect moment of peace. I used to be someone who would check my phone first thing when I woke up, but now I prioritize this time for myself and it's completely transformed how I approach each day. I feel more grounded, more present, and more grateful for all the beautiful things in my life. Sending you all love and light today.",
            
            instagram_business: "Hey entrepreneurs! Quick behind-the-scenes of our product development process. We've been working on this new skincare line for over eight months, and I'm finally ready to share some sneak peeks with you. The research phase alone took us four months - we tested over 50 different ingredient combinations to get the perfect formula. Our goal was to create something that's not only effective but also completely clean and sustainable. Every ingredient is ethically sourced and the packaging is 100% recyclable. We partnered with local suppliers and women-owned businesses wherever possible because supporting other female entrepreneurs is so important to me. The testing phase was intense - we had focus groups, dermatologist reviews, and extensive safety testing. Pre-orders start next week and I'm honestly so nervous but also incredibly excited to share this labor of love with all of you. This has been my dream for years and seeing it finally come to life is surreal. Link in bio to join the waitlist and be the first to know when we launch!"
        };
        
        this.statusMessages = [
            "Analyzing links...",
            "Tuning in to audio stream...", 
            "Decoding speech...",
            "Enhancing accuracy...",
            "Processing audio segments...",
            "Optimizing transcript quality...",
            "Finalizing results...",
            "Ready!"
        ];
        
        this.urlPatterns = {
            youtube_video: [/youtube\.com\/watch\?v=/, /youtu\.be\//, /m\.youtube\.com\/watch\?v=/],
            youtube_playlist: [/youtube\.com\/playlist\?list=/, /youtube\.com\/watch\?v=.*&list=/],
            youtube_channel: [/youtube\.com\/channel\//, /youtube\.com\/c\//, /youtube\.com\/@/, /youtube\.com\/user\//],
            tiktok: [/tiktok\.com\/@/, /vm\.tiktok\.com\//, /www\.tiktok\.com\/@/],
            instagram: [/instagram\.com\/reel\//, /instagram\.com\/p\//, /www\.instagram\.com\/reel\//, /www\.instagram\.com\/p\//]
        };

        // Initialize after DOM is ready
        this.init();
    }

    init() {
        console.log('Initializing TranscribeApp...');
        this.bindEvents();
        this.loadConfiguration();
        this.setupTextareaAutoResize();
        
        // Focus on input when page loads
        const urlInput = document.getElementById('urlInput');
        if (urlInput) {
            urlInput.focus();
            console.log('URL input focused');
        } else {
            console.error('URL input not found');
        }
    }

    bindEvents() {
        const urlInput = document.getElementById('urlInput');
        const transcribeBtn = document.getElementById('transcribeBtn');
        const copySummaryBtn = document.getElementById('copySummaryBtn');
        const copyFullBtn = document.getElementById('copyFullBtn');
        const saveTxtBtn = document.getElementById('saveTxtBtn');
        const savePdfBtn = document.getElementById('savePdfBtn');
        
        const workerUrl = document.getElementById('workerUrl');
        const igSessionId = document.getElementById('igSessionId');
        const igUserId = document.getElementById('igUserId');

        // Check if elements exist
        console.log('Elements found:', {
            urlInput: !!urlInput,
            transcribeBtn: !!transcribeBtn,
            copySummaryBtn: !!copySummaryBtn,
            copyFullBtn: !!copyFullBtn
        });

        if (transcribeBtn) {
            transcribeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Transcribe button clicked');
                this.handleTranscribe();
            });
        }

        if (copySummaryBtn) {
            copySummaryBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.copyToClipboard('summary');
            });
        }

        if (copyFullBtn) {
            copyFullBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.copyToClipboard('full');
            });
        }

        if (saveTxtBtn) {
            saveTxtBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.saveFile('txt');
            });
        }

        if (savePdfBtn) {
            savePdfBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.saveFile('pdf');
            });
        }
        
        // Configuration inputs
        if (workerUrl) {
            workerUrl.addEventListener('change', () => this.saveConfiguration());
        }
        if (igSessionId) {
            igSessionId.addEventListener('change', () => this.saveConfiguration());
        }
        if (igUserId) {
            igUserId.addEventListener('change', () => this.saveConfiguration());
        }
        
        // Enter key to transcribe
        if (urlInput) {
            urlInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey && !this.isProcessing) {
                    e.preventDefault();
                    this.handleTranscribe();
                }
            });

            // Test input functionality
            urlInput.addEventListener('input', (e) => {
                console.log('Input changed:', e.target.value);
                this.autoResizeTextarea(e.target);
            });
        }
    }

    setupTextareaAutoResize() {
        const textarea = document.getElementById('urlInput');
        
        if (textarea) {
            // Initial resize
            this.autoResizeTextarea(textarea);
        }
    }

    autoResizeTextarea(textarea) {
        if (!textarea) return;
        
        textarea.style.height = 'auto';
        const newHeight = Math.max(48, Math.min(textarea.scrollHeight, 200));
        textarea.style.height = newHeight + 'px';
    }

    detectUrlType(url) {
        url = url.toLowerCase().trim();
        
        for (const [type, patterns] of Object.entries(this.urlPatterns)) {
            for (const pattern of patterns) {
                if (pattern.test(url)) {
                    return type;
                }
            }
        }
        
        return 'unknown';
    }

    parseUrls(input) {
        const urls = input.split(/[\n,]/).map(url => url.trim()).filter(url => url.length > 0);
        const parsed = [];
        
        for (const url of urls) {
            const type = this.detectUrlType(url);
            if (type !== 'unknown') {
                parsed.push({ url, type });
            }
        }
        
        return parsed;
    }

    async handleTranscribe() {
        if (this.isProcessing) {
            console.log('Already processing, ignoring click');
            return;
        }
        
        console.log('Starting transcription process...');
        
        const urlInput = document.getElementById('urlInput');
        if (!urlInput) {
            console.error('URL input not found');
            return;
        }
        
        const input = urlInput.value.trim();
        console.log('Input value:', input);
        
        if (!input) {
            this.showError('Please enter at least one URL');
            return;
        }
        
        const parsedUrls = this.parseUrls(input);
        console.log('Parsed URLs:', parsedUrls);
        
        if (parsedUrls.length === 0) {
            this.showError('No valid URLs detected. Please check your links and try again.');
            return;
        }
        
        this.isProcessing = true;
        this.showStatus();
        this.hideResults();
        
        try {
            await this.processUrls(parsedUrls);
        } catch (error) {
            console.error('Processing error:', error);
            this.showError('An error occurred while processing. Please try again.');
        } finally {
            this.isProcessing = false;
            this.hideStatus();
        }
    }

    async processUrls(parsedUrls) {
        const transcribeBtn = document.getElementById('transcribeBtn');
        if (transcribeBtn) {
            transcribeBtn.disabled = true;
            transcribeBtn.textContent = 'Processing...';
            transcribeBtn.classList.add('loading');
        }
        
        console.log('Showing status messages...');
        
        // Show status messages with realistic timing
        await this.showStatusMessages();
        
        console.log('Generating transcript...');
        
        // Generate transcript based on URL types
        const result = this.generateTranscript(parsedUrls);
        this.currentTranscript = result.full;
        this.currentSummary = result.summary;
        this.currentMeta = result.meta;
        
        console.log('Showing results...');
        
        // Show results
        this.showResults();
        
        if (transcribeBtn) {
            transcribeBtn.disabled = false;
            transcribeBtn.textContent = 'Transcribe';
            transcribeBtn.classList.remove('loading');
        }
    }

    async showStatusMessages() {
        const statusMessages = document.getElementById('statusMessages');
        if (!statusMessages) {
            console.error('Status messages element not found');
            return;
        }
        
        for (let i = 0; i < this.statusMessages.length; i++) {
            const message = this.statusMessages[i];
            console.log('Showing status:', message);
            
            // Clear previous messages and show current
            statusMessages.innerHTML = '';
            
            const messageEl = document.createElement('div');
            messageEl.className = 'status-message';
            messageEl.textContent = message;
            statusMessages.appendChild(messageEl);
            
            // Trigger animation
            setTimeout(() => {
                messageEl.classList.add('active');
            }, 50);
            
            // Wait before showing next message
            const delay = i === this.statusMessages.length - 1 ? 500 : 800 + Math.random() * 400;
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }

    generateTranscript(parsedUrls) {
        let transcript = '';
        let platform = '';
        let contentType = '';
        
        console.log('Generating transcript for:', parsedUrls);
        
        // Determine primary content type
        if (parsedUrls.length === 1) {
            const url = parsedUrls[0];
            platform = this.getPlatformName(url.type);
            contentType = this.getContentTypeName(url.type);
            
            // Select appropriate transcript
            if (url.type.includes('youtube')) {
                transcript = Math.random() > 0.5 ? 
                    this.sampleTranscripts.youtube_educational : 
                    this.sampleTranscripts.youtube_entertainment;
            } else if (url.type.includes('tiktok')) {
                transcript = this.sampleTranscripts.tiktok_trend;
            } else if (url.type.includes('instagram')) {
                transcript = Math.random() > 0.5 ? 
                    this.sampleTranscripts.instagram_lifestyle : 
                    this.sampleTranscripts.instagram_business;
            }
        } else {
            // Multiple URLs - create combined transcript
            platform = 'Mixed platforms';
            contentType = `${parsedUrls.length} videos`;
            
            const transcripts = parsedUrls.map(url => {
                if (url.type.includes('youtube')) {
                    return Math.random() > 0.5 ? 
                        this.sampleTranscripts.youtube_educational.substring(0, 200) + '...' : 
                        this.sampleTranscripts.youtube_entertainment.substring(0, 200) + '...';
                } else if (url.type.includes('tiktok')) {
                    return this.sampleTranscripts.tiktok_trend.substring(0, 150) + '...';
                } else if (url.type.includes('instagram')) {
                    return Math.random() > 0.5 ? 
                        this.sampleTranscripts.instagram_lifestyle.substring(0, 150) + '...' : 
                        this.sampleTranscripts.instagram_business.substring(0, 150) + '...';
                }
            });
            
            transcript = transcripts.join('\n\n---\n\n');
        }
        
        const wordCount = transcript.split(/\s+/).length;
        const summary = transcript.substring(0, 300) + (transcript.length > 300 ? '...' : '');
        
        return {
            full: transcript,
            summary: summary,
            meta: `${platform} • ${contentType} • ${wordCount} words`
        };
    }

    getPlatformName(type) {
        if (type.includes('youtube')) return 'YouTube';
        if (type.includes('tiktok')) return 'TikTok';
        if (type.includes('instagram')) return 'Instagram';
        return 'Unknown platform';
    }

    getContentTypeName(type) {
        if (type.includes('playlist')) return 'Playlist';
        if (type.includes('channel')) return 'Channel';
        return 'Video';
    }

    showStatus() {
        const statusSection = document.getElementById('statusSection');
        if (statusSection) {
            statusSection.classList.remove('hidden');
            console.log('Status section shown');
        }
    }

    hideStatus() {
        const statusSection = document.getElementById('statusSection');
        if (statusSection) {
            statusSection.classList.add('hidden');
            console.log('Status section hidden');
        }
    }

    showResults() {
        const resultsSection = document.getElementById('resultsSection');
        const transcriptPreview = document.getElementById('transcriptPreview');
        const resultsMeta = document.getElementById('resultsMeta');
        
        if (transcriptPreview) {
            transcriptPreview.textContent = this.currentSummary;
        }
        
        if (resultsMeta) {
            resultsMeta.textContent = this.currentMeta;
        }
        
        if (resultsSection) {
            resultsSection.classList.remove('hidden');
            resultsSection.classList.add('fade-in');
            console.log('Results section shown');
        }
    }

    hideResults() {
        const resultsSection = document.getElementById('resultsSection');
        if (resultsSection) {
            resultsSection.classList.add('hidden');
            resultsSection.classList.remove('fade-in');
        }
    }

    async copyToClipboard(type) {
        const text = type === 'summary' ? this.currentSummary : this.currentTranscript;
        const button = type === 'summary' ? 
            document.getElementById('copySummaryBtn') : 
            document.getElementById('copyFullBtn');
        
        console.log(`Copying ${type} to clipboard:`, text.substring(0, 50) + '...');
        
        try {
            await navigator.clipboard.writeText(text);
            this.showCopyFeedback(button);
            console.log('Copy successful');
        } catch (err) {
            console.log('Clipboard API failed, using fallback');
            // Fallback for older browsers
            this.fallbackCopyToClipboard(text, button);
        }
    }

    fallbackCopyToClipboard(text, button) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.top = '0';
        textArea.style.left = '0';
        textArea.style.position = 'fixed';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            document.execCommand('copy');
            this.showCopyFeedback(button);
            console.log('Fallback copy successful');
        } catch (err) {
            console.error('Fallback: Oops, unable to copy', err);
        }
        
        document.body.removeChild(textArea);
    }

    showCopyFeedback(button) {
        if (!button) return;
        
        button.classList.add('copy-success');
        setTimeout(() => {
            button.classList.remove('copy-success');
        }, 2000);
    }

    saveFile(format) {
        const content = this.currentTranscript;
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        const filename = `transcript_${timestamp}.${format}`;
        
        console.log(`Saving file as ${format}:`, filename);
        
        let blob;
        if (format === 'txt') {
            blob = new Blob([content], { type: 'text/plain' });
        } else if (format === 'pdf') {
            // Simple PDF-like content (in reality, would need a PDF library)
            const pdfContent = `PDF Document\n\nTranscript\n\n${content}\n\nGenerated by transcribe!`;
            blob = new Blob([pdfContent], { type: 'application/pdf' });
        }
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    showError(message) {
        // Simple error display - could be enhanced with a proper notification system
        alert(message);
        console.error('Error:', message);
    }

    saveConfiguration() {
        const config = {
            workerUrl: document.getElementById('workerUrl')?.value || '',
            igSessionId: document.getElementById('igSessionId')?.value || '',
            igUserId: document.getElementById('igUserId')?.value || ''
        };
        
        // Store in session (not localStorage as per instructions)
        this.config = config;
        console.log('Configuration saved:', config);
    }

    loadConfiguration() {
        // Initialize empty config
        this.config = {
            workerUrl: '',
            igSessionId: '',
            igUserId: ''
        };
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing app...');
    new TranscribeApp();
});