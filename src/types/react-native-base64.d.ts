// types/react-native-base64.d.ts
declare module 'react-native-base64' {
  interface Base64 {
    encode(input: string): string;
    decode(input: string): string;
  }
  
  const base64: Base64;
  export default base64;
}