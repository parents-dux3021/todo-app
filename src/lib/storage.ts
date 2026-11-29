import { Todo } from "@/types/todo";

const STORAGE_KEY = "tauri_nextjs_todos";
let dbInstance: any = null;

// Tauri SQLite 데이터베이스 연결
async function getDb() {
  if (typeof window === "undefined") return null;
  if (dbInstance) return dbInstance;

  try {
    const isTauri = "__TAURI_INTERNALS__" in window;
    if (isTauri) {
      const Database = (await import("@tauri-apps/plugin-sql")).default;
      const db = await Database.load("sqlite:todos.db");
      
      // 테이블 생성
      await db.execute(`
        CREATE TABLE IF NOT EXISTS todos (
          id TEXT PRIMARY KEY,
          text TEXT NOT NULL,
          completed INTEGER NOT NULL,
          createdAt INTEGER NOT NULL
        );
      `);
      dbInstance = db;
      return dbInstance;
    }
  } catch (error) {
    console.error("Tauri SQLite 초기화 에러:", error);
  }
  return null;
}

export const todoStorage = {
  // 할 일 목록 불러오기
  async getTodos(): Promise<Todo[]> {
    if (typeof window === "undefined") return [];

    let todos: Todo[] = [];

    // 1. SQLite에서 데이터 조회 시도
    try {
      const db = await getDb();
      if (db) {
        const rows: any[] = await db.select(
          "SELECT id, text, completed, createdAt FROM todos ORDER BY createdAt DESC"
        );
        if (rows && rows.length > 0) {
          return rows.map((r) => ({
            id: r.id,
            text: r.text,
            completed: Boolean(r.completed),
            createdAt: Number(r.createdAt),
          }));
        }
      }
    } catch (error) {
      console.error("SQLite 조회 실패:", error);
    }

    // 2. 브라우저 로컬 스토리지(localStorage)에서 조회
    try {
      const localData = localStorage.getItem(STORAGE_KEY);
      if (localData) {
        todos = JSON.parse(localData);
      }
    } catch (error) {
      console.error("localStorage 조회 실패:", error);
    }

    return todos;
  },

  // 할 일 목록 저장하기
  async saveTodos(todos: Todo[]): Promise<void> {
    if (typeof window === "undefined") return;

    // 1. 항상 로컬 스토리지에 즉각 백업 보존
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (e) {
      console.error("localStorage 백업 실패:", e);
    }

    // 2. Tauri 환경이면 SQLite에도 영구 기록
    try {
      const db = await getDb();
      if (db) {
        await db.execute("DELETE FROM todos;");
        for (const todo of todos) {
          await db.execute(
            "INSERT INTO todos (id, text, completed, createdAt) VALUES ($1, $2, $3, $4);",
            [todo.id, todo.text, todo.completed ? 1 : 0, todo.createdAt]
          );
        }
      }
    } catch (error) {
      console.error("SQLite 저장 실패:", error);
    }
  },
};
