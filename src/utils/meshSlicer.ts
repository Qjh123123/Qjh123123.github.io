import * as THREE from 'three'

export interface BisectResult {
  posGeo: THREE.BufferGeometry
  negGeo: THREE.BufferGeometry
  posDelta: THREE.Vector3
  negDelta: THREE.Vector3
}

interface VertexData {
  px: number
  py: number
  pz: number
  nx: number
  ny: number
  nz: number
  ox: number
  oy: number
  oz: number
  isCap: number
  heat: number
}

interface CutSegment {
  a: VertexData
  b: VertexData
}

class MeshBuilder {
  pos: number[] = []
  nrm: number[] = []
  orig: number[] = []
  isCap: number[] = []
  heat: number[] = []
  triCount = 0

  pushTri(v0: VertexData, v1: VertexData, v2: VertexData) {
    this.pos.push(v0.px, v0.py, v0.pz, v1.px, v1.py, v1.pz, v2.px, v2.py, v2.pz)
    this.nrm.push(v0.nx, v0.ny, v0.nz, v1.nx, v1.ny, v1.nz, v2.nx, v2.ny, v2.nz)
    this.orig.push(v0.ox, v0.oy, v0.oz, v1.ox, v1.oy, v1.oz, v2.ox, v2.oy, v2.oz)
    this.isCap.push(v0.isCap, v1.isCap, v2.isCap)
    this.heat.push(v0.heat, v1.heat, v2.heat)
    this.triCount++
  }

  toCenteredGeometry(): { geo: THREE.BufferGeometry; delta: THREE.Vector3 } {
    const count = this.pos.length / 3
    let minX = Infinity,
      minY = Infinity,
      minZ = Infinity
    let maxX = -Infinity,
      maxY = -Infinity,
      maxZ = -Infinity

    for (let i = 0; i < count; i++) {
      const x = this.pos[i * 3]
      const y = this.pos[i * 3 + 1]
      const z = this.pos[i * 3 + 2]
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (z < minZ) minZ = z
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
      if (z > maxZ) maxZ = z
    }

    const cx = count > 0 ? (minX + maxX) * 0.5 : 0
    const cy = count > 0 ? (minY + maxY) * 0.5 : 0
    const cz = count > 0 ? (minZ + maxZ) * 0.5 : 0

    const posArr = new Float32Array(this.pos.length)
    for (let i = 0; i < count; i++) {
      posArr[i * 3] = this.pos[i * 3] - cx
      posArr[i * 3 + 1] = this.pos[i * 3 + 1] - cy
      posArr[i * 3 + 2] = this.pos[i * 3 + 2] - cz
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3))
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.nrm), 3))
    geo.setAttribute('aOrigPos', new THREE.BufferAttribute(new Float32Array(this.orig), 3))
    geo.setAttribute('aIsCap', new THREE.BufferAttribute(new Float32Array(this.isCap), 1))
    geo.setAttribute('aHeat', new THREE.BufferAttribute(new Float32Array(this.heat), 1))
    geo.computeBoundingBox()
    geo.computeBoundingSphere()

    return { geo, delta: new THREE.Vector3(cx, cy, cz) }
  }
}

function lerpVertex(a: VertexData, b: VertexData, t: number): VertexData {
  let nx = a.nx + (b.nx - a.nx) * t
  let ny = a.ny + (b.ny - a.ny) * t
  let nz = a.nz + (b.nz - a.nz) * t
  const len = Math.hypot(nx, ny, nz) || 1
  nx /= len
  ny /= len
  nz /= len
  return {
    px: a.px + (b.px - a.px) * t,
    py: a.py + (b.py - a.py) * t,
    pz: a.pz + (b.pz - a.pz) * t,
    nx,
    ny,
    nz,
    ox: a.ox + (b.ox - a.ox) * t,
    oy: a.oy + (b.oy - a.oy) * t,
    oz: a.oz + (b.oz - a.oz) * t,
    isCap: a.isCap > 0.5 && b.isCap > 0.5 ? 1.0 : 0.0,
    heat: a.heat + (b.heat - a.heat) * t,
  }
}

