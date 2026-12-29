import type { ValidationResult } from './validateTaskTitle';

export function validateDueDate(
  rawDueDate?: string
): ValidationResult {
  // 未指定・空文字は「期限なし」として許可
  if (!rawDueDate || rawDueDate.trim() === '') {
    return { ok: true, value: undefined };
  }

  const trimmed = rawDueDate.trim();

  // YYYY-MM-DD 形式チェック
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return { ok: false, error: '締め切り日は YYYY-MM-DD 形式で入力してください' };
  }

  // 実在する日付かチェック（例: 2026-02-30 を弾く）
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return { ok: false, error: '存在しない日付が指定されています' };
  }

  return { ok: true, value: trimmed };
}