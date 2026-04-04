import { Component, signal, computed } from '@angular/core';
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
  readonly seconds = signal(0);
  private timerId: ReturnType<typeof setInterval> | null = null;
  isRunning = false;

  // Primera tarea pendiente es la activa
  get activeTask(): Task | null {
    return this.tasks().find(t => !t.done) ?? null;
  }

  addTask(): void {
    const name = this.newTaskName().trim();
    if (!name) return;

    const nextId = this.tasks().length
      ? Math.max(...this.tasks().map(t => t.id)) + 1
      : 1;

    this.tasks.update(tasks => [...tasks, { id: nextId, name, duration: 0, done: false }]);
    this.newTaskName.set('');

    // Si no hay timer corriendo, resetea el contador para la nueva tarea activa
    if (!this.isRunning) {
      this.seconds.set(0);
    }
  }

  startTask(): void {
    if (!this.activeTask || this.isRunning) return;

    this.isRunning = true;
    this.timerId = setInterval(() => {
      this.seconds.update(sec => sec + 1);
    }, 1000);
  }

  finalizar(): void {
    if (!this.activeTask) return;

    this.stopTimer();

    const activeId = this.activeTask.id;
    const elapsed = this.seconds();

    // Marca como completada con su duración
    this.tasks.update(tasks =>
      tasks.map(task =>
        task.id === activeId
          ? { ...task, duration: elapsed, done: true }
          : task
      )
    );

    // Resetea para la siguiente tarea
    this.seconds.set(0);
    this.isRunning = false;
  }

  private stopTimer(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  get completedTasks(): Task[] {
    return this.tasks().filter(t => t.done);
  }

  get completedCount(): number {
    return this.completedTasks.length;
  }

  get totalTime(): number {
    return this.completedTasks.reduce((sum, t) => sum + t.duration, 0);
  }

  get averageTime(): number {
    const count = this.completedCount;
    return count ? Math.floor(this.totalTime / count) : 0;
  }

  calculateDailyProgress(): number {
    const goal = 8 * 3600;
    return Math.min(100, Math.floor((this.totalTime / goal) * 100));
  }

  formatTime(sec: number): string {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
  }

  cleanHistory(): void {
    if (confirm('¿Seguro que quieres limpiar? Esta acción no se puede deshacer.')) {
      this.stopTimer();
      this.tasks.set([]);
      this.seconds.set(0);
      this.isRunning = false;
    }
  }
}