import "server-only";
import { env } from "@/server/env";

/**
 * =============================================================================
 * Google Drive — acesso ao conteúdo do vídeo (somente servidor).
 * -----------------------------------------------------------------------------
 * LIMITAÇÃO TÉCNICA DO GOOGLE DRIVE
 *   O player embutido oficial (/preview) roda num <iframe> de outra origem e
 *   NÃO expõe nenhuma API de eventos: é impossível saber a posição/duração do
 *   vídeo a partir da nossa página. Sem posição real, não há regra dos 80%
 *   nem retomada.
 *
 * SOLUÇÃO ADOTADA
 *   Transmitimos o arquivo (por demanda, com suporte a Range/seek) para um
 *   <video> HTML5 nosso, por meio de um proxy de streaming no servidor. O vídeo
 *   continua hospedado no Drive — nada é baixado nem armazenado no servidor;
 *   os bytes apenas atravessam a requisição.
 *
 *   1) GOOGLE_DRIVE_API_KEY configurada (recomendado, confiável):
 *        https://www.googleapis.com/drive/v3/files/{id}?alt=media&key=...
 *   2) Sem API key (melhor esforço): endpoint público de download
 *        https://drive.usercontent.google.com/download?id={id}&export=download&confirm=t
 *      Pode falhar em arquivos grandes/limites de cota do Google.
 *   3) Se o stream falhar, o cliente cai para o iframe /preview (reprodução
 *      garantida, porém conclusão apenas manual — ver LessonPlayer).
 *
 *   Requisito: o arquivo precisa estar compartilhado como
 *   "Qualquer pessoa com o link pode ver".
 * =============================================================================
 */

export function hasDriveApiKey(): boolean {
  return env().GOOGLE_DRIVE_API_KEY.length > 0;
}

function upstreamUrl(fileId: string): string {
  const key = env().GOOGLE_DRIVE_API_KEY;
  const id = encodeURIComponent(fileId);
  return key
    ? `https://www.googleapis.com/drive/v3/files/${id}?alt=media&supportsAllDrives=true&key=${encodeURIComponent(key)}`
    : `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`;
}

/** Cabeçalhos repassados do Drive para o navegador. */
const PASSTHROUGH_HEADERS = ["content-type", "content-length", "content-range", "accept-ranges", "last-modified", "etag"];

export class DriveStreamError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

/**
 * Abre um stream do arquivo no Drive repassando o cabeçalho Range.
 * Retorna uma Response pronta para ser devolvida ao navegador.
 */
export async function streamDriveFile(fileId: string, range: string | null, signal?: AbortSignal): Promise<Response> {
  const upstream = await fetch(upstreamUrl(fileId), {
    headers: range ? { Range: range } : {},
    redirect: "follow",
    cache: "no-store",
    signal,
  });

  if (!upstream.ok && upstream.status !== 206) {
    throw new DriveStreamError(`Drive respondeu ${upstream.status}`, upstream.status === 404 ? 404 : 502);
  }

  const contentType = upstream.headers.get("content-type") ?? "";
  // Página HTML = aviso de vírus/cota/login do Google, não o vídeo.
  if (contentType.includes("text/html")) {
    await upstream.body?.cancel();
    throw new DriveStreamError("O Google Drive não liberou o arquivo para streaming direto.", 502);
  }

  const headers = new Headers();
  for (const name of PASSTHROUGH_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (!headers.has("accept-ranges")) headers.set("accept-ranges", "bytes");
  headers.set("cache-control", "private, max-age=0, no-store");
  headers.set("x-content-type-options", "nosniff");

  return new Response(upstream.body, { status: upstream.status, headers });
}

/**
 * Obtém a duração do vídeo pelos metadados do Drive (requer API key).
 * Usado no cadastro de aulas para preencher `duration` automaticamente.
 */
export async function fetchDriveVideoDuration(fileId: string): Promise<number | null> {
  const key = env().GOOGLE_DRIVE_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=videoMediaMetadata(durationMillis),mimeType&supportsAllDrives=true&key=${encodeURIComponent(key)}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { videoMediaMetadata?: { durationMillis?: string } };
    const ms = Number(data.videoMediaMetadata?.durationMillis);
    return Number.isFinite(ms) && ms > 0 ? Math.round(ms / 1000) : null;
  } catch {
    return null;
  }
}
