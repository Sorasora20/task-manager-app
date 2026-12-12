import { useState } from 'react';

function App() {
  const [input, setInput] = useState('');
  const [tasks, setTasks] = useState<string[]>([]);

  const handleAdd = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setTasks([...tasks, trimmed]);
    setInput('');
  };

  return (
    <main>
      <h1>タスク管理</h1>
      <div>
        <input
          type="text"
          placeholder="タスクを入力"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="button" onClick={handleAdd}>
          追加
        </button>
      </div>
      <ul>
        {tasks.toReversed().map((task, index) => (
          <li key={index}>{task}</li>
        ))}
      </ul>
    </main>
  );
}

export default App;