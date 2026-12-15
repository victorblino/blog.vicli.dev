import { handleImageUpload } from "@/components/tiptap/lib/tiptap-utils";

export type Upload = {
  file: File;
  preview: string;
  progress: number;
  failed: boolean;
};

const uploads = new Map<string, Upload>();
const listeners = new Set<() => void>();
let active = false;

function emit() {
  active = [...uploads.values()].some((upload) => !upload.failed);
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getUpload = (id: string) => uploads.get(id);

export const isUploading = () => active;

export function removeUpload(id: string) {
  const upload = uploads.get(id);
  if (upload) URL.revokeObjectURL(upload.preview);
  uploads.delete(id);
  emit();
}

export async function uploadImage(id: string, file: File) {
  const preview = uploads.get(id)?.preview ?? URL.createObjectURL(file);
  const update = (patch: Partial<Upload>) => {
    const upload = uploads.get(id);
    if (!upload) return;
    uploads.set(id, { ...upload, ...patch });
    emit();
  };

  uploads.set(id, { file, preview, progress: 0, failed: false });
  emit();
  try {
    const url = await handleImageUpload(file, ({ progress }) =>
      update({ progress }),
    );
    removeUpload(id);
    return url;
  } catch {
    update({ failed: true, progress: 0 });
    return null;
  }
}