function distSq3(a: VertexData, b: VertexData): number {
  const dx = a.px - b.px
  const dy = a.py - b.py
  const dz = a.pz - b.pz
  return dx * dx + dy * dy + dz * dz
}

function pointInPoly2D(pt: THREE.Vector2, poly: THREE.Vector2[]): boolean {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x,
      yi = poly[i].y
    const xj = poly[j].x,
      yj = poly[j].y
    const intersect =
      yi > pt.y !== yj > pt.y && pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-12) + xi
    if (intersect) inside = !inside
  }
  return inside
}

/**
 * Stitches unordered intersection segments on the cut plane into clean closed 2D polygon loops.
 */
function stitchLoops(segments: CutSegment[]): VertexData[][] {
  const used = new Uint8Array(segments.length)
  const loops: VertexData[][] = []
  const maxSnapSq = 0.018 * 0.018
  const minSegSq = 1e-9

  for (let s = 0; s < segments.length; s++) {
    if (used[s]) continue
    if (distSq3(segments[s].a, segments[s].b) < minSegSq) {
      used[s] = 1
      continue
    }
    used[s] = 1
    const loop: VertexData[] = [segments[s].a, segments[s].b]
    let closed = false

    for (let step = 0; step < segments.length; step++) {
      const tail = loop[loop.length - 1]
      const head = loop[0]
      if (loop.length >= 3 && distSq3(tail, head) < 1e-6) {
        loop.pop()
        closed = true
        break
      }

      let bestIdx = -1
      let bestFlip = false
      let bestDistSq = maxSnapSq

      for (let j = 0; j < segments.length; j++) {
        if (used[j]) continue
        const dA = distSq3(tail, segments[j].a)
        if (dA < bestDistSq) {
          bestDistSq = dA
          bestIdx = j
          bestFlip = false
        }
        const dB = distSq3(tail, segments[j].b)
        if (dB < bestDistSq) {
          bestDistSq = dB
          bestIdx = j
          bestFlip = true
        }
      }

      if (bestIdx === -1) {
        // Check if tail is close enough to head to close loop cleanly
        if (loop.length >= 3 && distSq3(tail, head) < maxSnapSq * 4) {
          closed = true
        }
        break
      }

      used[bestIdx] = 1
      const nextPt = bestFlip ? segments[bestIdx].a : segments[bestIdx].b
      if (distSq3(tail, nextPt) > 1e-8) {
        loop.push(nextPt)
      }
      if (loop.length >= 3 && distSq3(loop[loop.length - 1], head) < 1e-6) {
        loop.pop()
        closed = true
        break
      }
    }

    if (closed && loop.length >= 3) {
      loops.push(loop)
    }
  }

  return loops
}

/**
 * Exact 3D solid mesh bisection along a local plane (planeNormal, planePoint),
 * generating watertight, solid Earcut-triangulated cross-section caps on BOTH sides.
 */
