export function useMotionState() {
  const isReduced = useState('motion-reduced', () => {
    return false
  })

  const pageKey = useState('motion-page-key', () => {
    return 0
  })

  return {
    isReduced,
    pageKey,
  }
}
