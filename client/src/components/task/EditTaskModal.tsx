import { useState, type SubmitEvent } from 'react';
import { Modal } from '../ui/Modal';
import { Task } from '../../domain/models/Task';
import styles from './EditTaskModal.module.css';

type EditTaskModalProps = {
  task: Task;
  onSave: (updatedTask: Task) => void;
  onClose: () => void;
};

export function EditTaskModal({ task, onSave, onClose }: EditTaskModalProps) {
  const [title, setTitle] = useState(task.title);
  const [dueDate, setDueDate] = useState(task.dueDate || '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const updatedTask = task.update({
        title,
        dueDate
      });
      onSave(updatedTask);
      onClose();
    } catch (err) {
      setError((err as Error).message);
    }
  };

return (
    <Modal title="タスクの編集" onClose={onClose} data-testid="edit-task-modal">
      <form onSubmit={handleSubmit} noValidate>
        <div className={styles.formGroup}>
          <label htmlFor="edit-task-title">タイトル</label>
          <input
            id="edit-task-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={error !== null}
            aria-describedby={error ? 'edit-task-title-error' : undefined}
            autoFocus
            data-testid="edit-task-title-input"
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            data-testid="edit-task-due-date-input"
          />
          {error && (
            <p id="edit-task-title-error" role="alert" className={styles.errorMessage} data-testid="edit-error-message">
              {error}
            </p>
          )}
        </div>

        <div className={styles.modalActions}>
          <button type="button" onClick={onClose} data-testid="cancel-edit-button">
            キャンセル
          </button>
          <button type="submit" data-testid="save-task-button">保存</button>
        </div>
      </form>
    </Modal>
  );
}