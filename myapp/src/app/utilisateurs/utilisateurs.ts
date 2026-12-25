import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClientService } from '../services/client.service';
import { LogoutButton } from '../logout-button/logout-button';

@Component({
  selector: 'app-utilisateurs',
  imports: [RouterLink, LogoutButton],
  templateUrl: './utilisateurs.html',
  styleUrl: './utilisateurs.scss',
})
export class Utilisateurs implements OnInit {
  utilisateurs = signal<any[]>([]);
  message = signal('');

  constructor(private clientService: ClientService) { }

  ngOnInit() {
    this.charger();
  }

  definir(u: any, nom: string) {
    if (!nom.trim()) {
      this.message.set('Veuillez saisir le nom du coworker.');
      return;
    }

    this.clientService.definirCoworker(u.id, nom.trim()).subscribe({
      next: () => {
        this.message.set('');
        this.charger();
      },
      error: () => this.message.set("Impossible d'enregistrer le coworker."),
    });
  }

  retirer(u: any) {
    if (!confirm(`Retirer ${u.coworkerNom} ? Ses clients ne seront plus attribués.`)) return;

    this.clientService.retirerCoworker(u.id).subscribe({
      next: () => this.charger(),
      error: () => this.message.set('Impossible de retirer le coworker.'),
    });
  }

  private charger() {
    this.clientService.getUtilisateurs().subscribe(liste => this.utilisateurs.set(liste));
  }
}
