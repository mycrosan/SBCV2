import { Component, inject, OnInit, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PixVozService, PixVozEtapa } from '../../services/pix-voz.service';
import { SpeechService } from '../../services/speech.service';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-pix-voz',
  standalone: true,
  imports: [
    CommonModule, 
    MatCardModule, 
    MatButtonModule, 
    MatIconModule, 
    MatProgressSpinnerModule,
    PageHeaderComponent
  ],
  templateUrl: './pix-voz.component.html',
  styleUrl: './pix-voz.component.scss'
})
export class PixVozComponent implements OnInit {
  private pixVozService = inject(PixVozService);
  private speechService = inject(SpeechService);
  private destroyRef = inject(DestroyRef);

  // Signals para reagir ao estado da transação e microfone
  public transacao = toSignal(this.pixVozService.transacao$);
  public historico = toSignal(this.pixVozService.historico$, { initialValue: [] });
  public escutando = toSignal(this.speechService.escutando$, { initialValue: false });

  // Atalho para o Enum no template
  public Etapa = PixVozEtapa;

  ngOnInit(): void {
    // Escuta automática solicitada pelo serviço (fluxo mãos-livres)
    this.pixVozService.solicitarEscuta$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.iniciarEscuta();
      });
  }

  /**
   * Ativa o assistente da Paca 🦫
   */
  public toggleEscuta(): void {
    if (this.escutando()) {
      this.speechService.parar();
    } else {
      // Se estiver parado, inicia o fluxo ou apenas escuta
      const estado = this.transacao()?.etapa;
      if (estado === PixVozEtapa.IDLE || estado === PixVozEtapa.SUCESSO || estado === PixVozEtapa.ERRO) {
        this.pixVozService.iniciarFluxo();
      } else {
        this.iniciarEscuta();
      }
    }
  }

  private iniciarEscuta(): void {
    this.speechService.escutar((texto) => {
      this.pixVozService.processarFala(texto);
    });
  }

  public cancelar(): void {
    this.pixVozService.cancelarPix();
  }

  public novoPix(): void {
    this.pixVozService.iniciarFluxo();
  }
}
