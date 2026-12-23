import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MaterialI } from '../model/material-i';

@Injectable({
  providedIn: 'root',
})
export class MaterialS {
   constructor(private http: HttpClient) { }

    private baseUrl:string ="http://localhost:8081/API/Materials" ;

   getMaterialsContent():Observable<MaterialI[]>{
    return this.http.get<MaterialI[]>(this.baseUrl);
   }

   updateMaterial(courseId: number, material: string): Observable<string> {
    return this.http.put(`${this.baseUrl}/${courseId}`, material, { responseType: 'text' });
   }
}
