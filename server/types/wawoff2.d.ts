declare module 'wawoff2' {
  export function decompress(src: Uint8Array): Promise<Uint8Array>
}
