export async function fetchJsonSafe<T = Record<string, unknown>>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, options);
  const rawText = await res.text();
  const trimmed = rawText.trim();

  if (
    trimmed.startsWith('<!doctype') ||
    trimmed.startsWith('<!DOCTYPE') ||
    trimmed.startsWith('<html') ||
    trimmed.startsWith('<HTML')
  ) {
    throw new Error(
      `Dịch vụ AI trực tuyến tạm thời chưa phản hồi được (HTTP ${res.status}).`
    );
  }

  let data: unknown = null;
  if (trimmed.length > 0) {
    try {
      data = JSON.parse(trimmed);
    } catch {
      throw new Error(
        `Không nhận được dữ liệu hợp lệ từ máy chủ AI (HTTP ${res.status}).`
      );
    }
  }

  if (!res.ok) {
    const errMsg =
      typeof data === 'object' &&
      data !== null &&
      'error' in data &&
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Yêu cầu thất bại (HTTP ${res.status}).`;
    throw new Error(errMsg);
  }

  return data as T;
}
