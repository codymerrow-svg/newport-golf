declare module 'd3-contour' {
  interface Generator {
    size(n:[number,number]):Generator
    thresholds(z:number[]):Generator
    (values:number[]):{coordinates:number[][][][]}[]
  }
  export function contours():Generator
}
