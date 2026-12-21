import { supabase, supabaseConfig } from './supabase';

export interface UploadProgressInfo {
  percent: number;
  loadedBytes: number;
  totalBytes: number;
  stage: 'compressing' | 'uploading' | 'done';
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export type UploadFolder = 'profile' | 'cv' | 'certificates' | 'projects';

/**
 * High-quality resize + WebP compression only for certificates and projects
 * (> 400 KB) so image sharpness stays intact. CV and profile photos are never compressed.
 */
async function optimizeImageIfNeeded(
  file: File,
  folder: UploadFolder
): Promise<File> {
  if (
    folder === 'cv' ||
    folder === 'profile' ||
    !file.type.startsWith('image/') ||
    file.type === 'image/svg+xml' ||
    file.type === 'image/gif' ||
    file.size <= 400 * 1024
  ) {
    return file;
  }

  const maxDim = 1920;
  const quality = 0.90;

  const drawToWebp = (width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) =>
    new Promise<File>((resolve) => {
      const scale = Math.min(1, maxDim / Math.max(width, height));
      const targetW = Math.max(1, Math.round(width * scale));
      const targetH = Math.max(1, Math.round(height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      draw(ctx);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, '') || 'upload';
          resolve(new File([blob], `${baseName}.webp`, { type: 'image/webp' }));
        },
        'image/webp',
        quality
      );
    });

  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      const result = await drawToWebp(bitmap.width, bitmap.height, (ctx) => {
        ctx.drawImage(bitmap, 0, 0, ctx.canvas.width, ctx.canvas.height);
      });
      bitmap.close();
      return result;
    } catch {
      /* fallback to HTMLImageElement below */
    }
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = async () => {
      URL.revokeObjectURL(objectUrl);
      const result = await drawToWebp(img.width, img.height, (ctx) => {
        ctx.drawImage(img, 0, 0, ctx.canvas.width, ctx.canvas.height);
      });
      resolve(result);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export async function uploadAssetWithProgress(
  file: File,
  folder: UploadFolder,
  onProgress: (info: UploadProgressInfo) => void
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi.');
  }

  const { url: supabaseUrl, anonKey: supabaseAnonKey } = supabaseConfig;
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Kredensial Supabase tidak ditemukan.');
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new Error('Sesi login tidak valid. Silakan login ulang.');
  }

  const shouldCompress =
    folder !== 'cv' &&
    folder !== 'profile' &&
    file.type.startsWith('image/') &&
    file.type !== 'image/svg+xml' &&
    file.type !== 'image/gif' &&
    file.size > 400 * 1024;

  onProgress({
    percent: 0,
    loadedBytes: 0,
    totalBytes: file.size,
    stage: shouldCompress ? 'compressing' : 'uploading',
  });

  const prepared = await optimizeImageIfNeeded(file, folder);
  const ext = prepared.name.split('.').pop()?.toLowerCase() || 'webp';
  const path = `${folder}/${folder}-${Date.now()}.${ext}`;
  const endpoint = `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/portfolio-assets/${path}`;

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);
    xhr.setRequestHeader('Authorization', `Bearer ${session.access_token}`);
    xhr.setRequestHeader('apikey', supabaseAnonKey);
    xhr.setRequestHeader('x-upsert', 'false');
    xhr.setRequestHeader('cache-control', 'max-age=31536000');
    if (prepared.type) {
      xhr.setRequestHeader('Content-Type', prepared.type);
    }

    xhr.upload.onprogress = (event) => {
      const total = event.lengthComputable ? event.total : prepared.size;
      const loaded = event.loaded;
      const percent = total > 0 ? Math.min(99, Math.round((loaded / total) * 100)) : 0;
      onProgress({
        percent,
        loadedBytes: loaded,
        totalBytes: total,
        stage: 'uploading',
      });
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress({
          percent: 100,
          loadedBytes: prepared.size,
          totalBytes: prepared.size,
          stage: 'done',
        });
        resolve();
      } else {
        let message = `Upload gagal (${xhr.status})`;
        try {
          const parsed = JSON.parse(xhr.responseText) as { message?: string; error?: string };
          message = parsed.message || parsed.error || message;
        } catch {
          /* ignore non-JSON response */
        }
        reject(new Error(message));
      }
    };

    xhr.onerror = () => reject(new Error('Koneksi terputus saat mengupload file.'));
    xhr.send(prepared);
  });

  const { data } = supabase.storage.from('portfolio-assets').getPublicUrl(path);
  return data.publicUrl;
}
