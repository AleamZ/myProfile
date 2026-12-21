import { ease } from '../v3/journey'

// Hold the camera inside the throat for the middle third of each employer transition.
export function passage(step: number) {
  if (step <= 6 || step >= 8) return 0
  return ease(Math.abs(step - Math.round(step)) / 0.33)
}
