export type Paint = {
  canvas: HTMLCanvasElement
  set: (name: string, ...values: number[]) => void
  /** The size on the page. The shader reads it as res: width, height, dots per pixel. */
  fit: (w: number, h: number, dots: number) => void
  draw: (dt: number) => void
  free: () => void
}
const VERTEX = 'attribute vec2 at;void main(){gl_Position=vec4(at,0.,1.);}'

/** Fills a canvas with one fragment shader over some pictures, named pic0, pic1 and so on. Gives
 *  null where WebGL is missing, so the page keeps the still picture it already shows. */
export function paint(code: string, sources: string[], ready: () => void): Paint | null {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, text] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, 'precision highp float;' + code],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, text)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(program, 0, 'at')
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'at'), 2, gl.FLOAT, false, 0, 0)

  const places = new Map<string, WebGLUniformLocation | null>()
  const place = (name: string) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name))
    return places.get(name)!
  }
  let left = sources.length,
    over = false,
    // A machine that cannot keep up gets a softer picture instead of a slow one.
    quality = 1,
    slow = 0,
    size = [0, 0, 1]
  const fit = (w: number, h: number, dots: number) => {
    size = [w, h, dots]
    canvas.width = w * dots * quality
    canvas.height = h * dots * quality
    gl.uniform3f(place('res'), w, h, dots * quality)
  }
  sources.forEach((src, unit) => {
    const image = new Image()
    image.onload = () => {
      if (over) return
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
      for (const [key, value] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      ])
        gl.texParameteri(gl.TEXTURE_2D, key, value)
      gl.uniform1i(place('pic' + unit), unit)
      if (!--left) ready()
    }
    image.src = src
  })
  return {
    canvas,
    set: (name, ...v) => {
      if (v.length === 1) gl.uniform1f(place(name), v[0])
      else if (v.length === 2) gl.uniform2f(place(name), v[0], v[1])
      else if (v.length === 3) gl.uniform3f(place(name), v[0], v[1], v[2])
      else gl.uniform4f(place(name), v[0], v[1], v[2], v[3])
    },
    fit,
    draw: (dt) => {
      if (left || over) return
      slow = Math.max(0, slow + (dt > 0.03 ? 1 : -0.5))
      if (slow > 24 && quality > 0.5) {
        slow = 0
        quality -= 0.25
        fit(size[0], size[1], size[2])
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    free: () => {
      over = true
      canvas.remove()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
