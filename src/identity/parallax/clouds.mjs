// Cubic outlines on the same 334 × 290 grid as the reference mark.
// The first two contours preserve its interior S and the slope of the cut.
// Tiny reverse curves keep the joins between lobes smooth.
const cloudC=`M170.42 27.5
L170.42 38.07
C170.42 40.48 169.01 42.66 166.81 43.63
L114.83 66.73
C110.71 68.56 108.06 72.65 108.06 77.16
L108.06 120.18
C108.06 128.43 116.56 133.96 124.1 130.6
L203.7 95.23
C207.72 93.44 212.25 96.38 212.25 100.79
L212.25 125.5
C212.25 127.9 210.84 130.08 208.64 131.06
L108.5 175.56
C82.4 187.16 53.5 169.1 53.5 141
C53.5 136.3 54.3 131.5 56 127
C56.5 125.6 56 124.5 54.8 123.6
C31 104.5 38 66.3 68.5 57
C70.5 56.4 71.5 55 71.9 53.1
C75.4 35 94.2 23.3 112 28.6
C113.6 29 114.6 28.2 115.2 26.7
C126 0.5 170.42 2 170.42 27.5Z`
const cloudP=`M223 33.64
L125.36 77.03
C123.16 78.01 121.75 80.19 121.75 82.59
L121.75 107.31
C121.75 111.71 126.28 114.65 130.3 112.87
L209.9 77.49
C217.44 74.14 225.94 79.66 225.94 87.91
L225.94 130.93
C225.94 135.44 223.29 139.53 219.17 141.36
L167.19 164.46
C164.99 165.44 163.58 167.61 163.58 170.02
L163.58 223.63
C163.58 228.03 168.11 230.98 172.13 229.19
L200.27 216.68
C202.47 215.71 203.89 213.53 203.89 211.12
L203.89 193.59
C203.89 189.08 206.54 185 210.66 183.17
L245 167.9
C260 161.24 269.4 149.2 269 133.3
C269 131.3 269.9 130 271.8 129
C302 113.5 295.5 70 270.5 63.5
C268.8 63 267.8 61.8 267.5 59.8
C265.2 41 246.5 23.19 223 33.64Z`

// A separate, fully rounded treatment with two facing round terminals.
const roundC=`M170.42 27.5
C170.42 36 166.3 43.87 158 47.55
L114.83 66.73
C110.71 68.56 108.06 72.65 108.06 77.16
L108.06 120.18
C108.06 128.43 116.56 133.96 124.1 130.6
L186.9 102.69
C196.91 98.24 208.63 102.75 213.08 112.76
C217.53 122.77 213.02 134.49 203.01 138.94
L107 181.61
C78.39 194.33 50.2 173.2 52 144.5
C52.2 141.3 51 139.26 48.2 137.7
C20 122 26 78 55 68
C58 66.97 59 65.5 59 62.5
C59 38 79 21 103.6 25
C106.5 25.47 108 24.2 109.5 21.8
C124.5 -2.2 170.42 1 170.42 27.5Z`
const roundP=`M209 36.37
L131.2 70.96
C121.19 75.41 116.68 87.13 121.13 97.14
C125.58 107.15 137.3 111.66 147.31 107.21
L209.9 79.39
C217.44 76.04 225.94 81.56 225.94 89.81
L225.94 134.93
C225.94 139.44 223.29 143.53 219.17 145.36
L177 164.11
C168.7 167.8 163.58 175.5 163.58 184.6
L163.58 207
C163.58 233.87 203.89 233.87 203.89 207
L203.89 199.59
C203.89 195.08 206.54 191 210.66 189.17
L247 173.02
C263.2 165.82 268 154 268 141
C268 138 269.75 136.16 272 135
C305 118 297 72 273 66
C270 65.25 269.15 64 268.5 60.5
C264 36.27 244 20.8 209 36.37Z`
const circle=`M204.25 258.27
C204.25 269.6 195.07 278.78 183.74 278.78
C172.41 278.78 163.23 269.6 163.23 258.27
C163.23 246.94 172.41 237.76 183.74 237.76
C195.07 237.76 204.25 246.94 204.25 258.27Z`

// Find the painted extents of each Bézier, including extrema between nodes.
// Center the symbol and fit the ink to cap height after the dot changes.
function fit(path){
 const bounds=[[],[]]
 let point
 for(const [,op,coords] of path.matchAll(/([MLC])([-0-9. ]+)/g)){
  const v=coords.trim().split(/ +/).map(Number)
  for(let i=0;i<2;i++){
   const end=v[v.length-2+i]
   bounds[i].push(end)
   if(op!=='C')continue
   const start=point[i],b=v[i],c=v[i+2]
   const A=-start+3*b-3*c+end, B=2*(start-2*b+c), C=b-start
   const root=Math.sqrt(B*B-4*A*C)
   for(const t of Math.abs(A)<1e-9?[-C/B]:[(-B-root)/(2*A),(-B+root)/(2*A)]){
    if(t>0 && t<1)bounds[i].push(start*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+end*t**3)
   }
  }
  point=v.slice(-2)
 }
 const [[x0,x1],[y0,y1]]=bounds.map(a=>[Math.min(...a),Math.max(...a)])
 const scale=Math.min(330/(x1-x0),275.46/(y1-y0))
 const d=path.replace(/(-?[0-9.]+) (-?[0-9.]+)/g,(_,x,y)=>
    [167+(+x-(x0+x1)/2)*scale,145+(+y-(y0+y1)/2)*scale].map(n=>+n.toFixed(2)).join(' '))
 return {d,trim:Math.round(332-(x1-x0)*scale)}
}

export function cloudMark(source,style,dot){
 const [,right,foot]=source.d.split(/(?=M)/)
 const outline=style==='round'?roundC+roundP:cloudC+(style==='both'?cloudP:right)
 return fit((outline+(dot?(style==='round'?circle:foot):'')).replaceAll('\n',''))
}
