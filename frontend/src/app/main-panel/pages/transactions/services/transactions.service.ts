import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { Transaction } from '../models/transaction.model';

@Injectable({
  providedIn: 'root',
})

export class TransactionsService {

  // A URL da nossa API do json-server
  private apiUrl = 'http://localhost:3000/transactions';

  constructor(private http: HttpClient) {}

  getTransactions(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.apiUrl}`).pipe(
      catchError(this.handleError)
    );
  }

  getTransactionById(id: string): Observable<Transaction> {
    return this.http.get<Transaction>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  createTransaction(
    transaction: Omit<Transaction, 'id'>
  ): Observable<Transaction> {
    return this.http.post<Transaction>(`${this.apiUrl}`, transaction).pipe(
      catchError(this.handleError)
    );
  }

  updateTransaction(transaction: Transaction, id: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, transaction).pipe(
      catchError(this.handleError)
    );
  }
  
  deleteTransaction(id: string): Observable<void> {
    const params = new HttpParams().set('motivo', 'cancelamento');
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { params }).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: any) {
    console.error('Ocorreu um erro na requisição:', error);
    return throwError(() => new Error('Erro ao processar transação. Tente novamente mais tarde.'));
  }
}
