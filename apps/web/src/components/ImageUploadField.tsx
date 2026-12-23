import { useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { Field } from './ui';
import { uploadAdminImage } from '../services/appwrite/upload';

/**
 * Image field with direct device upload: pick an image, it uploads to
 * Appwrite Storage and the public URL is stored. Pasting a URL still works
 * as an optional fallback.
 */
export function ImageUploadField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState('');

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setBusy(true);
    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);
    try {
      const url = await uploadAdminImage(file);
      onChange(url);
    } catch (e) {
      setPreview('');
      setError(
        e instanceof Error
          ? `Upload failed: ${e.message} You can paste an image URL instead.`
          : 'Upload failed. You can paste an image URL instead.',
      );
    } finally {
      setBusy(false);
      URL.revokeObjectURL(localPreview);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const shown = preview || value;
  return (
    <Field label={label} hint={hint}>
      <div className="flex items-center gap-3">
        {shown ? (
          <img src={shown} alt="" className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-taj-lavender text-taj-violet">
            <ImagePlus size={22} />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full bg-taj-violet px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
            {busy ? 'Uploading…' : value ? 'Change image' : 'Choose image'}
          </button>
          {value && !busy ? (
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1 rounded-full bg-white/70 px-3 py-2 text-sm font-medium text-taj-muted hover:bg-white"
            >
              <X size={14} /> Remove
            </button>
          ) : null}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
          className="hidden"
          onChange={(e) => void pick(e.target.files?.[0])}
        />
      </div>
      <input
        className="field mt-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="…or paste an image URL (optional)"
      />
      {error ? (
        <p role="alert" className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </Field>
  );
}
