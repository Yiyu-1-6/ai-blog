'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { format } from 'date-fns'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Blog() {
  const [posts, setPosts] = useState<any[]>([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  useEffect(() => { loadPosts() }, [])

  async function loadPosts() {
    const { data } = await supabase.from('posts').select('*')
    
    const formattedData = data?.map(post => ({
      ...post,
      // ✅ 在 UTC 时间末尾加 'Z'，浏览器自动转换为中国时间
      created_at: new Date(post.created_at + 'Z').toLocaleString('zh-CN')
    }))
    
    setPosts(formattedData || [])
  }
  
  async function addPost() {
    await supabase.from('posts').insert({ title, content })
    setTitle(''); setContent(''); loadPosts()
  }

  // ✅ 删除功能
  async function deletePost(id: string) {
    await supabase.from('posts').delete().eq('id', id)
    loadPosts()
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <h1 className="text-4xl font-bold">我的博客</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>添加新文章</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input placeholder="标题" value={title} onChange={e => setTitle(e.target.value)} />
          <Textarea placeholder="内容" value={content} onChange={e => setContent(e.target.value)} />
          <Button onClick={addPost}>添加博客</Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {posts.map(post => (
          <Card key={post.id}>
            <CardHeader>
              <CardTitle>{post.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-2">{post.content}</p>
              <div className="flex justify-between items-center">
              <small className="text-gray-500">{post.created_at}</small>
                {/* ✅ 删除按钮放在每篇博客的右下角 */}
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={() => deletePost(post.id)}
                >
                  删除
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}