// src/services/memeService.ts
export interface Meme {
  url: string;
  title: string;
}

/** Fetch a random meme from Imgflip public API */
export async function fetchRandomMeme(): Promise<Meme> {
  const response = await fetch('https://api.imgflip.com/get_memes');
  const data = await response.json();
  if (!data.success) {
    throw new Error('Failed to fetch memes');
  }
  const memes = data.data.memes as Array<{ url: string; name: string }>;
  const random = memes[Math.floor(Math.random() * memes.length)];
  return { url: random.url, title: random.name };
}
