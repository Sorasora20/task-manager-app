import { useState, type SubmitEvent } from 'react';
import { validateTaskTitle } from './domain/validateTaskTitle';
import styles from './App.module.css';

type Task = {
  id: string;
  title: string;
};

function App() {
  const [input, setInput] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const result = validateTaskTitle(input);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: result.value,
    };

    setTasks((prev) => [newTask, ...prev]);
    setInput('');
    setError(null);
  };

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

      <ul aria-label="タスク一覧">
        {tasks.map((task) => (
          <li key={task.id}>{task.title}</li>
        ))}
      </ul>
    </main>
  );
}

export default App;