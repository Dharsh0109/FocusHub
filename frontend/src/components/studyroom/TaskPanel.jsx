import { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { tasksApi } from '../../services/api';
import { PRIORITY_COLORS } from '../../utils/helpers';
import { toast } from 'react-toastify';

export default function TaskPanel({ roomId }) {
  const { data: tasks, loading, refetch } = useFetch(() => tasksApi.list(roomId), [roomId]);
  const [newTask, setNewTask] = useState('');
  const [priority, setPriority] = useState('medium');
  const [submitting, setSubmitting] = useState(false);

  const addTask = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setSubmitting(true);
    try {
      await tasksApi.create({ title: newTask.trim(), priority, roomId });
      setNewTask('');
      refetch();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTask = async (task) => {
    try {
      await tasksApi.update(task.id, { completed: !task.completed });
      refetch();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteTask = async (id) => {
    try {
      await tasksApi.delete(id);
      refetch();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const pending = (tasks || []).filter((t) => !t.completed);
  const done = (tasks || []).filter((t) => t.completed);

  return (
    <div className="card flex flex-col gap-4">
      <h3 className="font-semibold text-sm text-gray-400 uppercase tracking-wide">
        ✅ Tasks
        {tasks && (
          <span className="ml-2 text-gray-600 normal-case font-normal">
            {pending.length} pending · {done.length} done
          </span>
        )}
      </h3>

      {/* Add task form */}
      <form onSubmit={addTask} className="flex gap-2">
        <input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Add a task..."
          className="input flex-1 text-sm py-1.5"
          maxLength={120}
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="input w-24 text-sm py-1.5"
        >
          <option value="low">Low</option>
          <option value="medium">Med</option>
          <option value="high">High</option>
        </select>
        <button
          type="submit"
          disabled={submitting || !newTask.trim()}
          className="btn-primary px-3 py-1.5 text-sm disabled:opacity-40"
        >
          {submitting ? '…' : '+'}
        </button>
      </form>

      {/* Task list */}
      <div className="space-y-2 max-h-72 overflow-y-auto">
        {loading && (
          <>
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-9 bg-gray-800 rounded-lg animate-pulse" />
            ))}
          </>
        )}

        {!loading && tasks?.length === 0 && (
          <p className="text-gray-600 text-sm text-center py-6">
            No tasks yet — add one above!
          </p>
        )}

        {/* Pending tasks */}
        {pending.map((task) => (
          <TaskRow key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
        ))}

        {/* Completed tasks */}
        {done.length > 0 && (
          <>
            <p className="text-xs text-gray-600 pt-1">Completed</p>
            {done.map((task) => (
              <TaskRow key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function TaskRow({ task, onToggle, onDelete }) {
  return (
    <div className="flex items-center gap-2 p-2 bg-gray-800 rounded-lg group hover:bg-gray-750 transition-colors">
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task)}
        className="accent-primary-500 w-4 h-4 cursor-pointer shrink-0"
      />
      <span
        className={`flex-1 text-sm min-w-0 truncate ${
          task.completed ? 'line-through text-gray-500' : 'text-gray-200'
        }`}
        title={task.title}
      >
        {task.title}
      </span>
      <span className={`badge shrink-0 ${PRIORITY_COLORS[task.priority]}`}>
        {task.priority}
      </span>
      <button
        onClick={() => onDelete(task.id)}
        className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 text-xs transition-opacity shrink-0 px-1"
        title="Delete task"
      >
        ✕
      </button>
    </div>
  );
}
