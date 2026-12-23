import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-add-btn',
  imports: [],
  templateUrl: './add-btn.html',
  styleUrl: './add-btn.css',
})
export class AddBtn {
  @Input() label: string = 'Add';
}
