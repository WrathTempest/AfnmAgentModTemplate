declare module '*.ogg' {
  const src: string;
  export default src;
}

declare module '*.mp3' {
  const src: string;
  export default src;
}

// Add other audio formats if needed
declare module '*.wav' {
  const src: string;
  export default src;
}

// Also add declarations for other asset types you might be using
declare module '*.png' {
  const content: string;
  export default content;
}

declare module '*.png?inline' {
  const content: string;
  export default content;
}

declare module '*.png?format=webp&lossless' {
  const content: string;
  export default content;
}

declare module '*.png?w=640' {
  const content: string;
  export default content;
}

declare module '*.jpg' {
  const content: string;
  export default content;
}

declare module '*.webp' {
  const content: string;
  export default content;
}

declare module '*.ktx' {
  const content: string;
  export default content;
}
