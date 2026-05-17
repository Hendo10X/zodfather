import type { SchemaNode } from "@/lib/schema/types"

export type LayoutNode = {
  node: SchemaNode
  /** Unit x position (column index, fractional, centered over children). */
  x: number
  /** Depth from root. */
  depth: number
  /** Subtree width in leaf units (≥ 1). */
  width: number
  parent: LayoutNode | null
  children: LayoutNode[]
}

function getChildren(node: SchemaNode): SchemaNode[] {
  if (node.kind === "object") return node.children ?? []
  if (node.kind === "array" && node.item) return [node.item]
  return []
}

/**
 * Reingold-Tilford-ish tidy tree layout. Each leaf gets one unit of width;
 * internal nodes are centered above their children. Output positions are in
 * **unit space** — multiply by a column/row pitch when rendering.
 */
export function tidyTreeLayout(root: SchemaNode): LayoutNode {
  let cursor = 0
  function place(node: SchemaNode, depth: number, parent: LayoutNode | null): LayoutNode {
    const layoutNode: LayoutNode = {
      node,
      x: 0,
      depth,
      width: 1,
      parent,
      children: [],
    }
    const kids = getChildren(node)
    if (kids.length === 0) {
      layoutNode.x = cursor
      cursor += 1
      return layoutNode
    }
    const childLayouts = kids.map((c) => place(c, depth + 1, layoutNode))
    layoutNode.children = childLayouts
    const first = childLayouts[0].x
    const last = childLayouts[childLayouts.length - 1].x
    layoutNode.x = (first + last) / 2
    layoutNode.width = last - first + 1
    return layoutNode
  }
  return place(root, 0, null)
}

export type RadialNode = {
  node: SchemaNode
  /** Angle in radians, 0 = right, π/2 = down. */
  angle: number
  /** Ring index (0 = root). */
  ring: number
  parent: RadialNode | null
  children: RadialNode[]
}

function leafCount(node: SchemaNode): number {
  const kids = getChildren(node)
  if (kids.length === 0) return 1
  return kids.reduce((sum, k) => sum + leafCount(k), 0)
}

/**
 * Polar (radial) tree layout. Each subtree gets an angular slice proportional
 * to its leaf count; depth maps to ring index. The root sits at angle 0 with
 * a full 2π range.
 */
export function radialLayout(root: SchemaNode): RadialNode {
  function place(
    node: SchemaNode,
    angleStart: number,
    angleEnd: number,
    ring: number,
    parent: RadialNode | null
  ): RadialNode {
    const angle = (angleStart + angleEnd) / 2
    const radial: RadialNode = {
      node,
      angle,
      ring,
      parent,
      children: [],
    }
    const kids = getChildren(node)
    if (kids.length === 0) return radial
    const totalLeaves = kids.reduce((s, k) => s + leafCount(k), 0)
    let cursor = angleStart
    radial.children = kids.map((c) => {
      const slice = (leafCount(c) / totalLeaves) * (angleEnd - angleStart)
      const child = place(c, cursor, cursor + slice, ring + 1, radial)
      cursor += slice
      return child
    })
    return radial
  }
  return place(root, -Math.PI / 2, (3 * Math.PI) / 2, 0, null)
}

/** Walk a radial layout, calling `visit` on every node. */
export function walkRadial(
  root: RadialNode,
  visit: (n: RadialNode) => void
): void {
  visit(root)
  for (const c of root.children) walkRadial(c, visit)
}

/** Walk a tidy layout, calling `visit` on every node. */
export function walkTidy(
  root: LayoutNode,
  visit: (n: LayoutNode) => void
): void {
  visit(root)
  for (const c of root.children) walkTidy(c, visit)
}
