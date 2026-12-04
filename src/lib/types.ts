export interface Profile {
  id: string
  display_name: string
  bio: string | null
  created_at: string
}

export interface Post {
  id: string
  author_id: string
  title: string
  content: string
  category: string
  tags: string[]
  created_at: string
  updated_at: string
  author?: Pick<Profile, 'id' | 'display_name'> | null
  comments?: { count: number }[]
}

export interface Comment {
  id: string
  post_id: string
  author_id: string
  content: string
  created_at: string
  author?: Pick<Profile, 'id' | 'display_name'> | null
}

export type PostInput = Pick<Post, 'title' | 'content' | 'category' | 'tags'>

export interface PaginatedPosts {
  posts: Post[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
