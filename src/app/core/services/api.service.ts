import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl.replace(/\/$/, '');

  get = <T>(path: string, params?: Record<string, string | number | boolean | null | undefined>): Observable<T> => {
    return this.http.get<T>(this.url(path), { params: this.toParams(params), withCredentials: true });
  };

  getBlob = (path: string): Observable<Blob> => {
    return this.http.get(this.url(path), { responseType: 'blob', withCredentials: true });
  };

  post = <TResponse, TBody>(path: string, body: TBody): Observable<TResponse> => {
    return this.http.post<TResponse>(this.url(path), body, { withCredentials: true });
  };

  put = <TResponse, TBody>(path: string, body: TBody): Observable<TResponse> => {
    return this.http.put<TResponse>(this.url(path), body, { withCredentials: true });
  };

  patch = <TResponse, TBody>(path: string, body: TBody): Observable<TResponse> => {
    return this.http.patch<TResponse>(this.url(path), body, { withCredentials: true });
  };

  delete = <TResponse>(path: string): Observable<TResponse> => {
    return this.http.delete<TResponse>(this.url(path), { withCredentials: true });
  };

  private url = (path: string): string => {
    return `${this.baseUrl}/${path.replace(/^\//, '')}`;
  };

  private toParams = (values?: Record<string, string | number | boolean | null | undefined>): HttpParams => {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(values ?? {})) {
      if (value !== null && value !== undefined && value !== '') params = params.set(key, value);
    }
    return params;
  };
}
