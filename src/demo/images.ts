export const MAX_IMAGES = 4;
export const MAX_BYTES = 5 * 1024 * 1024;

export async function readLocalImage(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Use somente JPEG, PNG ou WebP. SVG e HTML não são aceitos.');
  if (!file.size || file.size > MAX_BYTES) throw new Error('Cada imagem deve ter até 5 MB e não pode estar vazia.');
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const png = bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71 && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10;
  const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const webp = String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
  if (!(file.type === 'image/png' && png || file.type === 'image/jpeg' && jpeg || file.type === 'image/webp' && webp)) throw new Error('O conteúdo do arquivo não corresponde ao formato de imagem informado.');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    try { await img.decode(); } catch { throw new Error('Não foi possível abrir essa imagem. Escolha outro arquivo.'); }
    if (img.naturalWidth * img.naturalHeight > 24000000) throw new Error('A imagem deve ter no máximo 24 megapixels.');
  } finally { URL.revokeObjectURL(url); }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    reader.readAsDataURL(file);
  });
}
