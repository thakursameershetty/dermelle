/** The pictures in "How to use it". Each one is /img/how-<scene>.webp, and products that share a step share its picture. */
export type Scene = 'splash' | 'massage' | 'towel' | 'pad' | 'sweep' | 'leave' | 'drops' | 'calm' | 'seal' | 'cream' | 'damp' | 'warm' | 'press' | 'last' | 'fingers' | 'again'

export const StepArt = ({ scene }: { scene: Scene }) => <img className="step-art" src={`/img/how-${scene}.webp`} width={640} height={640} alt="" loading="lazy" />
