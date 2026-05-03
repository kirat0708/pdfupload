# PDF Uploader Component

A reusable, standalone Angular component for uploading PDF files with drag-and-drop, file validation, and inline preview.

## Features

- Drag & drop + click-to-browse file picker
- PDF-only validation with configurable max size
- Inline PDF preview using the browser's native PDF viewer
- Remove / Replace uploaded file
- File name + formatted size display
- Accessible (keyboard navigable, ARIA roles)
- Standalone component (Angular 15+)
- Strongly typed with TypeScript interfaces
- `OnPush` change detection for performance
- Clean memory management (object URL revocation)

## Installation

Copy the `pdf-uploader/` folder into your `src/app/components/` directory.

The component has zero external dependencies beyond Angular itself.

## Usage

Import the standalone component where needed:

```typescript
import { PdfUploaderComponent } from './components/pdf-uploader/pdf-uploader.component';

@Component({
  standalone: true,
  imports: [PdfUploaderComponent],
  // ...
})
export class MyComponent {}
```

Use it in your template:

```html
<app-pdf-uploader
  [maxSizeMB]="10"
  [showPreview]="true"
  (fileSelected)="onFileSelected($event)"
  (fileRemoved)="onFileRemoved()"
  (uploadError)="onUploadError($event)"
></app-pdf-uploader>
```

## Inputs

| Input            | Type       | Default                                        | Description                              |
| ---------------- | ---------- | ---------------------------------------------- | ---------------------------------------- |
| `maxSizeMB`      | `number`   | `5`                                            | Maximum allowed file size in megabytes.  |
| `acceptedTypes`  | `string[]` | `['application/pdf']`                          | Allowed MIME types.                      |
| `showPreview`    | `boolean`  | `true`                                         | Show inline PDF preview.                 |
| `dropzoneLabel`  | `string`   | `'Drag & drop your PDF here, or click to browse'` | Label inside the dropzone.            |
| `disabled`       | `boolean`  | `false`                                        | Disable all interactions.                |

## Outputs

| Output         | Payload Type      | Description                                    |
| -------------- | ----------------- | ---------------------------------------------- |
| `fileSelected` | `PdfFileMeta`     | Emitted when a valid file is uploaded.         |
| `fileRemoved`  | `void`            | Emitted when the user removes the file.        |
| `uploadError`  | `PdfUploadError`  | Emitted when validation fails.                 |

## Type Definitions

```typescript
interface PdfFileMeta {
  name: string;
  size: number;             // bytes
  sizeFormatted: string;    // e.g., "1.23 MB"
  type: string;
  lastModified: number;
  file: File;
  previewUrl: SafeResourceUrl | string;
}

interface PdfUploadError {
  code: 'INVALID_TYPE' | 'FILE_TOO_LARGE' | 'NO_FILE' | 'MULTIPLE_FILES';
  message: string;
  file?: File;
}
```

## Example: Parent Component

```typescript
import { Component } from '@angular/core';
import { PdfUploaderComponent } from './components/pdf-uploader/pdf-uploader.component';
import {
  PdfFileMeta,
  PdfUploadError,
} from './components/pdf-uploader/models/pdf-uploader.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PdfUploaderComponent],
  template: `
    <app-pdf-uploader
      [maxSizeMB]="10"
      (fileSelected)="onFileSelected($event)"
      (fileRemoved)="onFileRemoved()"
      (uploadError)="onUploadError($event)"
    ></app-pdf-uploader>
  `,
})
export class AppComponent {
  onFileSelected(file: PdfFileMeta): void {
    console.log('File selected:', file);
    // Hook up your API upload here, e.g.:
    // const formData = new FormData();
    // formData.append('file', file.file);
    // this.http.post('/api/upload', formData).subscribe(...);
  }

  onFileRemoved(): void {
    console.log('File removed');
  }

  onUploadError(error: PdfUploadError): void {
    console.error('Upload error:', error);
    // Show toast/notification, etc.
    if (error.code === 'FILE_TOO_LARGE') {
      // Track analytics, show specific UI...
    }
  }
}
```

## Customization

### File size & types

```html
<app-pdf-uploader
  [maxSizeMB]="20"
  [acceptedTypes]="['application/pdf']"
></app-pdf-uploader>
```

### Hide preview (for compact forms)

```html
<app-pdf-uploader [showPreview]="false"></app-pdf-uploader>
```

### Custom dropzone text

```html
<app-pdf-uploader
  dropzoneLabel="Drop your invoice here"
></app-pdf-uploader>
```

### Custom styling

The component uses BEM-style class names (`pdf-uploader__*`). You can override them via deeper specificity, or wrap the component and target classes via `::ng-deep` (use sparingly):

```scss
::ng-deep .pdf-uploader__dropzone {
  border-color: #10b981;
  background-color: #ecfdf5;
}
```

For a more isolated approach, fork the SCSS file and customize the design tokens (colors, border-radius, spacing) at the top.

## Notes

- The component uses `URL.createObjectURL` for preview, sanitized via `DomSanitizer.bypassSecurityTrustResourceUrl`. The blob URL is tracked internally and revoked on file replace/remove and on component destroy to prevent memory leaks.
- The actual `File` is exposed on `PdfFileMeta.file` so the parent can upload it via `HttpClient` or any service.
- Clears the native input value after each selection so re-uploading the same file triggers `change` again.
- Client-side MIME type validation is a UX convenience, not a security boundary. Always validate file types server-side as well.

## Folder Structure

```
pdf-uploader/
├── models/
│   └── pdf-uploader.model.ts
├── pdf-uploader.component.ts
├── pdf-uploader.component.html
├── pdf-uploader.component.scss
└── README.md
```
