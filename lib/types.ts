export interface Tenant {
  id: number
  name: string
  slug: string
  domain?: string
  updatedAt: string
  createdAt: string
}

export interface Media {
  id: number
  filename?: string
  mimeType?: string
  filesize?: number
  width?: number
  height?: number
  alt?: string
  url?: string
  sizes?: Record<string, { filename?: string; url?: string }>
  updatedAt: string
  createdAt: string
}

export interface Post {
  id: number
  title: string
  slug: string
  content?: any
  heroImage?: number | Media | null
  tenant: number | Tenant
  status: "draft" | "published"
  publishedAt?: string
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: number
  title: string
  slug: string
  description?: any
  content?: any
  heroImage?: number | Media | null
  images?: (number | Media)[] | null
  tenant: number | Tenant
  status: "draft" | "published"
  publishedAt?: string
  createdAt: string
  updatedAt: string
}

export interface User {
  id: number
  email: string
  name?: string
  tenant?: number | Tenant
  roles?: string[]
}

export interface CollectionResponse<T> {
  docs: T[]
  totalDocs: number
  limit: number
  totalPages: number
  page: number
  pagingCounter: number
  hasPrevPage: boolean
  hasNextPage: boolean
  prevPage: number | null
  nextPage: number | null
}
