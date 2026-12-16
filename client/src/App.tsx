import { useState, type SubmitEvent } from 'react';
import { Task } from './domain/models/Task';
import { EditTaskModal } from './components/task/EditTaskModal';
import { DeleteTaskModal } from './components/task/DeleteTaskModal';
import styles from './App.module.css';

function App() {
  const [input, setInput] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const newTask: Task = Task.create({
        title: input,
      });

      setTasks((prev) => [newTask, ...prev]);
      setInput('');
      setError(null);
    } catch (err) {
      setError((err as Error).message);
      return;
    }
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
  };

  const handleDeleteTask = (taskToDelete: Task) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskToDelete.id));
    setDeletingTask(null);
  }

  return (
    <main className={styles.container}>
      <h1>タスク管理</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          className={styles.input}
          type="text"
          placeholder="タスクを入力"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit">追加</button>
      </form>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}

      <ul aria-label="タスク一覧" className={styles.taskList}>
        {tasks.map((task) => (
          <li key={task.id}>
            <span data-testid="task-title">{task.title}</span>
            <button type="button" onClick={() => { 
                setError(null);
                setEditingTask(task);
              }}
            >
              編集
            </button>
            <button type="button" onClick={() => { 
                setError(null);
                setDeletingTask(task);
              }}
            >
              削除
            </button>
          </li>
        ))}
      </ul>

      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onSave={handleUpdateTask}
          onClose={() => setEditingTask(null)}
        />
      )}

      {deletingTask && (
        <DeleteTaskModal
          task={deletingTask}
          onDelete={() => handleDeleteTask(deletingTask)}
          onClose={() => setDeletingTask(null)}
        />
      )}
    </main>
  );
}

export default App;