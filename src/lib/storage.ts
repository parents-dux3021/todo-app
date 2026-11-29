import { Todo } from "@/types/todo";

const STORAGE_KEY = "tauri_nextjs_todos";
let dbInstance: any = null;

// Tauri 환경인지 확인하고 SQLite 데이터베이스 객체 가져오기
async function getDb() {
  if (typeof window === "undefined") return null;

  // 이미 연결된 인스턴스가 있으면 재사용
  if (dbInstance) return dbInstance;

  try {
    // Tauri 환경일 때만 동적으로 SQLite 플러그인 로드
    const isTauri = "__TAURI_INTERNALS__" in window;
    if (isTauri) {
      const Database = (await import("@tauri-apps/plugin-sql")).default;
      const db = await Database.load("sqlite:todos.db");
      
      // 테이블 생성 (없으면 생성)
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
    console.warn("SQLite 로드 실패 또는 브라우저 환경: 로컬스토리지 모드로 작동합니다.", error);
  }
  return null;
}

export const todoStorage = {
  // 할 일 목록 불러오기
  async getTodos(): Promise<Todo[]> {
    if (typeof window === "undefined") return [];

    try {
      const db = await getDb();
      if (db) {
        // SQLite에서 불러오기
        const rows: any[] = await db.select(
          "SELECT id, text, completed, createdAt FROM todos ORDER BY createdAt DESC"
        );
        return rows.map((r) => ({
          id: r.id,
          text: r.text,
          completed: Boolean(r.completed),
          createdAt: Number(r.createdAt),
        }));
      }

      // 일반 브라우저 환경: localStorage 사용
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("할 일 목록 불러오기 실패:", error);
      return [];
    }
  },

  // 할 일 목록 저장하기
  async saveTodos(todos: Todo[]): Promise<void> {
    if (typeof window === "undefined") return;

    try {
      const db = await getDb();
      if (db) {
        // SQLite 트랜잭션 또는 일괄 업데이트
        // 현재 목록과 비교하여 동기화하거나 교체
        await db.execute("DELETE FROM todos");
        for (const todo of todos) {
          await db.execute(
            "INSERT INTO todos (id, text, completed, createdAt) VALUES ($1, $2, $3, $4)",
            [todo.id, todo.text, todo.completed ? 1 : 0, todo.createdAt]
          );
        }
        return;
      }

      // 일반 브라우저 환경: localStorage에 저장
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (error) {
      console.error("할 일 목록 저장 실패:", error);
    }
  },
};
