import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PdfUploaderComponent } from './components/pdf-uploader/pdf-uploader.component';
import {
  PdfFileMeta,
  PdfUploadError,
} from './components/pdf-uploader/models/pdf-uploader.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, PdfUploaderComponent],
  template: `
    <div class="container">
      <h1>Upload your document</h1>
      <p class="subtitle">
        Drop a PDF file below or click to browse. Max size: 10 MB.
      </p>

      <app-pdf-uploader
        [maxSizeMB]="10"
        [showPreview]="true"
        (fileSelected)="onFileSelected($event)"
        (fileRemoved)="onFileRemoved()"
        (uploadError)="onUploadError($event)"
      ></app-pdf-uploader>

      <div *ngIf="lastUploaded" class="status status--success">
        ✓ Uploaded: <strong>{{ lastUploaded.name }}</strong>
        ({{ lastUploaded.sizeFormatted }})
      </div>

      <div *ngIf="lastError" class="status status--error">
        ✗ Error ({{ lastError.code }}): {{ lastError.message }}
      </div>
    </div>
  `,
  styles: [
    `
      .container {
        max-width: 720px;
        margin: 2rem auto;
        padding: 0 1rem;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
          sans-serif;
      }

      h1 {
        font-size: 1.5rem;
        margin-bottom: 0.25rem;
        color: #1e293b;
      }

      .subtitle {
        margin-top: 0;
        margin-bottom: 1.5rem;
        color: #64748b;
        font-size: 0.95rem;
      }

      .status {
        margin-top: 1rem;
        padding: 0.75rem 1rem;
        border-radius: 8px;
        font-size: 0.9rem;
      }

      .status--success {
        background: #ecfdf5;
        border: 1px solid #a7f3d0;
        color: #065f46;
      }

      .status--error {
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #b91c1c;
      }
    `,
  ],
})
export class AppComponent {
  lastUploaded: PdfFileMeta | null = null;
  lastError: PdfUploadError | null = null;

  onFileSelected(file: PdfFileMeta): void {
    this.lastUploaded = file;
    this.lastError = null;
    console.log('File selected:', file);

    // Example: send to a backend
    // const formData = new FormData();
    // formData.append('file', file.file);
    // this.http.post('/api/upload', formData).subscribe({
    //   next: (res) => console.log('Upload success', res),
    //   error: (err) => console.error('Upload failed', err),
    // });
  }

  onFileRemoved(): void {
    this.lastUploaded = null;
    this.lastError = null;
    console.log('File removed');
  }

  onUploadError(error: PdfUploadError): void {
    this.lastError = error;
    console.error('Upload error:', error);
  }
}
