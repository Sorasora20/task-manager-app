import { validateTaskTitle } from '../validateTaskTitle';

export interface TaskProps {
  id: string;
  title: string;
}

export class Task {
  readonly id: string;
  readonly title: string;

  constructor(props: TaskProps) {
    // 既存のバリデーションを通し、不正な状態のTaskが作られるのを防ぐ
    const titleError = validateTaskTitle(props.title);
    if (titleError.ok === false) {
      throw new Error(titleError.error);
    }

    this.id = props.id;
    this.title = props.title.trim();
  }

  // ==========================================
  // 1. 生成用メソッド（ファクトリ）
  // ==========================================

  /** 新規タスク作成時（IDや初期ステータスを自動セット） */
  static create(params: { title: string }): Task {
    return new Task({
      id: crypto.randomUUID(),
      title: params.title,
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

  // ==========================================
  // 4. 外部出力用の変換
  // ==========================================

  /** API送信やJSON.stringify用にプレーンなオブジェクトへ戻す */
  toJSON(): TaskProps {
    return {
      id: this.id,
      title: this.title,
    };
  }
}