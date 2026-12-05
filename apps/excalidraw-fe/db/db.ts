import { Shapes } from '@/draw/types';
import Dexie, { type Table } from 'dexie';

export interface Drawing {
  id: string;
  name: string;
  elements: Shapes;
  appState: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}

export interface Setting {
  key: string;
  value: unknown;
}

class ExcalidrawDB extends Dexie {
  drawings!: Table<Drawing, string>;
  settings!: Table<Setting, string>;

  constructor() {
    super('DravoDB');

    this.version(1).stores({
      drawings: 'id, name, createdAt, updatedAt',
      settings: 'key',
    });
  }
}

export const db = new ExcalidrawDB();
