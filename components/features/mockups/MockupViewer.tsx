// (1) 必要なモジュールをインポートします
"use client"; // クライアントサイドで動作することを示す

import * as React from 'react';
import type { Mockup } from '@/lib/types/database'; // Mockup の型定義
import { Button } from '@/components/ui/button'; // ボタン部品
import { ExternalLink, Maximize, Minimize } from 'lucide-react'; // アイコン

// (2) このコンポーネントが受け取る Props (引数) の型定義
interface MockupViewerProps {
  mockup: Mockup; // 表示する Mockup データ
}

// --- ここから MockupViewer コンポーネント本体 ---
export function MockupViewer({ mockup }: MockupViewerProps) {
  // (3) フルスクリーン表示の状態を管理するための State
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const viewerRef = React.useRef<HTMLDivElement>(null); // iframe を含む div 要素への参照

  // (4) フルスクリーン切り替え関数
  const toggleFullscreen = () => {
    if (!viewerRef.current) return;

    if (!document.fullscreenElement) {
      // フルスクリーンにする
      viewerRef.current.requestFullscreen().catch((err) => {
        alert(`フルスクリーンモードを開始できませんでした: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      // フルスクリーンを解除する
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // (5) フルスクリーン状態が変わった時のイベントリスナー (ESCキー対応など)
  React.useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    // コンポーネントがアンマウントされる時にリスナーを解除
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);


  // (6) ここから下が「見た目」を定義する JSX コードです
  return (
    <div className="border rounded-lg overflow-hidden bg-white dark:bg-slate-900 shadow-md">
      {/* --- ヘッダー部分: タイトル、説明、ボタン --- */}
      <div className="p-4 border-b flex justify-between items-center bg-slate-50 dark:bg-slate-800">
        <div>
          <h2 className="text-lg font-semibold">{mockup.title}</h2>
          {mockup.description && (
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {mockup.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {/* Figma で開くボタン */}
          <Button
            variant="outline"
            size="sm"
            asChild // ボタンをリンクとして機能させる
          >
            <a href={mockup.figma_url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-2 h-4 w-4" />
              Open in Figma
            </a>
          </Button>
          {/* フルスクリーン切り替えボタン */}
          <Button variant="outline" size="sm" onClick={toggleFullscreen}>
            {isFullscreen ? (
              <Minimize className="mr-2 h-4 w-4" />
            ) : (
              <Maximize className="mr-2 h-4 w-4" />
            )}
            {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          </Button>
        </div>
      </div>

      {/* --- Figma 埋め込み部分 --- */}
      {/* ref を設定してフルスクリーンの対象にする */}
      {/* `aspect-video` Tailwind クラスで 16:9 の比率を維持 */}
      <div ref={viewerRef} className="relative aspect-video bg-slate-200 dark:bg-slate-700">
        {/*
          padding-bottom を使うトリックの代わりに Tailwind の aspect-ratio を利用。
          iframe は absolute positioning で div にフィットさせる。
        */}
        <iframe
          src={mockup.figma_embed_url} // Phase 3 で変換し、DBに保存された埋め込みURL
          className="absolute top-0 left-0 w-full h-full border-0" // div いっぱいに表示、枠線なし
          allowFullScreen // フルスクリーンを許可
          title={mockup.title} // アクセシビリティのためタイトル設定
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms" // セキュリティ設定 (必要に応じて調整)
        />
      </div>
    </div>
  );
}
