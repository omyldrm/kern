# kern.
 
**A fashion-first social platform where style competes, not follower counts.**
 
Kern is a photo- and video-first social platform for fashion. Instead of chasing followers, users compete in **leagues**: aesthetic competitions where outfits are ranked against each other. There are deliberately **no DMs** and **no public follower counts**, so the focus stays on the content itself.
 
🔗 **Live demo:** [your-kern-url.vercel.app](https://your-kern-url.vercel.app)
 
<!-- Add 2–3 screenshots here: feed, a league, a profile -->
<!-- ![Feed](docs/screenshots/feed.png) -->
 
---
 
## Features
 
- **Feed**: a photo/video-first feed of posts
- **Leagues**: league-based aesthetic competitions between users
- **Profiles**: user profiles showing their posts and league activity
- **Post upload with cropping**: upload images and crop them before posting
- **Authentication**: sign up and log in
- **Privacy by design**: no direct messages and no public follower counts
 
## Tech stack
 
| Layer      | Technology                         |
|------------|------------------------------------|
| Framework  | Next.js                            |
| Language   | TypeScript                         |
| Styling    | Plain CSS                          |
| Database   | PostgreSQL (hosted on Neon)        |
| ORM        | Prisma                             |
| Media      | Cloudinary (image/video storage)   |
| Hosting    | Vercel                             |
 
## Why these design choices
 
- **No follower counts, no DMs.** Most social platforms reward popularity. Kern rewards the content: leagues give everyone a fair stage, and removing DMs keeps the platform focused and safer.
- **Media offloaded to Cloudinary.** Images and videos are stored and transformed by Cloudinary, so the app and database stay lightweight.
- **Serverless Postgres (Neon) + Vercel.** The whole stack deploys without managing servers.
 
## Getting started
 
### Prerequisites
 
- Node.js 18+
- A PostgreSQL database (e.g. a free [Neon](https://neon.tech) project)
- A [Cloudinary](https://cloudinary.com) account
 
### Installation
 
```bash
git clone https://github.com/omyldrm/kern.git
cd kern
npm install
```
 
### Environment variables
 
Create a `.env` file in the project root:
 
```env
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
# Auth secret(s): add the variables your auth setup uses
```
 
### Database
 
```bash
npx prisma migrate dev
```
 
### Run locally
 
```bash
npm run dev
```
 
Open [http://localhost:3000](http://localhost:3000).
 
## Project status
 
Core functionality (feed, leagues, profiles, post upload with cropping and authentication) is implemented and working. Kern is a personal project under active development.
 
## Author
 
**Omer Wesley Yildirim**: [github.com/omyldrm](https://github.com/omyldrm)
 