export function bisectSolidGeometry(
  geo: THREE.BufferGeometry,
  planeNormalInput: THREE.Vector3,
  planePoint: THREE.Vector3
): BisectResult | null {
  const posAttr = geo.attributes.position as THREE.BufferAttribute
  const nrmAttr = geo.attributes.normal as THREE.BufferAttribute
  const origAttr = geo.attributes.aOrigPos as THREE.BufferAttribute
  const capAttr = geo.attributes.aIsCap as THREE.BufferAttribute | undefined
  const heatAttr = geo.attributes.aHeat as THREE.BufferAttribute | undefined

  if (!posAttr || !nrmAttr || !origAttr) return null

  const planeNormal = planeNormalInput.clone().normalize()
  const pnx = planeNormal.x
  const pny = planeNormal.y
  const pnz = planeNormal.z
  const planeD = pnx * planePoint.x + pny * planePoint.y + pnz * planePoint.z

  const indexAttr = geo.index
  const triCount = indexAttr ? indexAttr.count / 3 : posAttr.count / 3
  const EPS = 1e-5

  const readVert = (idx: number): VertexData => ({
    px: posAttr.getX(idx),
    py: posAttr.getY(idx),
    pz: posAttr.getZ(idx),
    nx: nrmAttr.getX(idx),
    ny: nrmAttr.getY(idx),
    nz: nrmAttr.getZ(idx),
    ox: origAttr.getX(idx),
    oy: origAttr.getY(idx),
    oz: origAttr.getZ(idx),
    isCap: capAttr ? capAttr.getX(idx) : 0,
    heat: heatAttr ? heatAttr.getX(idx) : 0,
  })

  const posBuilder = new MeshBuilder()
  const negBuilder = new MeshBuilder()
  const cutSegments: CutSegment[] = []

  for (let t = 0; t < triCount; t++) {
    const i0 = indexAttr ? indexAttr.getX(t * 3) : t * 3
    const i1 = indexAttr ? indexAttr.getX(t * 3 + 1) : t * 3 + 1
    const i2 = indexAttr ? indexAttr.getX(t * 3 + 2) : t * 3 + 2

    const v0 = readVert(i0)
    const v1 = readVert(i1)
    const v2 = readVert(i2)

    let d0 = v0.px * pnx + v0.py * pny + v0.pz * pnz - planeD
    let d1 = v1.px * pnx + v1.py * pny + v1.pz * pnz - planeD
    let d2 = v2.px * pnx + v2.py * pny + v2.pz * pnz - planeD

    if (Math.abs(d0) < EPS) d0 = EPS
    if (Math.abs(d1) < EPS) d1 = EPS
    if (Math.abs(d2) < EPS) d2 = EPS

    const p0 = d0 > 0
    const p1 = d1 > 0
    const p2 = d2 > 0

    if (p0 && p1 && p2) {
      posBuilder.pushTri(v0, v1, v2)
      continue
    }
    if (!p0 && !p1 && !p2) {
      negBuilder.pushTri(v0, v1, v2)
      continue
    }

    // Rotate triangle indices cyclically so `va` is the lone vertex on its side
    let va: VertexData, vb: VertexData, vc: VertexData
    let da: number, db: number, dc: number
    let loneIsPos: boolean

    if (p0 !== p1 && p0 !== p2) {
      va = v0
      vb = v1
      vc = v2
      da = d0
      db = d1
      dc = d2
      loneIsPos = p0
    } else if (p1 !== p0 && p1 !== p2) {
      va = v1
      vb = v2
      vc = v0
      da = d1
      db = d2
      dc = d0
      loneIsPos = p1
    } else {
      va = v2
      vb = v0
      vc = v1
      da = d2
      db = d0
      dc = d1
      loneIsPos = p2
    }

    const tab = da / (da - db)
    const tac = da / (da - dc)
    const iab = lerpVertex(va, vb, tab)
    const iac = lerpVertex(va, vc, tac)

    if (loneIsPos) {
      posBuilder.pushTri(va, iab, iac)
      negBuilder.pushTri(iab, vb, vc)
      negBuilder.pushTri(iab, vc, iac)
      cutSegments.push({ a: iab, b: iac })
    } else {
      negBuilder.pushTri(va, iab, iac)
      posBuilder.pushTri(iab, vb, vc)
      posBuilder.pushTri(iab, vc, iac)
      cutSegments.push({ a: iac, b: iab })
    }
  }

  // Reject grazing cuts that barely nick a sliver
  if (posBuilder.triCount < 10 || negBuilder.triCount < 10 || cutSegments.length < 3) {
    return null
  }

  // Build orthonormal 2D basis (uAxis, vAxis) on the cut plane with uAxis x vAxis = planeNormal
  const upRef = Math.abs(pny) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)
  const uAxis = new THREE.Vector3().crossVectors(upRef, planeNormal).normalize()
  const vAxis = new THREE.Vector3().crossVectors(planeNormal, uAxis).normalize()

  const rawLoops = stitchLoops(cutSegments)

  interface ProcessedLoop {
    verts: VertexData[]
    pts2D: THREE.Vector2[]
    absArea: number
  }

  const processed: ProcessedLoop[] = []
  for (const loop of rawLoops) {
    const cleanVerts: VertexData[] = []
    const pts2D: THREE.Vector2[] = []
    for (let i = 0; i < loop.length; i++) {
      const v = loop[i]
      const rx = v.px - planePoint.x
      const ry = v.py - planePoint.y
      const rz = v.pz - planePoint.z
      const u = rx * uAxis.x + ry * uAxis.y + rz * uAxis.z
      const vv = rx * vAxis.x + ry * vAxis.y + rz * vAxis.z
      if (pts2D.length > 0) {
        const prev = pts2D[pts2D.length - 1]
        if (Math.hypot(u - prev.x, vv - prev.y) < 1e-4) continue
      }
      cleanVerts.push(v)
      pts2D.push(new THREE.Vector2(u, vv))
    }
    if (
      pts2D.length >= 3 &&
      Math.hypot(
        pts2D[0].x - pts2D[pts2D.length - 1].x,
        pts2D[0].y - pts2D[pts2D.length - 1].y
      ) < 1e-4
    ) {
      pts2D.pop()
      cleanVerts.pop()
    }
    if (pts2D.length < 3) continue
    const signedArea = THREE.ShapeUtils.area(pts2D)
    const absArea = Math.abs(signedArea)
    if (absArea < 1e-5) continue
    // Ensure CCW order in (u, v) plane so triangulateShape returns +planeNormal facing triangles
    if (THREE.ShapeUtils.isClockWise(pts2D)) {
      pts2D.reverse()
      cleanVerts.reverse()
    }
    processed.push({ verts: cleanVerts, pts2D, absArea })
  }

  // Sort largest area first so enclosing outer contours precede any inner holes
  processed.sort((a, b) => b.absArea - a.absArea)

  const usedAsHole = new Uint8Array(processed.length)
  for (let i = 0; i < processed.length; i++) {
    if (usedAsHole[i]) continue
    const outer = processed[i]
    const holePts: THREE.Vector2[][] = []
    const allVerts: VertexData[] = [...outer.verts]

    for (let j = i + 1; j < processed.length; j++) {
      if (usedAsHole[j]) continue
      if (pointInPoly2D(processed[j].pts2D[0], outer.pts2D)) {
        usedAsHole[j] = 1
        // Holes must be CW for ShapeUtils.triangulateShape
        const hPts = [...processed[j].pts2D].reverse()
        const hVerts = [...processed[j].verts].reverse()
        holePts.push(hPts)
        allVerts.push(...hVerts)
      }
    }

    const faces = THREE.ShapeUtils.triangulateShape(outer.pts2D, holePts)
    for (let f = 0; f < faces.length; f++) {
      const [aIdx, bIdx, cIdx] = faces[f]
      const va = allVerts[aIdx]
      const vb = allVerts[bIdx]
      const vc = allVerts[cIdx]
      if (!va || !vb || !vc) continue

      // posSide outward normal points along -planeNormal -> reverse winding (a, c, b)
      const pVa: VertexData = { ...va, nx: -pnx, ny: -pny, nz: -pnz, isCap: 1.0 }
      const pVb: VertexData = { ...vb, nx: -pnx, ny: -pny, nz: -pnz, isCap: 1.0 }
      const pVc: VertexData = { ...vc, nx: -pnx, ny: -pny, nz: -pnz, isCap: 1.0 }
      posBuilder.pushTri(pVa, pVc, pVb)

      // negSide outward normal points along +planeNormal -> CCW winding (a, b, c)
      const nVa: VertexData = { ...va, nx: pnx, ny: pny, nz: pnz, isCap: 1.0 }
      const nVb: VertexData = { ...vb, nx: pnx, ny: pny, nz: pnz, isCap: 1.0 }
      const nVc: VertexData = { ...vc, nx: pnx, ny: pny, nz: pnz, isCap: 1.0 }
      negBuilder.pushTri(nVa, nVb, nVc)
    }
  }

  const posOut = posBuilder.toCenteredGeometry()
  const negOut = negBuilder.toCenteredGeometry()

  return {
    posGeo: posOut.geo,
    negGeo: negOut.geo,
    posDelta: posOut.delta,
    negDelta: negOut.delta,
  }
}
