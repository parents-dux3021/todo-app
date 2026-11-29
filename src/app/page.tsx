"use client";

import React, { useState, useEffect } from "react";
import { Todo, FilterStatus } from "@/types/todo";
import { todoStorage } from "@/lib/storage";
import TodoInput from "@/components/TodoInput";
import TodoItem from "@/components/TodoItem";
import { CheckCircle2, ListTodo, Sparkles } from "lucide-react";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [isLoaded, setIsLoaded] = useState(false);

  // 저장소에서 할 일 목록 읽어오기
  useEffect(() => {
    async function loadData() {
      const savedTodos = await todoStorage.getTodos();
      setTodos(savedTodos);
      setIsLoaded(true);
    }
    loadData();
  }, []);

  // 할 일이 변경될 때마다 자동 저장하기
  useEffect(() => {
    if (isLoaded) {
      todoStorage.saveTodos(todos);
    }
  }, [todos, isLoaded]);

  // 새로운 할 일 추가하기
  const handleAddTodo = (text: string) => {
    const newTodo: Todo = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      text,
      completed: false,
      createdAt: Date.now(),
    };
    setTodos((prev) => [newTodo, ...prev]);
  };

  // 완료 상태 토글(전환)하기
  const handleToggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  // 할 일 삭제하기
  const handleDeleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  // 할 일 내용 수정하기
  const handleEditTodo = (id: string, newText: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, text: newText } : todo
      )
    );
  };

  // 완료된 항목 전체 삭제
  const handleClearCompleted = () => {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  };

  // 필터에 따른 목록 계산
  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  const remainingCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 py-10 px-4 sm:px-6">
      <div className="max-w-xl mx-auto">
        {/* 상단 헤더 카드 */}
        <header className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-2xl mb-3 shadow-sm">
            <ListTodo className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
            내 할 일 관리
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center justify-center gap-1">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>오늘도 활기찬 하루를 계획해 보세요!</span>
          </p>
        </header>

        {/* 본문 메인 박스 */}
        <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700/60 p-6 sm:p-8">
          {/* 할 일 입력창 */}
          <TodoInput onAddTodo={handleAddTodo} />

          {/* 상태 필터 탭 */}
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-4 mb-4 text-sm">
            <div className="flex gap-1.5 bg-gray-100 dark:bg-gray-700/60 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  filter === "all"
                    ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-xs"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                }`}
              >
                전체 ({todos.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter("active")}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  filter === "active"
                    ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-xs"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                }`}
              >
                진행 중 ({remainingCount})
              </button>
              <button
                type="button"
                onClick={() => setFilter("completed")}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  filter === "completed"
                    ? "bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-xs"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                }`}
              >
                완료 ({completedCount})
              </button>
            </div>

            {/* 완료 항목 일괄 정리 */}
            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleClearCompleted}
                className="text-xs text-red-500 hover:text-red-700 transition underline underline-offset-4"
              >
                완료 정리
              </button>
            )}
          </div>

          {/* 할 일 목록 영역 */}
          <div className="space-y-2.5">
            {!isLoaded ? (
              <div className="text-center py-12 text-gray-400 text-sm">
                저장된 할 일을 불러오는 중입니다...
              </div>
            ) : filteredTodos.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                <CheckCircle2 className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                  {filter === "all"
                    ? "등록된 할 일이 없습니다."
                    : filter === "active"
                    ? "진행 중인 할 일이 없습니다."
                    : "완료된 할 일이 없습니다."}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  위 입력창에 새로운 할 일을 등록해 보세요!
                </p>
              </div>
            ) : (
              filteredTodos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggle={handleToggleTodo}
                  onDelete={handleDeleteTodo}
                  onEdit={handleEditTodo}
                />
              ))
            )}
          </div>

          {/* 하단 요약 문구 */}
          {todos.length > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-700/60 flex items-center justify-between text-xs text-gray-400">
              <span>남은 할 일: {remainingCount}개</span>
              <span>총 {todos.length}개 중 {completedCount}개 완료</span>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
