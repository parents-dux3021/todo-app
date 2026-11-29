"use client";

import React, { useState, useRef, useEffect } from "react";
import { Todo } from "@/types/todo";
import { Check, Trash2, Edit2, X, CheckSquare, Square } from "lucide-react";

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, newText: string) => void;
}

export default function TodoItem({ todo, onToggle, onDelete, onEdit }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
    }
  }, [isEditing]);

  const handleSaveEdit = () => {
    if (editText.trim() && editText !== todo.text) {
      onEdit(todo.id, editText.trim());
    } else {
      setEditText(todo.text);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveEdit();
    } else if (e.key === "Escape") {
      setEditText(todo.text);
      setIsEditing(false);
    }
  };

  const formattedDate = new Date(todo.createdAt).toLocaleDateString("ko-KR", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={`group flex items-center justify-between p-4 rounded-xl border transition-all duration-200 ${
        todo.completed
          ? "bg-gray-50/70 dark:bg-gray-800/40 border-gray-200/60 dark:border-gray-800"
          : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-sm hover:shadow"
      }`}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0 mr-3">
        {/* 완료 체크 버튼 */}
        <button
          type="button"
          onClick={() => onToggle(todo.id)}
          className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition flex-shrink-0"
          title={todo.completed ? "미완료로 변경" : "완료로 변경"}
        >
          {todo.completed ? (
            <CheckSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          ) : (
            <Square className="w-5 h-5" />
          )}
        </button>

        {/* 텍스트 영역 또는 수정 입력창 */}
        {isEditing ? (
          <input
            ref={editInputRef}
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={handleSaveEdit}
            onKeyDown={handleKeyDown}
            className="flex-1 px-2 py-1 rounded border border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none"
          />
        ) : (
          <div className="flex flex-col min-w-0">
            <span
              className={`text-sm md:text-base break-words cursor-pointer select-none transition ${
                todo.completed
                  ? "line-through text-gray-400 dark:text-gray-500"
                  : "text-gray-800 dark:text-gray-200"
              }`}
              onClick={() => onToggle(todo.id)}
            >
              {todo.text}
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              {formattedDate}
            </span>
          </div>
        )}
      </div>

      {/* 조작 버튼 (수정, 삭제) */}
      <div className="flex items-center gap-1 flex-shrink-0 opacity-80 group-hover:opacity-100 transition">
        {isEditing ? (
          <button
            type="button"
            onClick={handleSaveEdit}
            className="p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-950/30 rounded-lg transition"
            title="저장"
          >
            <Check className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
            title="수정"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => onDelete(todo.id)}
          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition"
          title="삭제"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
