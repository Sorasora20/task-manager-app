export const MAX_TASK_TITLE_LENGTH = 100;

export type ValidationResult =
  | { ok: true; value?: string }
  | { ok: false; error: string };

export function validateTaskTitle(rawTitle: string): ValidationResult {
  const trimmed = rawTitle.trim();

  if (trimmed.length === 0) {
    return { ok: false, error: 'タイトルを入力してください' };
  }

  // スプレッド構文で絵文字（サロゲートペア）を1文字としてカウント
  if ([...trimmed].length > MAX_TASK_TITLE_LENGTH) {
    return { ok: false, error: 'タイトルが100字を超えています' };
  }

  return { ok: true, value: trimmed };
}