import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  Output,
  ViewChild,
  ElementRef,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import {
  PdfFileMeta,
  PdfUploadError,
  PdfUploadErrorCode,
} from './models/pdf-uploader.model';

@Component({
  selector: 'app-pdf-uploader',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pdf-uploader.component.html',
  styleUrls: ['./pdf-uploader.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PdfUploaderComponent implements OnDestroy {
  /** Maximum file size in MB. Defaults to 5MB. */
  @Input() maxSizeMB = 5;

  /** Accepted MIME types. Defaults to PDF only. */
  @Input() acceptedTypes: string[] = ['application/pdf'];

  /** Whether to render the inline PDF preview. */
  @Input() showPreview = true;

  /** Label text shown in the dropzone. */
  @Input() dropzoneLabel = 'Drag & drop your PDF here, or click to browse';

  /** Disable interaction. */
  @Input() disabled = false;

  /** Emitted when a valid file is selected. */
  @Output() fileSelected = new EventEmitter<PdfFileMeta>();

  /** Emitted when the file is removed. */
  @Output() fileRemoved = new EventEmitter<void>();

  /** Emitted when validation fails. */
  @Output() uploadError = new EventEmitter<PdfUploadError>();

  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  protected selectedFile: PdfFileMeta | null = null;
  protected isDragging = false;
  protected errorMessage: string | null = null;

  // Track the raw blob URL so we can revoke it precisely.
  private currentBlobUrl: string | null = null;

  private readonly sanitizer = inject(DomSanitizer);

  // ---------- Drag & Drop handlers ----------

  @HostListener('dragover', ['$event'])
  onDragOver(event: DragEvent): void {
    if (this.disabled) return;
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  @HostListener('dragleave', ['$event'])
  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  @HostListener('drop', ['$event'])
  onDrop(event: DragEvent): void {
    if (this.disabled) return;
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    const files = event.dataTransfer?.files;
    if (!files || files.length === 0) {
      this.handleError('NO_FILE', 'No file detected.');
      return;
    }
    if (files.length > 1) {
      this.handleError(
        'MULTIPLE_FILES',
        'Please upload only one PDF at a time.'
      );
      return;
    }
    this.processFile(files[0]);
  }

  // ---------- File picker ----------

  onBrowseClick(): void {
    if (this.disabled) return;
    this.fileInputRef.nativeElement.click();
  }

  onFileInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    this.processFile(input.files[0]);
    // Reset to allow re-uploading the same file
    input.value = '';
  }

  // ---------- Core processing ----------

  private processFile(file: File): void {
    this.errorMessage = null;

    if (!this.isValidType(file)) {
      this.handleError(
        'INVALID_TYPE',
        `Invalid file type. Only ${this.acceptedTypes.join(', ')} are allowed.`,
        file
      );
      return;
    }

    if (!this.isValidSize(file)) {
      this.handleError(
        'FILE_TOO_LARGE',
        `File exceeds the maximum size of ${this.maxSizeMB} MB.`,
        file
      );
      return;
    }

    // Revoke any previous object URL before creating a new one
    this.revokePreviewUrl();

    const blobUrl = URL.createObjectURL(file);
    this.currentBlobUrl = blobUrl;

    const previewUrl: SafeResourceUrl =
      this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);

    const meta: PdfFileMeta = {
      name: file.name,
      size: file.size,
      sizeFormatted: this.formatFileSize(file.size),
      type: file.type,
      lastModified: file.lastModified,
      file,
      previewUrl,
    };

    this.selectedFile = meta;
    this.fileSelected.emit(meta);
  }

  removeFile(): void {
    if (!this.selectedFile) return;
    this.revokePreviewUrl();
    this.selectedFile = null;
    this.errorMessage = null;
    this.fileRemoved.emit();
  }

  replaceFile(): void {
    this.removeFile();
    this.onBrowseClick();
  }

  // ---------- Validation helpers ----------

  private isValidType(file: File): boolean {
    return this.acceptedTypes.includes(file.type);
  }

  private isValidSize(file: File): boolean {
    const maxBytes = this.maxSizeMB * 1024 * 1024;
    return file.size <= maxBytes;
  }

  private handleError(
    code: PdfUploadErrorCode,
    message: string,
    file?: File
  ): void {
    this.errorMessage = message;
    this.uploadError.emit({ code, message, file });
  }

  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    const value = bytes / Math.pow(1024, i);
    return `${value.toFixed(i === 0 ? 0 : 2)} ${units[i]}`;
  }

  private revokePreviewUrl(): void {
    if (this.currentBlobUrl) {
      URL.revokeObjectURL(this.currentBlobUrl);
      this.currentBlobUrl = null;
    }
  }

  ngOnDestroy(): void {
    this.revokePreviewUrl();
  }
}
