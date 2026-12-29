import { validateTaskTitle } from '../validateTaskTitle';
import { validateDueDate } from '../validateDueDate';

export interface TaskProps {
  id: string;
  title: string;
  dueDate?: string; // 締め切り日を追加
}

export class Task {
  readonly id: string;
  readonly title: string;
  readonly dueDate?: string; // 締め切り日を追加

  constructor(props: TaskProps) {
    // 既存のバリデーションを通し、不正な状態のTaskが作られるのを防ぐ
    const titleResult = validateTaskTitle(props.title);
    if (!titleResult.ok) {
      throw new Error(titleResult.error);
    } else if (titleResult.value !== undefined) {
      this.title = titleResult.value; // trim済み
    }

    const dueDateResult = validateDueDate(props.dueDate);
    if (!dueDateResult.ok) {
      throw new Error(dueDateResult.error);
    }

    this.id = props.id;
    this.title = props.title.trim();
    this.dueDate = dueDateResult.value; // trim済み or undefined
  }

  // ==========================================
  // 1. 生成用メソッド（ファクトリ）
  // ==========================================

  /** 新規タスク作成時（IDや初期ステータスを自動セット） */
  static create(params: { title: string; dueDate?: string }): Task {
    return new Task({
      id: crypto.randomUUID(),
      title: params.title,
      dueDate: params.dueDate,
    });
  }

  /** APIレスポンスやLocalStorageのJSONから復元する時 */
  static fromJSON(json: TaskProps): Task {
    return new Task(json);
  }

  // ==========================================
  // 3. 状態変更メソッド（新しいインスタンスを返す）
  // ==========================================

  updateTitle(newTitle: string): Task {
    return new Task({
      ...this.toJSON(),
      title: newTitle,
    });
  }

  update(params: { title?: string; dueDate?: string }): Task {
    return new Task({
      ...this.toJSON(),
      ...(params.title !== undefined ? { title: params.title } : {}),
      ...(params.dueDate !== undefined ? { dueDate: params.dueDate } : {}),
  });
  }

  // ==========================================
  // 4. 外部出力用の変換
  // ==========================================

  getFormattedDueDate(): string {
    if (!this.dueDate) {
      return '';
    }
    // "2026-12-31" -> "2026/12/31"
    return this.dueDate.replaceAll('-', '/');
  }
  
  /** API送信やJSON.stringify用にプレーンなオブジェクトへ戻す */
  toJSON(): TaskProps {
    return {
      id: this.id,
      title: this.title,
      dueDate: this.dueDate,
    };
  }
}