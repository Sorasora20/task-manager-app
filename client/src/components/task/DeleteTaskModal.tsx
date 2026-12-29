import { Modal } from '../ui/Modal';
import { Task } from '../../domain/models/Task';
import styles from './DeleteTaskModal.module.css';

type DeleteTaskModalProps = {
  task: Task;
  onDelete: () => void;
  onClose: () => void;
};

export function DeleteTaskModal({ task, onDelete, onClose }: DeleteTaskModalProps) {
return (
    <Modal title="タスクの削除" onClose={onClose}>
      <div className={styles.modalMessage}>
        <p>「{task.title}{task.dueDate && ` (${task.getFormattedDueDate()})` }」を削除します。よろしいですか？</p>
      </div>

      <div className={styles.modalActions}>
        <button type="button" onClick={onClose}>
          キャンセル
        </button>
        <button type="button" onClick={onDelete}>
          確定
        </button>
      </div>
    </Modal>
  );
}