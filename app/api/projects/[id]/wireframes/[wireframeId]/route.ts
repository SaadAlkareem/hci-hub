import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

// DELETE: ワイヤーフレームの削除
export async function DELETE(
  request: Request,
  { params }: { params: { id: string; wireframeId: string } }
) {
  const supabase = createRouteHandlerClient({ cookies })

  // 1. 削除対象のワイヤーフレーム情報を取得（ファイルパスを知るため）
  const { data: wireframe, error: fetchError } = await supabase
    .from('wireframes')
    .select('*')
    .eq('id', params.wireframeId)
    .single()

  if (fetchError || !wireframe) {
    return NextResponse.json({ error: 'Wireframe not found' }, { status: 404 })
  }

  // 2. ファイルアップロード型なら、Storageからも削除
  if (wireframe.type === 'upload' && wireframe.file_path) {
    const { error: storageError } = await supabase
      .storage
      .from('wireframes')
      .remove([wireframe.file_path])

    if (storageError) {
      console.error('Storage delete error:', storageError)
      // Storage削除に失敗しても、DB削除は試みるために続行します
    }
  }

  // 3. データベースから削除
  const { error } = await supabase
    .from('wireframes')
    .delete()
    .eq('id', params.wireframeId)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

// PATCH: ワイヤーフレーム情報の更新（タイトルやメモなど）
export async function PATCH(
  request: Request,
  { params }: { params: { id: string; wireframeId: string } }
) {
  const supabase = createRouteHandlerClient({ cookies })

  try {
    const json = await request.json()
    
    // 更新できるのはタイトル、説明、ユーザーストーリーの紐付けのみ
    // （ファイル自体の差し替えは実装が複雑になるため今回は除外）
    const { data, error } = await supabase
      .from('wireframes')
      .update({
        title: json.title,
        description: json.description,
        user_story_id: json.user_story_id,
        // 自動的に更新日時を更新
        updated_at: new Date().toISOString() 
      })
      .eq('id', params.wireframeId)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}