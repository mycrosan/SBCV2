import { Injectable, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SpeechService {
  private platformId = inject(PLATFORM_ID);
  
  // Estado do microfone (SSR Safe)
  public escutando$ = new BehaviorSubject<boolean>(false);
  
  // Referência para a API de reconhecimento (usamos 'any' por ser experimental)
  private recognition: any;
  private synthesis: SpeechSynthesis | null = null;

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.initSpeech();
      this.synthesis = window.speechSynthesis;
    }
  }

  private initSpeech() {
    // Detectar SpeechRecognition (Safari usa webkitSpeechRecognition)
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.lang = 'pt-BR';
      this.recognition.continuous = false;
      this.recognition.interimResults = false;

      this.recognition.onstart = () => this.escutando$.next(true);
      this.recognition.onend = () => this.escutando$.next(false);
      this.recognition.onerror = (event: any) => {
        console.error('Erro no SpeechRecognition:', event.error);
        this.escutando$.next(false);
      };
    } else {
      console.warn('SpeechRecognition não suportado neste navegador.');
    }
  }

  /**
   * Inicia a escuta do microfone e retorna o texto via callback
   */
  public escutar(callback: (texto: string) => void): void {
    if (!this.recognition) {
      console.error('Reconhecimento de voz não disponível.');
      return;
    }

    this.recognition.onresult = (event: any) => {
      const texto = event.results[0][0].transcript;
      callback(texto);
    };

    try {
      this.recognition.start();
    } catch (e) {
      // Evita erro se já estiver rodando
      console.warn('Reconhecimento já em execução.');
    }
  }

  /**
   * Sintetiza voz (Voz da Paca 🦫)
   */
  public falar(texto: string, onEnd?: () => void): void {
    if (!this.synthesis) return;

    // Cancela falas anteriores para não encavalar
    this.synthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = 'pt-BR';
    utterance.pitch = 1.2; // Tom levemente agudo (fofura da Paca)
    utterance.rate = 0.9;  // Ritmo calmo

    if (onEnd) {
      utterance.onend = () => onEnd();
    }

    this.synthesis.speak(utterance);
  }

  /**
   * Para qualquer atividade de voz
   */
  public parar(): void {
    if (this.recognition) this.recognition.stop();
    if (this.synthesis) this.synthesis.cancel();
    this.escutando$.next(false);
  }
}
