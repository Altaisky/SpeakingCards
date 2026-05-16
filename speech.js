const AUDIO_DIR = 'audio';

class SpeechManager {
    constructor() {
        this._version = 0;
        this._currentCard = null;
        this._currentAudio = null;
        this._isSpeaking = false;
    }

    speak(text, card) {
        const version = ++this._version;

        if (this._currentAudio) {
            this._currentAudio.pause();
            this._currentAudio = null;
        }

        if (this._currentCard && this._currentCard !== card) {
            this._currentCard.classList.remove('speaking');
        }

        this._currentCard = card;
        card.classList.add('speaking');
        this._isSpeaking = true;

        const key = text.toLowerCase();
        const audio = new Audio(`${AUDIO_DIR}/${key}.webm`);

        audio.onended = () => {
            if (this._version !== version) return;
            this._isSpeaking = false;
            card.classList.remove('speaking');
            this._currentCard = null;
            this._currentAudio = null;
        };

        audio.onerror = () => {
            if (this._version !== version) return;
            this._fallbackTTS(text, card, version);
        };

        this._currentAudio = audio;
        audio.play().catch(() => {
            if (this._version !== version) return;
            this._fallbackTTS(text, card, version);
        });
    }

    _fallbackTTS(text, card, version) {
        if (typeof speechSynthesis === 'undefined') {
            this._isSpeaking = false;
            if (this._version === version) {
                card.classList.remove('speaking');
                this._currentCard = null;
            }
            return;
        }

        speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ru-RU';
        utterance.rate = 0.9;

        utterance.onend = () => {
            if (this._version !== version) return;
            this._isSpeaking = false;
            card.classList.remove('speaking');
            this._currentCard = null;
        };

        utterance.onerror = (e) => {
            if (this._version !== version) return;
            if (e.error !== 'canceled') {
                this._isSpeaking = false;
                card.classList.remove('speaking');
                if (this._currentCard === card) {
                    this._currentCard = null;
                }
            }
        };

        this._isSpeaking = true;
        speechSynthesis.speak(utterance);
    }

    stop() {
        this._version++;
        if (this._currentAudio) {
            this._currentAudio.pause();
            this._currentAudio = null;
        }
        if (typeof speechSynthesis !== 'undefined') {
            speechSynthesis.cancel();
        }
        if (this._currentCard) {
            this._currentCard.classList.remove('speaking');
            this._currentCard = null;
        }
        this._isSpeaking = false;
    }

    get isSpeaking() {
        return this._isSpeaking;
    }

    destroy() {
        this.stop();
    }
}
