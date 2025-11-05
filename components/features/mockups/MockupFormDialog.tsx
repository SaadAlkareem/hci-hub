// (1) 必要なモジュールをインポート
"use client"; // クライアントサイドで動作

import * as React from "react";
import { useState } from "react";
import { toast } from "sonner"; // 通知（トースト）表示用

// ダイアログ表示用のUI部品
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
// (2) さっき作った MockupForm コンポーネントと、そのフォーム値の型をインポート
import { MockupForm, type MockupFormValues } from "./MockupForm";
// (3) Phase 5 で作ったデータ作成・更新用のフックをインポート
import { useCreateMockup, useUpdateMockup } from "@/lib/hooks/use-mockups";
// (4) Mockup データ型をインポート
import type { Mockup, CreateMockupData } from "@/lib/types/database"; // CreateMockupData もインポート

// (5) このコンポーネントが受け取る Props (引数) の型定義
interface MockupFormDialogProps {
  projectId: string; // ★★★どのプロジェクトに追加/編集するかを知るために必須★★★
  mockup?: Mockup | null; // 編集する場合の既存データ (任意)
  trigger?: React.ReactNode; // ダイアログを開くためのボタンなど (任意)
  open?: boolean; // ダイアログの開閉状態を親から制御する場合 (任意)
  onOpenChange?: (open: boolean) => void; // ダイアログの開閉状態が変わったときに親に通知 (任意)
  onSuccess?: (mockup: Mockup) => void; // 保存が成功したときに親に通知 (任意)
}

// --- ここから MockupFormDialog コンポーネント本体 ---
export function MockupFormDialog({
  projectId, // projectId を受け取る
  mockup,
  trigger,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  onSuccess,
}: MockupFormDialogProps) {
  // mockup データがあれば編集モード、なければ新規作成モード
  const isEditMode = !!mockup;
  // ダイアログの開閉状態を管理 (親から制御されなければ内部で持つ)
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setIsOpen = controlledOnOpenChange || setInternalOpen;

  // (6) Phase 5 で作ったデータ操作フックを呼び出す
  // projectId が必要！
  const createMutation = useCreateMockup(projectId);
  // 更新フックには mockupId も必要だが、編集モードでなければ空文字でOK
  const updateMutation = useUpdateMockup(projectId, mockup?.id || '');

  // (7) MockupForm からデータが渡されたときの処理 (onSubmit)
  const handleSubmit = async (data: MockupFormValues) => {
    if (isEditMode && mockup) { // 編集モードの場合
      // 更新ミューテーションを実行
      // description が null や undefined の可能性もあるが、 ?.trim() で安全
      updateMutation.mutate(
        {
          title: data.title,
          description: data.description?.trim() === '' ? null : data.description,
          figma_url: data.figma_url,
          type: data.type,
        },
        {
          onSuccess: (updatedMockup) => {
            toast.success('Mockup updated successfully!');
            setIsOpen(false);
            onSuccess?.(updatedMockup);
          },
          onError: (error) => {
            toast.error(`Failed to update mockup: ${error.message}`);
          },
        }
      );
    } else { // 新規作成モードの場合
      // ↓↓↓ ここを修正しました ↓↓↓
      // description が null や undefined でないことを確認してから trim() を呼ぶ
      let finalDescription: string | null = null;
      if (data.description) { // null や undefined ではない場合
        const trimmed = data.description.trim();
        if (trimmed !== '') { // 空文字列でなければ
          finalDescription = trimmed;
        }
      }
      
      const dataForCreate: CreateMockupData = {
        title: data.title,
        description: finalDescription, // 整形後の description を使う
        figma_url: data.figma_url,
        type: data.type,
      };
      // ↑↑↑ ここまで修正 ↑↑↑

      // 作成ミューテーションを実行
      createMutation.mutate(dataForCreate, { 
        onSuccess: (newMockup) => {
          toast.success('Mockup created successfully!');
          setIsOpen(false);
          onSuccess?.(newMockup);
        },
        onError: (error) => {
          toast.error(`Failed to create mockup: ${error.message}`);
        },
      });
    }
  };

  // キャンセルボタンが押されたときの処理
  const handleCancel = () => {
    setIsOpen(false); // ダイアログを閉じる
  };

  // 保存中かどうかを判定
  const isLoading = createMutation.isPending || updateMutation.isPending;

  // (8) ここから下がダイアログの「見た目」を定義する JSX コードです
  return (
    // Dialog コンポーネント (shadcn/ui) を使用
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {/* trigger があれば、それをダイアログを開くボタンとして使う */}
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}

      {/* ダイアログの中身 */}
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto"> {/* サイズ調整 */}
        {/* ダイアログのヘダー (タイトルと説明文) */}
        <DialogHeader>
          <DialogTitle>
            {/* 編集モードか新規作成かでタイトルを変える */}
            {isEditMode ? 'Edit Mockup' : 'Add New Mockup'}
          </DialogTitle>
          <DialogDescription>
            {/* 編集モードか新規作成かで説明文を変える */}
            {isEditMode
              ? 'Update the details for this Figma mockup.'
              : 'Add a new Figma mockup link to your project.'}
          </DialogDescription>
        </DialogHeader>

        {/* (9) ダイアログの本体部分に MockupForm を表示 */}
        <div className="mt-4">
          <MockupForm // ProjectForm から MockupForm に変更
            mockup={mockup} // 編集データを渡す (project から mockup に変更)
            onSubmit={handleSubmit} // ↑で定義した handleSubmit 関数を渡す
            onCancel={handleCancel} // ↑で定義した handleCancel 関数を渡す
            isLoading={isLoading} // 保存中フラグを渡す
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

