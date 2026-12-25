import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ClientService {

  private apiUrl = '/api/client';
  private dashboardUrl = '/api/dashboard';
  private coworkerUrl = '/api/coworker';
  private utilisateurUrl = '/api/utilisateur';

  constructor(private http: HttpClient) { }


  getClients(params?: Record<string, string>) {
    return this.http.get(this.apiUrl, { params });
  }

  getFormesJuridiques() {
    return this.http.get<{ value: string; label: string; monaco: boolean }[]>(`${this.apiUrl}/formes-juridiques`);
  }

  getRegimesFiscaux() {
    return this.http.get<{
      modes: { value: string; label: string; systeme: string | null }[];
      regimes: { value: string; label: string }[];
    }>(`${this.apiUrl}/regimes-fiscaux`);
  }

  getPeriodicitesTva() {
    return this.http.get<{ value: string; label: string }[]>(`${this.apiUrl}/periodicites-tva`);
  }

  addClient(client: object) {
    return this.http.post(this.apiUrl, client);
  }

  updateClient(id: number, client: object) {
    return this.http.put(`${this.apiUrl}/${id}`, client);
  }
  getClient(id: number, annee?: number) {
    return this.http.get<any>(`${this.apiUrl}/${id}`, { params: annee ? { annee } : undefined });
  }
  deleteClient(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  setTvaValidation(id: number, annee: number, mois: number, validee: boolean) {
    return this.http.put(`${this.apiUrl}/${id}/tva-validation`, { annee, mois, validee });
  }
  

  getCoworkers() {
    return this.http.get<{ id: number; nom: string; nbClients: number }[]>(this.coworkerUrl);
  }

  getCoworker(id: number) {
    return this.http.get<any>(`${this.coworkerUrl}/${id}`);
  }

  getDashboard() {
    return this.http.get<any>(this.dashboardUrl);
  }


  getUtilisateurs() {
    return this.http.get<any[]>(this.utilisateurUrl);
  }

  definirCoworker(userId: string, nom: string) {
    return this.http.put(`${this.utilisateurUrl}/${userId}/coworker`, { nom });
  }

  retirerCoworker(userId: string) {
    return this.http.delete(`${this.utilisateurUrl}/${userId}/coworker`);
  }
}
