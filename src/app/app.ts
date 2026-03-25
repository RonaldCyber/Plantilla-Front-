import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Task {
  id: number;
  name: string;
  duration: number;
  done: boolean;
}

@Component({
  standalone: true,
  selector: 'app-root',
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  readonly newTaskName = signal('');
  readonly tasks = signal<Task[]>([]);
  readonly activeTaskId = signal<number | null>(null);
  readonly seconds = signal(0);
  private timerId: ReturnType<typeof setInterval> | null = null;

  addTask(): void {
    const name = this.newTaskName().trim();
    if (!name) return;

    const nextId = this.tasks().length ? Math.max(...this.tasks().map(t => t.id)) + 1 : 1;
    this.tasks.update(tasks => [...tasks, { id: nextId, name, duration: 0, done: false }]);
    this.newTaskName.set('');
  }

  startTask(task: Task): void {
    if (this.activeTaskId() !== null || task.done) return;

    this.activeTaskId.set(task.id);
    this.seconds.set(task.duration);

    this.timerId = setInterval(() => {
      this.seconds.update(sec => sec + 1);
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  finalizar(): void {
    const activeId = this.activeTaskId();
    if (activeId === null) return;

    this.stopTimer();

    this.tasks.update(tasks =>
      tasks.map(task =>
        task.id === activeId
          ? { ...task, duration: this.seconds(), done: true }
          : task
      )
    );

    this.activeTaskId.set(null);
    this.seconds.set(0);
  }

  get activeTask(): Task | null {
    return this.tasks().find(task => task.id === this.activeTaskId()) ?? null;
  }

  get completedCount(): number {
    return this.tasks().filter(t => t.done).length;
  }

  get totalTime(): number {
    return this.tasks().reduce((sum, t) => sum + t.duration, 0);
  }

  get averageTime(): number {
    const count = this.completedCount;
    return count ? Math.floor(this.totalTime / count) : 0;
  }

  calculateDailyProgress(): number {
    const goal = 8 * 3600; // 8 horas en segundos
    return Math.min(100, Math.floor((this.totalTime / goal) * 100));
  }

  get completedTasks(): Task[] {
    return this.tasks().filter(t => t.done);
  }

  formatTime(sec: number): string {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
  }
  cleanHistory(): void {
    if (confirm('¿Seguro que quieres limpiar el historial? Esta acción no se puede deshacer.')) {
      this.tasks.set([]);
      this.activeTaskId.set(null);
      this.seconds.set(0);
    }
  }
}