export type MediaType = 'image' | 'video'

export interface AuthorDTO {
  id: string
  username: string
  avatarUrl: string | null
}

export interface GarmentDTO {
  brand: string
  itemName: string
  price: number | null
  currency: string | null
}

export interface PostDTO {
  id: string
  mediaUrl: string
  mediaType: MediaType
  caption: string | null
  createdAt: string
  author: AuthorDTO
  league: { name: string; slug: string }
  garments: GarmentDTO[]
  likeCount: number
  commentCount: number
  likedByMe: boolean
  isMine: boolean
  followingAuthor: boolean
}

export interface CommentDTO {
  id: string
  body: string
  createdAt: string
  author: AuthorDTO
  canDelete: boolean
}

export interface LeagueSummaryDTO {
  id: string
  name: string
  slug: string
  description: string
  joined: boolean
  _count: { members: number; posts: number }
}

export interface LeaderboardEntryDTO {
  user: AuthorDTO
  points: number
}

export interface LeagueDetailDTO {
  id: string
  name: string
  slug: string
  description: string
  memberCount: number
  joined: boolean
}

export interface MeDTO {
  id: string
  username: string
  email: string
  bio: string | null
  avatarUrl: string | null
  leagues: { name: string; slug: string; points: number }[]
  championships: { season: string; league: string }[]
}
