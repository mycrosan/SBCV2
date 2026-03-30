import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Subject, delay, of, tap, catchError } from 'rxjs';
import { SpeechService } from './speech.service';
import { AccountStateService } from '../core/services/account-state.service';

/**
 * Estados do fluxo da Paca Bancária 🦫
 */
export enum PixVozEtapa {
  IDLE = 'IDLE',
  AGUARDANDO_DESTINATARIO = 'AGUARDANDO_DESTINATARIO',
  AGUARDANDO_VALOR = 'AGUARDANDO_VALOR',
  AGUARDANDO_CONFIRMACAO = 'AGUARDANDO_CONFIRMACAO',
  PROCESSANDO = 'PROCESSANDO',
  SUCESSO = 'SUCESSO',
  ERRO = 'ERRO'
}

export interface Contato {
  nome: string;
  chave: string;
}

export interface TransacaoPix {
  destinatario: Contato | null;
  valor: number | null;
  etapa: PixVozEtapa;
  mensagem: string;
}

@Injectable({
  providedIn: 'root'
})
export class PixVozService {
  private speechService = inject(SpeechService);
  private accountStateService = inject(AccountStateService);

  private readonly CONTATOS: Contato[] = [
    { nome: 'Capivara', chave: 'capivara@pix.com' },
    { nome: 'Tamanduá', chave: 'tamandua@pix.com' },
    { nome: 'Tatu', chave: 'tatu@pix.com' },
    { nome: 'Anta', chave: 'anta@pix.com' },
    { nome: 'Cutia', chave: 'cutia@pix.com' },
    { nome: 'Porquinho', chave: 'porquinho@pix.com' },
  ];

  private transacaoSubject = new BehaviorSubject<TransacaoPix>({
    destinatario: null,
    valor: null,
    etapa: PixVozEtapa.IDLE,
    mensagem: 'Oi! Toque no microfone para fazer um Pix por voz na Capivara Bank 🦫'
  });

  public transacao$ = this.transacaoSubject.asObservable();

  // Histórico de Pix por voz
  private historicoSubject = new BehaviorSubject<TransacaoPix[]>([]);
  public historico$ = this.historicoSubject.asObservable();

  // Sinal para o componente ativar o microfone sozinho
  private solicitarEscutaSubject = new Subject<void>();
  public solicitarEscuta$ = this.solicitarEscutaSubject.asObservable();

  constructor() { }

  private falar(texto: string, autoEscutar: boolean = false): void {
    this.speechService.falar(texto, () => {
      if (autoEscutar) this.solicitarEscutaSubject.next();
    });
  }

  /**
   * Inicia o fluxo encantado da Paca 🐾
   */
  public iniciarFluxo(): void {
    const msg = 'Para quem você quer fazer o Pix?';
    this.atualizarEstado({
      destinatario: null,
      valor: null,
      etapa: PixVozEtapa.AGUARDANDO_DESTINATARIO,
      mensagem: msg
    });
    this.falar(msg, true); // Auto-listen
  }

  /**
   * Processa o texto capturado pelo microfone
   */
  public processarFala(texto: string): void {
    const estado = this.transacaoSubject.value;
    const rawText = texto.toLowerCase().trim();

    switch (estado.etapa) {
      case PixVozEtapa.AGUARDANDO_DESTINATARIO:
        this.processarDestinatario(rawText);
        break;
      case PixVozEtapa.AGUARDANDO_VALOR:
        this.processarValor(rawText);
        break;
      case PixVozEtapa.AGUARDANDO_CONFIRMACAO:
        this.processarConfirmacao(rawText);
        break;
      default:
        console.warn('Comando ignorado na etapa atual:', estado.etapa);
    }
  }

  private processarDestinatario(texto: string): void {
    const contato = this.buscarContato(texto);
    if (contato) {
      const msg = `Ótimo! Pix para ${contato.nome}. Qual o valor?`;
      this.atualizarEstado({
        destinatario: contato,
        etapa: PixVozEtapa.AGUARDANDO_VALOR,
        mensagem: msg
      });
      this.falar(msg, true); // Auto-listen
    } else {
      const msgErro = 'Hmm, não encontrei esse contato. Tente novamente!';
      this.falar(msgErro, true); // Retenta auto-escuta
      this.atualizarEstado({ mensagem: 'Não encontrei o contato. Tente dizer "Capivara" ou "Tatu".' });
    }
  }

