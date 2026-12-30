import { ease } from '../v3/journey'

/**
 * The robot leads the visitor through the story. The story says where it belongs and the 3D stage,
 * which owns the robot, draws it onto the canvas above the pictures. Both run every frame, so they
 * share this object instead of props.
 */
export const guide = {
  canvas: null as HTMLCanvasElement | null,
  /** 0 the robot stands on the stage, 1 in the story. In between it flies across. */
  on: 0,
  /** The story covers the whole screen, so nothing of the stage can be seen. */
  alone: false,
  stop: 0,
  /** 0 resting at a stop, 1 under way between two. */
  flight: 0,
  /** Where along the way to the next stop, 0 to 1. */
  way: 0,
  /** 1 travelling onwards, -1 travelling back. */
  heading: 1,
  /** Its place beside the pictures: the centre and the height in pixels. */
  x: 0,
  y: 0,
  tall: 0,
  /** Where the river meets the horizon. */
  far: { x: 0, y: 0 },
  glow: '#63ffcf',
}

/** How much of the robot belongs to the story while its top and bottom edges cross the screen. */
export function handover(top: number, bottom: number, h: number) {
  return Math.min(ease(1 - top / h), ease(bottom / h))
}
/** 0 at a stop, 1 for most of the way between two. */
export const underway = (p: number) => {
  const f = p - Math.floor(p)
  return ease(Math.min(f, 1 - f) * 3.4)
}
