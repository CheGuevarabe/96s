// Petit moteur WebGL2. Un triangle plein écran, des textures, rien d'autre.
export const VERT = `#version 300 es
out vec2 uv;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`

export function engine(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const float = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float')
  const vao = gl.createVertexArray()
  const share = { AS: 1, EX: 1 }

  function shader(type, src) {
    const s = gl.createShader(type)
    gl.shaderSource(s, src); gl.compileShader(s)
    return s
  }
  function program(frag, vert = VERT) {
    const p = gl.createProgram(), v = shader(gl.VERTEX_SHADER, vert), f = shader(gl.FRAGMENT_SHADER, frag)
    gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error((gl.getShaderInfoLog(f) || '') + (gl.getShaderInfoLog(v) || '') + (gl.getProgramInfoLog(p) || ''))
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
    for (let i = 0; i < n; i++) {
      const a = gl.getActiveUniform(p, i)
      u[a.name.replace('[0]', '')] = [gl.getUniformLocation(p, a.name), a.type, a.size]
    }
    return { p, u }
  }
  function target(w, h, { half = false, mips = false, wide = false, rest = [0, 0, 0, 1] } = {}) {
    const t = { wide, w: 0, h: 0, tex: gl.createTexture(), fb: gl.createFramebuffer(), mips }
    t.size = (w, h) => {
      w = Math.max(2, w | 0); h = Math.max(2, h | 0)
      if (w === t.w && h === t.h) return
      t.w = w; t.h = h
      gl.bindTexture(gl.TEXTURE_2D, t.tex)
      if (half && float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null)
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      wrap(gl.MIRRORED_REPEAT, mips)
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0)
      gl.clearColor(...rest); gl.clear(gl.COLOR_BUFFER_BIT)
    }
    t.size(w, h)
    return t
  }
  function wrap(mode, mips) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mode)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, mode)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
  }
  function mip(t) { gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.generateMipmap(gl.TEXTURE_2D) }

  // Texture depuis une image ou un canvas 2D
  function texture(src, { mips = false, mode = gl.REPEAT } = {}) {
    const t = { tex: gl.createTexture() }
    t.set = s => {
      gl.bindTexture(gl.TEXTURE_2D, t.tex)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      if (s) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s)
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 10, 12, 255]))
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      wrap(mode, mips)
      if (mips) {
        gl.generateMipmap(gl.TEXTURE_2D)
        const a = gl.getExtension('EXT_texture_filter_anisotropic')
        if (a) gl.texParameteri(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 4)
      }
    }
    t.set(src)
    return t
  }
  function use(prog, values, out) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fb : null)
    const w = out ? out.w : canvas.width, h = out ? out.h : canvas.height
    gl.viewport(0, 0, w, h)
    gl.useProgram(prog.p)
    let unit = 0
    const all = { R: [w, h], AS: share.AS, EX: out?.wide ? share.EX : 0, ...values }
    for (const k in all) {
      const at = prog.u[k]; if (!at) continue
      const [loc, type, size] = at, v = all[k]
      if (type === gl.SAMPLER_2D) {
        gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(loc, unit++)
      }
      else if (type === gl.FLOAT) size > 1 ? gl.uniform1fv(loc, v) : gl.uniform1f(loc, v)
      else if (type === gl.INT) gl.uniform1i(loc, v)
      else if (type === gl.FLOAT_VEC2) gl.uniform2fv(loc, v)
      else if (type === gl.FLOAT_VEC3) gl.uniform3fv(loc, v)
      else if (type === gl.FLOAT_VEC4) gl.uniform4fv(loc, v)
    }
  }
  function draw(prog, values, out) {
    use(prog, values, out)
    gl.disable(gl.BLEND); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  return { gl, program, target, texture, mip, use, draw, vao, float, share }
}