  private processarValor(texto: string): void {
    const valor = this.converterValorFalado(texto);
    const estado = this.transacaoSubject.value;

    if (valor !== null && valor > 0) {
      const msg = `Enviar R$ ${valor.toFixed(2)} para ${estado.destinatario?.nome}. Diga 'Sim' para confirmar.`;
      this.atualizarEstado({
        valor: valor,
        etapa: PixVozEtapa.AGUARDANDO_CONFIRMACAO,
        mensagem: msg
      });
      this.falar(`Enviar ${valor} reais para ${estado.destinatario?.nome}. Pode confirmar?`, true);
    } else {
      const msgErro = 'Não entendi o valor. Pode repetir?';
      this.falar(msgErro, true);
      this.atualizarEstado({ mensagem: 'Não entendi o valor. Tente dizer algo como "dez reais" ou "cinquenta".' });
    }
  }

  private processarConfirmacao(texto: string): void {
    if (texto.includes('sim') || texto.includes('confirma') || texto.includes('pode')) {
      this.confirmarPix();
    } else if (texto.includes('não') || texto.includes('cancel')) {
      this.cancelarPix();
    } else {
      this.falar("Diga 'Sim' para confirmar ou 'Não' para cancelar.", true);
    }
  }

  public confirmarPix(): void {
    const estado = this.transacaoSubject.value;
    if (!estado.destinatario || !estado.valor) return;

    this.atualizarEstado({
      etapa: PixVozEtapa.PROCESSANDO,
      mensagem: 'Processando seu Pix... 🔄'
    });
    this.speechService.falar('Processando seu Pix...');

    // Chama o serviço real de transação para persistência e atualização de saldo
    this.accountStateService.transfer(
      estado.destinatario.nome,
      estado.valor,
      'Pix por voz'
    ).pipe(
      delay(1000), // Pequeno delay artificial para a Paka terminar de falar "Processando"
      tap(() => {
        this.atualizarEstado({
          etapa: PixVozEtapa.SUCESSO,
          mensagem: 'Pix enviado com sucesso! 🐾'
        });
        this.speechService.falar('Pix enviado com sucesso! Capivara Bank agradece.');

        // Adiciona ao histórico local do componente de voz (limitando a 3)
        const novoHistorico = [estado, ...this.historicoSubject.value].slice(0, 3);
        this.historicoSubject.next(novoHistorico);
      }),
      catchError((error) => {
        const erroMsg = error?.message || 'Erro inesperado ou saldo insuficiente';
        this.atualizarEstado({
          etapa: PixVozEtapa.ERRO,
          mensagem: `Puxa... ${erroMsg} 🐾`
        });
        this.speechService.falar(`Não consegui fazer o Pix. ${erroMsg}.`);
        return of(null);
      })
    ).subscribe();
  }

  public cancelarPix(): void {
    this.atualizarEstado({
      destinatario: null,
      valor: null,
      etapa: PixVozEtapa.IDLE,
      mensagem: 'Operação cancelada. Toque para recomeçar 🦫'
    });
    this.speechService.falar('Sem problemas, Pix cancelado.');
  }

  /**
   * Busca contato por similaridade
   */
  private buscarContato(texto: string): Contato | null {
    return this.CONTATOS.find(c =>
      texto.includes(c.nome.toLowerCase()) ||
      c.nome.toLowerCase().includes(texto)
    ) || null;
  }

  /**
   * Conversor de texto para número (pt-BR)
   */
  private converterValorFalado(texto: string): number | null {
    // Remove "reais", "centavos", etc. e limpa
    let t = texto.toLowerCase().replace(/reais|real|r\$/g, '').trim();

    // Se for numérico direto: "50"
    const direto = parseFloat(t.replace(',', '.'));
    if (!isNaN(direto)) return direto;

    // Mapa simplificado para teste didático
    const mapa: { [key: string]: number } = {
      'um': 1, 'uma': 1, 'dois': 2, 'três': 3, 'quatro': 4, 'cinco': 5,
      'seis': 6, 'sete': 7, 'oito': 8, 'nove': 9, 'dez': 10,
      'onze': 11, 'doze': 12, 'treze': 13, 'quatorze': 14, 'quinze': 15,
      'vinte': 20, 'trinta': 30, 'quarenta': 40, 'cinquenta': 50,
      'sessenta': 60, 'setenta': 70, 'oitenta': 80, 'noventa': 90,
      'cem': 100, 'cento': 100, 'duzentos': 200, 'quinhentos': 500,
      'mil': 1000
    };

    let total = 0;
    const partes = t.split(' e '); // "vinte e cinco"

    for (const p of partes) {
      const pLimpa = p.trim();
      if (mapa[pLimpa]) {
        total += mapa[pLimpa];
      }
    }

    return total > 0 ? total : null;
  }

  private atualizarEstado(parcial: Partial<TransacaoPix>): void {
    this.transacaoSubject.next({ ...this.transacaoSubject.value, ...parcial });
  }
}
