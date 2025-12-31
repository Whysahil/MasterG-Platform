import { useState, useEffect, useRef } from 'react';

// Interfaces for Web Speech API
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: (event: any) => void;
  onerror: (event: any) => void;
  onend: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export const useSpeech = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    // Initialize STT
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      if (recognitionRef.current) {
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true;
      }
    }
  }, []);

  const speak = (text: string, lang: string = 'en-IN') => {
    if (!window.speechSynthesis) return;
    
    // Stop any current speech
    window.speechSynthesis.cancel();
    setIsSpeaking(true);

    const utterance = new SpeechSynthesisUtterance(text);
    // Basic mapping for common Indian languages supported by OS often
    // Hindi: hi-IN, Bengali: bn-IN, Tamil: ta-IN, etc.
    // If not found, it falls back to device default.
    utterance.lang = lang === 'Hindi' ? 'hi-IN' : 
                     lang === 'Tamil' ? 'ta-IN' : 
                     lang === 'Bengali' ? 'bn-IN' : 'en-IN';
    
    utterance.rate = 0.9; // Slightly slower for education
    
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const startListening = (lang: string = 'en-US') => {
    if (!recognitionRef.current) {
        alert("Speech recognition not supported in this browser. Try Chrome.");
        return;
    }
    
    setTranscript('');
    setIsListening(true);
    
    // Map UI language to BCP-47 tags
    recognitionRef.current.lang = lang === 'Hindi' ? 'hi-IN' : 
                                  lang === 'Tamil' ? 'ta-IN' : 'en-IN';

    recognitionRef.current.onresult = (event: any) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          setTranscript(event.results[i][0].transcript);
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  return {
    speak,
    stopSpeaking,
    isSpeaking,
    startListening,
    stopListening,
    isListening,
    transcript,
    setTranscript // Allow manual clearing
  };
};