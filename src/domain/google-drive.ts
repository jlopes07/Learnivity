/**
 * =============================================================================
 * Google Drive — interpretação e validação de links (módulo puro).
 * -----------------------------------------------------------------------------
 * Formatos aceitos:
 *   https://drive.google.com/file/d/<ID>/view?usp=sharing
 *   https://drive.google.com/file/d/<ID>/preview
 *   https://drive.google.com/open?id=<ID>
 *   https://drive.google.com/uc?id=<ID>&export=download
 *   https://drive.usercontent.google.com/download?id=<ID>
 * =============================================================================
 */

const DRIVE_HOSTS = new Set(["drive.google.com", "docs.google.com", "drive.usercontent.google.com"]);
const FILE_ID_PATTERN = /^[A-Za-z0-9_-]{20,}$/;

/** Extrai o ID do arquivo de um link do Drive. Retorna null se inválido. */
export function extractDriveFileId(rawUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (url.protocol !== "https:" || !DRIVE_HOSTS.has(url.hostname)) return null;

  const pathMatch = url.pathname.match(/\/file\/d\/([^/]+)/);
  const candidate = pathMatch?.[1] ?? url.searchParams.get("id");

  return candidate && FILE_ID_PATTERN.test(candidate) ? candidate : null;
}

export function isValidDriveUrl(rawUrl: string): boolean {
  return extractDriveFileId(rawUrl) !== null;
}

/** Link canônico salvo no banco (normaliza variações do mesmo arquivo). */
export function canonicalDriveUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${fileId}/view`;
}

/** URL do player embutido oficial do Drive (fallback, sem acesso à posição). */
export function drivePreviewUrl(fileId: string): string {
  return `https://drive.google.com/file/d/${fileId}/preview`;
}
