'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { FileIcon, UploadCloud, X } from 'lucide-react';
import { heroScaleIn } from '@/components/home2/motion';

interface ExamUploadModalProps {
  open: boolean;
  onCancel: () => void;
  onAttach: (files: File[]) => void | Promise<void>;
}

function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function ExamUploadModal({ open, onCancel, onAttach }: ExamUploadModalProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const [attaching, setAttaching] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onCancel]);

  // Reset interno ao fechar
  useEffect(() => {
    if (!open) {
      setFiles([]);
      setDragging(false);
      setAttaching(false);
    }
  }, [open]);

  const addFiles = useCallback((list: FileList | null) => {
    if (!list || list.length === 0) return;
    const incoming = Array.from(list);
    setFiles((prev) => {
      const seen = new Set(prev.map((f) => `${f.name}:${f.size}`));
      const deduped = incoming.filter((f) => !seen.has(`${f.name}:${f.size}`));
      return [...prev, ...deduped];
    });
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleAttach = useCallback(async () => {
    if (files.length === 0) return;
    setAttaching(true);
    try {
      await onAttach(files);
    } finally {
      setAttaching(false);
    }
  }, [files, onAttach]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <motion.div
      className="nc2-modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onCancel}
    >
      <motion.div
        className="nc2-modal nc2-modal--upload"
        variants={heroScaleIn}
        initial="hidden"
        animate="show"
        exit="hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Anexar exame"
      >
        <div className="nc2-modal__head" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 className="nc2-modal__title">Anexar exame</h3>
          <button type="button" onClick={onCancel} className="nc2-drawer__close" aria-label="Fechar">
            <X size={16} />
          </button>
        </div>

        <div className="nc2-modal__body" style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <div
            className={`nc2-upload-drop${dragging ? ' is-dragging' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            aria-label="Selecionar ou soltar arquivos"
          >
            <span className="nc2-upload-drop__icon" aria-hidden>
              <UploadCloud size={28} />
            </span>
            <div>
              <strong style={{ fontSize: '0.9375rem', color: 'var(--h2-text)' }}>
                Arraste arquivos aqui ou clique para selecionar
              </strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: 'var(--h2-text-muted)' }}>
                PDF, JPG, PNG, DICOM até 20 MB por arquivo
              </p>
            </div>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png,.dcm,image/*,application/pdf"
              onChange={(e) => addFiles(e.target.files)}
              style={{ display: 'none' }}
            />
          </div>

          {files.length > 0 ? (
            <ul className="nc2-upload-list" role="list">
              {files.map((file, i) => (
                <li key={`${file.name}-${i}`} className="nc2-upload-item">
                  <span className="nc2-upload-item__icon" aria-hidden>
                    <FileIcon size={14} />
                  </span>
                  <div className="nc2-upload-item__info">
                    <span className="nc2-upload-item__name" title={file.name}>
                      {file.name}
                    </span>
                    <span className="nc2-upload-item__meta">{fmtSize(file.size)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(i)}
                    className="nc2-upload-item__remove"
                    aria-label={`Remover ${file.name}`}
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="nc2-modal__foot">
          <button type="button" className="nc2-btn nc2-btn--ghost" onClick={onCancel} disabled={attaching}>
            Cancelar
          </button>
          <button
            type="button"
            className="nc2-btn nc2-btn--primary"
            onClick={handleAttach}
            disabled={files.length === 0 || attaching}
          >
            {attaching
              ? 'Anexando...'
              : files.length > 1
              ? `Anexar ${files.length} arquivos`
              : 'Anexar'}
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
