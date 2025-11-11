type SetStateAction<S> = S | ((prevState: S) => S)
type Dispatch<A> = (value: A) => void
type EffectCallback = () => void | (() => void)

export type { EffectCallback, SetStateAction, Dispatch }
